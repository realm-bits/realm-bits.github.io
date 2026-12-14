/**
 * REALM research landscape — a CONTOUR-style point-cloud terrain.
 *
 *  - The terrain is fBm simplex noise plus four Gaussian hills, one per research pillar.
 *  - Contour lines are drawn in the shader: points that sit close to a multiple of the
 *    contour interval brighten to cyan and grow a little, so the lines emerge from dots.
 *  - Each point carries soft weights for the four pillar regions; switching a pillar off
 *    dims its region (uLayers), switching it on warms it toward the accent.
 *  - Every paper is a pin inside its pillar's region; the active one pulses (publications page).
 *  - One rAF loop; each page has its own camera, eased by scroll and by page changes.
 *
 * Loaded lazily (dynamic import) so three.js stays out of the main bundle.
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  ColorManagement,
  LinearSRGBColorSpace,
  NormalBlending,
  PerspectiveCamera,
  Plane,
  Points,
  Raycaster,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
} from 'three'
import type { Page } from '@/lib/router'
import { THEME_EVENT } from '@/lib/theme'
import { publications } from '@/data/realmData'
import { PILLAR_ORDER } from '@/lib/realm'
import { terrainStore } from '@/lib/terrain-store'
import { createNoise2D, hashString, mulberry32 } from './noise'

// Colours are passed to the shaders exactly as the CSS tokens resolve (sRGB), no conversion.
ColorManagement.enabled = false

const EX = 19 // half-extent on x
const EZ = 12 // half-extent on z
const INTERVAL = 0.24 // contour interval, in height units
/** Hill centres for the four pillars, in PILLAR_ORDER. */
const SEEDS: ReadonlyArray<readonly [number, number]> = [
  [-8, -3.5],
  [6.5, -4.5],
  [-5.5, 5],
  [8.5, 4.5],
]
const PEAK_SIGMA = 3.6
const REGION_SIGMA = 4.6

type Rgb = [number, number, number]

/** Resolve a CSS custom property (oklch, hex…) to sRGB 0–1 through a 1×1 canvas. */
function cssColor(name: string, fallback: Rgb): Rgb {
  try {
    const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
    const c = document.createElement('canvas')
    c.width = c.height = 1
    const ctx = c.getContext('2d', { willReadFrequently: true })
    if (!ctx || !value) return fallback
    ctx.fillStyle = '#000'
    ctx.fillStyle = value
    ctx.fillRect(0, 0, 1, 1)
    const d = ctx.getImageData(0, 0, 1, 1).data
    return [d[0] / 255, d[1] / 255, d[2] / 255]
  } catch {
    return fallback
  }
}

function createHeightField(): (x: number, z: number) => number {
  const noise = createNoise2D(mulberry32(20260))
  return (x, z) => {
    // Low-frequency fBm keeps the contour lines long and smooth rather than wiggly.
    let h = 0
    let amp = 1
    let freq = 0.055
    for (let o = 0; o < 4; o++) {
      h += amp * noise(x * freq + 13.1 * o, z * freq - 7.7 * o)
      amp *= 0.42
      freq *= 2.1
    }
    h *= 1.35
    for (const [sx, sz] of SEEDS) {
      const dx = x - sx
      const dz = z - sz
      h += 1.6 * Math.exp(-(dx * dx + dz * dz) / (2 * PEAK_SIGMA * PEAK_SIGMA))
    }
    return h
  }
}

// ---------------------------------------------------------------------------------------
// Shaders

const terrainVertex = /* glsl */ `
  attribute vec4 aW;
  attribute float aRand;
  uniform float uTime;
  uniform float uSize;
  uniform float uDpr;
  uniform float uReveal;
  uniform vec4 uLayers;
  uniform vec2 uFade;
  uniform vec2 uExtent;
  varying float vAlpha;
  varying float vIso;
  varying float vLayer;

  void main() {
    vec3 p = position;
    float h = p.y;
    p.y *= uReveal;

    // Distance (in intervals) to the nearest contour line.
    float f = fract(h / ${INTERVAL.toFixed(2)});
    float d = min(f, 1.0 - f);
    vIso = 1.0 - smoothstep(0.04, 0.095, d);
    vLayer = dot(aW, uLayers);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float dist = -mv.z;
    float edge = 1.0 - smoothstep(0.8, 1.0, max(abs(p.x) / uExtent.x, abs(p.z) / uExtent.y));
    float fog = 1.0 - smoothstep(uFade.x, uFade.y, dist);
    float twinkle = 0.9 + 0.1 * sin(uTime * 1.05 + aRand * 6.2831);
    vAlpha = edge * fog * twinkle;

    gl_PointSize = clamp(uSize * uDpr * (22.0 / dist) * (1.0 + vIso * 0.7), 1.0, 5.0 * uDpr);
    gl_Position = projectionMatrix * mv;
  }
`

const terrainFragment = /* glsl */ `
  uniform vec3 uFg;
  uniform vec3 uGold;
  uniform vec3 uCyan;
  uniform float uFocus;
  uniform float uDim;
  uniform float uGain;
  varying float vAlpha;
  varying float vIso;
  varying float vLayer;

  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    float soft = 1.0 - smoothstep(0.28, 0.5, r);

    // In the hero every region is "on"; from the pillars section the switches take over.
    float on = mix(1.0, vLayer, uFocus);
    // Dim dotted fill, bright contour lines (cyan-white), as in the reference.
    vec3 base = mix(uFg, mix(uFg, uGold, 0.55), uFocus * vLayer);
    vec3 line = mix(uFg, uCyan, mix(0.25, 0.55, on));
    vec3 col = mix(base, line, vIso);
    float a = min(1.0, mix(0.16, 0.95, vIso) * uGain) * mix(0.25, 1.0, on) * vAlpha * uDim * soft;
    gl_FragColor = vec4(col, a);
  }
`

const pinVertex = /* glsl */ `
  attribute float aState;
  attribute float aActive;
  uniform float uDpr;
  uniform float uReveal;
  varying float vState;
  varying float vActive;
  varying float vSize;

  void main() {
    vec3 p = position;
    p.y *= uReveal;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vSize = mix(16.0, 72.0, aActive) * uDpr;
    vState = aState;
    vActive = aActive;
    gl_PointSize = vSize;
    gl_Position = projectionMatrix * mv;
  }
`

const pinFragment = /* glsl */ `
  uniform vec3 uFg;
  uniform vec3 uGold;
  uniform float uDpr;
  uniform float uTime;
  uniform float uMotion;
  uniform float uPins;
  varying float vState;
  varying float vActive;
  varying float vSize;

  float band(float x, float c, float w) { return 1.0 - smoothstep(w * 0.5, w, abs(x - c)); }

  void main() {
    float px = length(gl_PointCoord - 0.5) * vSize / uDpr;
    float core = 1.0 - smoothstep(2.4, 3.4, px);
    float ring = band(px, 6.5, 1.2) * 0.55;

    float a = max(core, ring);
    vec3 col = uFg;

    if (vActive > 0.5) {
      float t = fract(uTime * 0.45) * uMotion;
      float pulse = band(px, 9.0 + 24.0 * t, 1.6) * (1.0 - t) * uMotion;
      float halo = (1.0 - smoothstep(0.0, 14.0, px)) * 0.35;
      a = max(max(core, band(px, 12.0, 1.4)), max(pulse, halo));
      col = uGold;
    }

    a *= mix(0.14, 1.0, vState) * uPins;
    if (a < 0.01) discard;
    gl_FragColor = vec4(col, a);
  }
`

// ---------------------------------------------------------------------------------------
// Camera keyframes, tied to section positions

type View = {
  phi: number // elevation angle (rad); ~1.5 is looking straight down
  r: number // distance to target
  theta: number // azimuth (rad)
  tx: number
  tz: number
  focus: number // 0 = hero (all on), 1 = pillar switches drive the colour
  dim: number
  pins: number
  fly: number
}

const PLAN: View = { phi: 1.47, r: 21, theta: 0, tx: 0, tz: 0, focus: 0, dim: 1, pins: 0, fly: 0 }
const OBLIQUE_A: View = { phi: 0.66, r: 20, theta: 0.32, tx: 0, tz: 0.5, focus: 1, dim: 1, pins: 0.35, fly: 0 }
const OBLIQUE_B: View = { phi: 0.56, r: 18.5, theta: -0.18, tx: 0.5, tz: 0, focus: 1, dim: 1, pins: 0.6, fly: 0 }
const FLY_A: View = { phi: 0.34, r: 11, theta: -0.55, tx: -7.5, tz: -2.5, focus: 1, dim: 1, pins: 1, fly: 1 }
const FLY_B: View = { phi: 0.36, r: 11, theta: 0.5, tx: 7.5, tz: 3, focus: 1, dim: 0.9, pins: 1, fly: 1 }
const WIDE: View = { phi: 1.0, r: 25, theta: 0.25, tx: 0, tz: 0, focus: 0.35, dim: 0.6, pins: 0, fly: 0 }
const SIDE: View = { phi: 0.82, r: 21, theta: 0.55, tx: 2, tz: 1, focus: 0.4, dim: 0.85, pins: 0, fly: 0 }

/**
 * Each page gets its own camera: the first view while its header is on screen, easing to
 * the second as the page scrolls. Page changes glide from one view to the next.
 */
const PAGE_VIEWS: Record<Page, [View, View]> = {
  home: [PLAN, WIDE],
  research: [{ ...OBLIQUE_A, pins: 0 }, { ...OBLIQUE_B, pins: 0 }],
  publications: [FLY_A, FLY_B],
  projects: [SIDE, { ...SIDE, theta: 0.8, dim: 0.6 }],
  resources: [{ ...SIDE, theta: 0.2, tx: 1, tz: 2 }, { ...SIDE, theta: 0.4, tx: 1, tz: 2, dim: 0.6 }],
  people: [{ ...SIDE, theta: -0.55, tx: -2 }, { ...SIDE, theta: -0.8, tx: -2, dim: 0.6 }],
  news: [{ ...SIDE, theta: 1.15, tz: -1 }, { ...SIDE, theta: 1.35, tz: -1, dim: 0.6 }],
  contact: [{ ...SIDE, theta: -1.1, tx: -3, tz: -1 }, { ...SIDE, theta: -1.3, tx: -3, tz: -1, dim: 0.6 }],
}

const KEYS = Object.keys(PLAN) as (keyof View)[]

function mix(a: View, b: View, t: number): View {
  const out = { ...a }
  for (const k of KEYS) out[k] = a[k] + (b[k] - a[k]) * t
  return out
}

const smooth = (t: number) => t * t * (3 - 2 * t)

// ---------------------------------------------------------------------------------------

export type TerrainEngine = { dispose: () => void }

export function createTerrainEngine(
  canvas: HTMLCanvasElement,
  { onFail }: { onFail: () => void },
): TerrainEngine {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number }
  const lowPower =
    window.matchMedia('(max-width: 767px)').matches ||
    (navigator.hardwareConcurrency ?? 8) <= 4 ||
    (nav.deviceMemory ?? 8) <= 4 ||
    nav.connection?.saveData === true

  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' })
  renderer.outputColorSpace = LinearSRGBColorSpace
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPower ? 1.25 : 1.75))

  // Colours come from the CSS theme tokens; applyTheme() below re-reads them on a theme change.
  const readPalette = () => ({
    bg: cssColor('--background', [0.08, 0.11, 0.17]),
    fg: cssColor('--foreground', [0.96, 0.97, 0.98]),
    gold: cssColor('--accent', [0.87, 0.71, 0.35]),
    cyan: cssColor('--signal', [0, 0.77, 0.94]),
  })
  const { bg, fg, gold, cyan } = readPalette()
  const isLight = () => document.documentElement.classList.contains('light')
  // Dark dots on white read much stronger than light dots on navy, so the light theme
  // draws them fainter to keep text on top of the terrain easy to read.
  const baseGain = lowPower ? 1.6 : 1
  const gainFor = () => (isLight() ? baseGain * 0.55 : baseGain)
  renderer.setClearColor(`rgb(${bg.map((v) => Math.round(v * 255)).join(',')})`, 1)

  const scene = new Scene()
  const camera = new PerspectiveCamera(45, 1, 0.1, 120)
  const height = createHeightField()

  // --- Terrain points -----------------------------------------------------------------
  const target = lowPower ? 50_000 : 150_000
  const cols = Math.round(Math.sqrt(target * (EX / EZ)))
  const rows = Math.round(target / cols)
  const n = cols * rows
  const pos = new Float32Array(n * 3)
  const wts = new Float32Array(n * 4)
  const rand = new Float32Array(n)
  const rnd = mulberry32(9)
  const cellX = (2 * EX) / cols
  const cellZ = (2 * EZ) / rows
  let i = 0
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++, i++) {
      const x = -EX + (c + 0.5 + (rnd() - 0.5) * 0.9) * cellX
      const z = -EZ + (r + 0.5 + (rnd() - 0.5) * 0.9) * cellZ
      pos[i * 3] = x
      pos[i * 3 + 1] = height(x, z)
      pos[i * 3 + 2] = z
      let sum = 0
      for (let s = 0; s < 4; s++) {
        const dx = x - SEEDS[s][0]
        const dz = z - SEEDS[s][1]
        const w = Math.exp(-(dx * dx + dz * dz) / (2 * REGION_SIGMA * REGION_SIGMA))
        wts[i * 4 + s] = w
        sum += w
      }
      for (let s = 0; s < 4; s++) wts[i * 4 + s] /= sum + 1e-9
      rand[i] = rnd()
    }
  }
  const terrainGeo = new BufferGeometry()
  terrainGeo.setAttribute('position', new BufferAttribute(pos, 3))
  terrainGeo.setAttribute('aW', new BufferAttribute(wts, 4))
  terrainGeo.setAttribute('aRand', new BufferAttribute(rand, 1))

  const terrainMat = new ShaderMaterial({
    vertexShader: terrainVertex,
    fragmentShader: terrainFragment,
    transparent: true,
    depthWrite: false,
    // Light dots add up on the dark theme; on the light theme dark dots are layered normally.
    blending: isLight() ? NormalBlending : AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      // Fewer points on phones and low-power devices, so each one is drawn larger and brighter.
      uSize: { value: lowPower ? 2.3 : 1.55 },
      uGain: { value: gainFor() },
      uDpr: { value: renderer.getPixelRatio() },
      uReveal: { value: reduced ? 1 : 0 },
      uLayers: { value: new Vector4(1, 1, 1, 1) },
      uFade: { value: new Vector2(24, 48) },
      uExtent: { value: new Vector2(EX, EZ) },
      uFg: { value: fg },
      uGold: { value: gold },
      uCyan: { value: cyan },
      uFocus: { value: 0 },
      uDim: { value: 1 },
    },
  })
  const terrain = new Points(terrainGeo, terrainMat)
  terrain.frustumCulled = false
  scene.add(terrain)

  // --- Paper pins ---------------------------------------------------------------------
  const pinIds = publications.map((p) => p.id)
  const pinPos = new Float32Array(pinIds.length * 3)
  publications.forEach((p, k) => {
    const seed = SEEDS[p.pillarTag ? Math.max(0, PILLAR_ORDER.indexOf(p.pillarTag)) : 0]
    const pr = mulberry32(hashString(p.id))
    const angle = pr() * Math.PI * 2
    const radius = 0.9 + pr() * 3.1
    const x = seed[0] + Math.cos(angle) * radius
    const z = seed[1] + Math.sin(angle) * radius
    pinPos[k * 3] = x
    pinPos[k * 3 + 1] = height(x, z) + 0.18
    pinPos[k * 3 + 2] = z
  })
  const pinState = new Float32Array(pinIds.length).fill(1)
  const pinActive = new Float32Array(pinIds.length)
  const pinGeo = new BufferGeometry()
  pinGeo.setAttribute('position', new BufferAttribute(pinPos, 3))
  pinGeo.setAttribute('aState', new BufferAttribute(pinState, 1))
  pinGeo.setAttribute('aActive', new BufferAttribute(pinActive, 1))
  const pinMat = new ShaderMaterial({
    vertexShader: pinVertex,
    fragmentShader: pinFragment,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: NormalBlending,
    uniforms: {
      uDpr: { value: renderer.getPixelRatio() },
      uReveal: { value: reduced ? 1 : 0 },
      uTime: { value: 0 },
      uMotion: { value: reduced ? 0 : 1 },
      uPins: { value: 0 },
      uFg: { value: fg },
      uGold: { value: gold },
    },
  })
  const pins = new Points(pinGeo, pinMat)
  pins.frustumCulled = false
  pins.renderOrder = 1
  scene.add(pins)

  // --- Theme --------------------------------------------------------------------------
  const applyTheme = () => {
    const p = readPalette()
    renderer.setClearColor(`rgb(${p.bg.map((v) => Math.round(v * 255)).join(',')})`, 1)
    terrainMat.uniforms.uFg.value = p.fg
    terrainMat.uniforms.uGold.value = p.gold
    terrainMat.uniforms.uCyan.value = p.cyan
    terrainMat.uniforms.uGain.value = gainFor()
    pinMat.uniforms.uFg.value = p.fg
    pinMat.uniforms.uGold.value = p.gold
    terrainMat.blending = isLight() ? NormalBlending : AdditiveBlending
    terrainMat.needsUpdate = true
    dirty = true
  }
  window.addEventListener(THEME_EVENT, applyTheme)

  // --- Store → uniforms / attributes --------------------------------------------------
  const layerTarget = new Vector4(1, 1, 1, 1)
  let activeIndex = -1
  const syncStore = () => {
    const s = terrainStore.get()
    if (s.page !== page) {
      page = s.page
      measure()
    }
    layerTarget.set(...(s.layers.map((on) => (on ? 1 : 0)) as [number, number, number, number]))
    activeIndex = s.activePubId ? pinIds.indexOf(s.activePubId) : -1
    pinIds.forEach((id, k) => {
      pinState[k] = !s.visiblePubIds || s.visiblePubIds.has(id) ? 1 : 0
      pinActive[k] = k === activeIndex ? 1 : 0
    })
    pinGeo.attributes.aState.needsUpdate = true
    pinGeo.attributes.aActive.needsUpdate = true
    dirty = true
  }
  const unsubscribe = terrainStore.subscribe(syncStore)

  // --- Scroll keyframes (per page) ----------------------------------------------------
  let keys: Array<[number, View]> = [[0, PLAN]]
  let page: Page = terrainStore.get().page
  const measure = () => {
    const vh = window.innerHeight
    const [a, b] = PAGE_VIEWS[page] ?? PAGE_VIEWS.home
    keys = [
      [0, a],
      [vh * 0.9, b],
    ]
    dirty = true
  }
  const viewAt = (y: number): View => {
    if (y <= keys[0][0]) return keys[0][1]
    for (let k = 1; k < keys.length; k++) {
      const [y1, v1] = keys[k]
      if (y <= y1) {
        const [y0, v0] = keys[k - 1]
        return mix(v0, v1, smooth((y - y0) / (y1 - y0)))
      }
    }
    return keys[keys.length - 1][1]
  }

  // --- Sizing -------------------------------------------------------------------------
  let rScale = 1
  const resize = () => {
    const w = canvas.clientWidth || window.innerWidth
    const h = canvas.clientHeight || window.innerHeight
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    rScale = camera.aspect < 1 ? 1 + (1 - camera.aspect) * 0.9 : 1
    measure()
  }
  const ro = new ResizeObserver(() => measure())
  ro.observe(document.body)
  window.addEventListener('resize', resize)

  // --- Pointer (parallax + HUD) -------------------------------------------------------
  const pointer = new Vector2(0, 0)
  let hasPointer = false
  // True while the mouse is over the hero; the HUD readout follows it only then.
  let overHudZone = false
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    pointer.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1)
    hasPointer = true
    overHudZone = e.target instanceof Element && e.target.closest('[data-hud-zone]') !== null
    dirty = true
  }
  const onPointerOut = (e: PointerEvent) => {
    // Leaving the window entirely.
    if (e.relatedTarget === null) {
      overHudZone = false
      dirty = true
    }
  }
  window.addEventListener('pointermove', onPointer, { passive: true })
  document.addEventListener('pointerout', onPointerOut, { passive: true })

  const onScroll = () => {
    dirty = true
  }
  window.addEventListener('scroll', onScroll, { passive: true })

  const raycaster = new Raycaster()
  const ground = new Plane(new Vector3(0, 1, 0), 0)
  const hit = new Vector3()
  // Fixed-width, signed, two decimals, so the digits never shift as they change.
  const fmt = (v: number) => {
    const n = Math.abs(v) < 0.005 ? 0 : v
    return ((n < 0 ? '-' : ' ') + Math.abs(n).toFixed(2)).padStart(6, ' ')
  }
  let hudX = 0
  let hudY = 0
  const updateHud = (view: View, dt: number) => {
    const cells = document.querySelectorAll<HTMLElement>('[data-hud]')
    if (cells.length === 0) return
    let tx = view.tx
    let ty = -view.tz
    if (overHudZone && hasPointer) {
      raycaster.setFromCamera(pointer, camera)
      if (raycaster.ray.intersectPlane(ground, hit)) {
        tx = hit.x
        ty = -hit.z
      }
    }
    const k = reduced ? 1 : 1 - Math.exp(-dt * 9)
    hudX += (tx - hudX) * k
    hudY += (ty - hudY) * k
    cells.forEach((el) => {
      const key = el.dataset.hud
      const text = key === 'x' ? fmt(hudX) : key === 'y' ? fmt(hudY) : null
      if (text !== null && el.textContent !== text) el.textContent = text
    })
  }

  // --- Loop ---------------------------------------------------------------------------
  let current: View = { ...viewAt(window.scrollY) }
  const layers = new Vector4(1, 1, 1, 1)
  let raf = 0
  let last = performance.now()
  const startedAt = last
  let time = 0
  let dirty = true
  let disposed = false
  let readyMarked = false

  const frame = (now: number) => {
    if (disposed) return
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    if (reduced && !dirty) return
    dirty = false
    time += reduced ? 0 : dt

    const goal = viewAt(window.scrollY)
    // During the fly-over the camera homes in on the active paper's pin.
    if (activeIndex >= 0 && goal.fly > 0) {
      const w = goal.fly * 0.8
      goal.tx += (pinPos[activeIndex * 3] - goal.tx) * w
      goal.tz += (pinPos[activeIndex * 3 + 2] - goal.tz) * w
    }
    if (reduced) {
      // A still camera: no scroll-scrubbed moves, only the layer/pin states follow the page.
      Object.assign(goal, { phi: OBLIQUE_B.phi, r: OBLIQUE_B.r, theta: OBLIQUE_B.theta, tx: OBLIQUE_B.tx, tz: OBLIQUE_B.tz })
    } else if (finePointer && hasPointer) {
      goal.theta += pointer.x * 0.06
      goal.phi = Math.min(1.5, goal.phi - pointer.y * 0.03)
    }
    const k = reduced ? 1 : 1 - Math.exp(-dt * 3.5)
    current = mix(current, goal, k)
    const kl = reduced ? 1 : 1 - Math.exp(-dt * 6)
    layers.lerp(layerTarget, kl)

    const r = current.r * rScale
    camera.position.set(
      current.tx + r * Math.cos(current.phi) * Math.sin(current.theta),
      r * Math.sin(current.phi),
      current.tz + r * Math.cos(current.phi) * Math.cos(current.theta),
    )
    camera.lookAt(current.tx, 0, current.tz)
    // Lift the focus point into the upper part of the screen while flying, so the active pin
    // sits above the page heading instead of behind it.
    const vw = canvas.clientWidth || window.innerWidth
    const vh = canvas.clientHeight || window.innerHeight
    camera.setViewOffset(vw, vh, 0, vh * 0.1 * current.fly, vw, vh)

    // Rise-in uses wall-clock time so a throttled tab still finishes it on schedule.
    const reveal = reduced ? 1 : 1 - Math.pow(1 - Math.min(1, (now - startedAt) / 1800), 3)
    const tu = terrainMat.uniforms
    tu.uTime.value = time
    tu.uReveal.value = reveal
    tu.uLayers.value.copy(layers)
    tu.uFocus.value = current.focus
    tu.uDim.value = current.dim
    tu.uFade.value.set(r * 1.15, r * 2.4)
    const pu = pinMat.uniforms
    pu.uTime.value = time
    pu.uReveal.value = reveal
    pu.uPins.value = current.pins

    updateHud(current, dt)

    renderer.render(scene, camera)
    if (!readyMarked) {
      readyMarked = true
      canvas.dataset.ready = 'true'
    }
  }

  const onVisibility = () => {
    if (document.hidden) {
      cancelAnimationFrame(raf)
    } else if (!disposed) {
      last = performance.now()
      dirty = true
      raf = requestAnimationFrame(frame)
    }
  }
  document.addEventListener('visibilitychange', onVisibility)

  const onLost = (e: Event) => {
    e.preventDefault()
    onFail()
  }
  canvas.addEventListener('webglcontextlost', onLost)

  resize()
  syncStore()
  raf = requestAnimationFrame(frame)

  return {
    dispose() {
      disposed = true
      cancelAnimationFrame(raf)
      unsubscribe()
      ro.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointer)
      document.removeEventListener('pointerout', onPointerOut)
      window.removeEventListener(THEME_EVENT, applyTheme)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('visibilitychange', onVisibility)
      canvas.removeEventListener('webglcontextlost', onLost)
      terrainGeo.dispose()
      terrainMat.dispose()
      pinGeo.dispose()
      pinMat.dispose()
      renderer.dispose()
    },
  }
}

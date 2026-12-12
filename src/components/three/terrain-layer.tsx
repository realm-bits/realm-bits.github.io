import { useEffect, useRef } from 'react'

function supportsWebGL(): boolean {
  try {
    const c = document.createElement('canvas')
    return Boolean(c.getContext('webgl2') ?? c.getContext('webgl'))
  } catch {
    return false
  }
}

/**
 * Fixed full-page canvas behind every page. Page bodies sit on a solid background, so the
 * terrain only shows behind the page headers. three.js is fetched after first paint;
 * without WebGL (or if it fails) html[data-terrain="off"] brings back the photo hero.
 */
export function TerrainLayer() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const root = document.documentElement
    const canvas = canvasRef.current
    if (!canvas || !supportsWebGL()) {
      root.dataset.terrain = 'off'
      return
    }
    let cancelled = false
    let dispose: (() => void) | undefined
    const fail = () => {
      root.dataset.terrain = 'off'
      dispose?.()
      dispose = undefined
    }
    import('./terrain-engine')
      .then(({ createTerrainEngine }) => {
        if (cancelled) return
        root.dataset.terrain = 'on' // un-hides the canvas so the engine can measure it
        dispose = createTerrainEngine(canvas, { onFail: fail }).dispose
      })
      .catch(fail)
    return () => {
      cancelled = true
      dispose?.()
    }
  }, [])

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <canvas
        ref={canvasRef}
        className="terrain-only block h-lvh w-full opacity-0 transition-opacity duration-1000 data-[ready=true]:opacity-100"
      />
    </div>
  )
}

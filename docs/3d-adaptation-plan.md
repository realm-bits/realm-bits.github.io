# REALM × CONTOUR — 3D adaptation plan

Style source: the CONTOUR preset (near-black GIS homepage, live point-cloud terrain with
shader-drawn contour lines). Reference: https://www.draftly.space/preset-sites/contour/

Content source: `src/data/realmData.ts` only. Nothing from CONTOUR's copy (parcels, solar,
Will County, pricing, demo requests) ships.

**The idea in one line:** CONTOUR ranks land parcels on a terrain by switching data layers.
REALM turns that into a **research landscape**. The terrain is the field. The four research
pillars are the layers that light it up. The 32 papers are the pins placed on it, ranked in the
table below.

What I measured on the reference:
- three.js `Points`: 200k on desktop, 120k on phone.
- Point size about 1.55 × DPR. Contour interval 0.2 in height units. Distance fog from 20 to 44.
- A single fixed full-page canvas behind every section.
- Lenis smooth scroll.

---

## 1. Visual language to keep (translated to REALM)

| CONTOUR | REALM version |
| --- | --- |
| Near-black page `#0A0B0A`, entirely dark | Whole page dark. Page background is the REALM hero navy `oklch(0.2 0.035 258)`. The light off-white sections go away in this sandbox. |
| Body text `#E9E9E4`, grey `#6B6B66` | Off-white `oklch(0.97 0.005 250)` and slate `#9AA8B8` (logo slate) for muted text. |
| Orange accent `#FF5B1F` (switches, markers, kickers, submit button) | **Gold accent `oklch(0.8 0.11 82)`** for switches, active markers, kickers and the submit button. **Logo cyan `#00C4F0` / `#00E1FF`** for contour lines and data highlights only. No other new hues. |
| Pill buttons: light pill with a dark arrow chip, plus an outline pill | Same shapes. Off-white pill with navy text and arrow chip ("Explore publications"), and an outline pill ("Research pillars"). |
| Inter Tight display and body, Newsreader *italic* for one word per heading, IBM Plex Mono for labels and HUD | **Geist** (already self-hosted) for display and body. **Newsreader italic** (already self-hosted) for the one emphasised word. **Geist Mono** (add `@fontsource-variable/geist-mono`) instead of Plex Mono, to keep one type family. |
| Mono kickers `01 / THREE LAYERS` in accent with wide letter-spacing | `01 / RESEARCH PILLARS`, `02 / PUBLICATIONS`, … in gold mono with 0.18em tracking. |
| Floating rounded nav bar with blur | Same: a floating pill header with the animated logo2 mark, nav and a "Contact" pill. |
| Glass cards: translucent dark fill, hairline border, backdrop blur, square-ish 14–16px radius | Same, built from navy at 55–70% opacity plus `--hero-line` hairlines. Blur is capped to a few cards for performance. |
| Large tight sans headlines with an italic serif word | "Reasoning Engines *&* Learning Machines" keeps the italic `&`. Section headlines use sans with one Newsreader-italic phrase taken from existing copy (e.g. *how do machines come to know?*). |
| Hairline-ruled tables and lists with mono numerals | Used for the publications ranking, news list and join steps. |
| Film-dark, no photos | The clock-tower photo leaves the hero and becomes the **no-WebGL fallback** only. Team photos stay because they are real content. |

## 2. Section-by-section map

New order follows CONTOUR's narrative: layers → ranked results → proof → people → call to action.
Anchor ids are unchanged. The nav order in `labMetadata.navigation` is reordered to match.

| # | REALM section (id) | CONTOUR pattern used | What it shows |
| --- | --- | --- | --- |
| — | Hero `#top` | Opening hero over the terrain in **plan view**, HUD readout top-left, kicker pill, bottom strip | Kicker pill: `✳ 50+ PUBLICATIONS · 4 RESEARCH PILLARS` (from `totalPublicationsLabel` and the pillar count). Existing headline, tagline and buttons. Existing stats row. Bottom strip: `SCROLL TO EXPLORE THE FIELD` and `BITS PILANI · DEPT. OF CSIS`. |
| 01 | Research pillars `#research` | **01 / THREE LAYERS**: switch cards that recolour the terrain and re-sort the ranking | Four pillar "layers". Each card has a number, title, mono sub-label (`10 PAPERS`), summary and a switch. Switching a pillar on lights its region of the terrain and filters section 02. The existing `PillarDiagram` shows in a side panel for the last pillar switched on, with a "Browse N papers" link. |
| 02 | Publications `#publications` | **02 / SAMPLE REGION**: fly-over camera, glowing pins with a callout, ranked table | Camera flies low over the terrain. Each of the 32 papers is a pin in its pillar's region. The publications browser is restyled as CONTOUR's ranked table, with all of today's search, year/venue/pillar filters, PDF/Code links and BibTeX kept. Hovering or focusing a row pulses that paper's pin and shows a callout (`AAAI 2021 · CORE A*`). Empty state when every pillar is off: "Switch on at least one pillar to see its papers." The venue-profile stats move to section 03. |
| 03 | Projects `#projects` + `#collaborations` | **03 / IN THE FIELD**: stat cards, "used by teams at" typographic wordmark row | Stat cards from the PI metrics: 6,729 Google Scholar citations, h-index 29, 25 Q1 journal papers, 6 CORE A* papers. **Labelled as the PI's record.** Three ongoing funded projects as glass cards (agency and duration in mono). Collaborations (BirdEye AI Lab, NUS, UIC, IBM, NVIDIA) as a typographic wordmark row, since there are no logo files. |
| 04 | People `#people` | Glass cards in the CONTOUR style (no direct equivalent in the preset) | PI card plus PhD and RA cards, with mono role labels. Photos go grayscale to colour on hover and focus. |
| 05 | News `#news` | Numbered hairline list (from CONTOUR's demo steps) | Mono date, title and summary per row. "Candidate" items keep their current treatment. |
| 06 | Join + contact `#join`, `#contact` | **04 / REQUEST A DEMO**: headline, numbered steps, form card | Existing join copy and audiences as the 01/02/03 steps. The form **composes an email to `contactEmail`** (mailto) with inline validation and a success state. Nothing is sent to a server. |
| — | Footer | CONTOUR footer columns | Existing footer content, with the bottom-strip mono line. |

**Dropped from CONTOUR:** pricing, docs, the parcel/solar copy, the "used by" company names,
the demo-request business logic, and the newsletter line.

## 3. Effects and how to build them with plain `three`

One module, `src/components/three/`, loaded with `React.lazy` + dynamic `import('three')`.
No React Three Fiber, no GSAP and no Lenis: native scroll keeps keyboard, find-in-page and
anchor links working. One `requestAnimationFrame` loop drives everything.

| # | Effect | Build | Phone / low-power | Reduced motion | No WebGL |
| --- | --- | --- | --- | --- | --- |
| E1 | **Point-cloud terrain** | `THREE.Points` on a jittered grid from a seeded PRNG. Height is CPU-computed once from fBm noise (5 octaves). Four Gaussian "peaks" at seed points define the four pillar regions, stored as an `aRegion` attribute. Custom `ShaderMaterial` with point size `1.55 × dpr` and fog from 20 to 44. | 150k points on desktop. **50k** on phones, or on devices with `hardwareConcurrency ≤ 4` or Save-Data. DPR capped at 1.75 (1.25 on phone). | Renders one static oblique frame. | Hero shows the clock-tower photo with the navy tint (today's hero). Other sections use a plain navy background. |
| E2 | **Shader-drawn contour lines** | In the fragment shader, `d = abs(fract(h / uInterval) - 0.5)` with a screen-space band via `fwidth`. Points on a contour line brighten to cyan and grow slightly, so the lines emerge from the dots. Interval 0.2. | Same shader, with the band widened slightly. | Static. | — |
| E3 | **Scroll tilt (plan → oblique)** | A camera rig with a pitch target scrubbed by hero-to-01 scroll progress. Pitch goes from 90° (plan) to about 38°, damped with a lerp each frame so it scrubs both ways. A small pointer parallax runs only on hover-capable devices. | Same, with a smaller pitch range. | Fixed oblique camera, no parallax. | — |
| E4 | **HUD readout** | Decorative mono block, `aria-hidden`. VIEW (`PLAN` / `OBLIQUE` / `FLY-OVER`) follows the scroll state. X/Y/H show the terrain coordinates under the pointer, from intersecting with the ground plane. Campus LAT/LON is static. | Hidden under 768px. | Static values. | Hidden. |
| E5 | **Layer recolour (pillar switches)** | `uLayers` vec4 uniform, one channel per pillar, tweened over 600ms. Points in an active region mix toward gold, contour points toward cyan, inactive regions dim (`uDim`). | Same. | Instant switch, no tween. | Switches still filter the table. |
| E6 | **Fly-over** (section 02) | Camera dolly along a `CatmullRomCurve3` over the terrain, scrubbed by section-02 scroll progress. | Shorter path, wider field of view. | Static wide shot. | — |
| E7 | **Paper pins + pulsing marker + callout** | 32 pins as a second `Points` layer, placed in their pillar's region (deterministic by id). The active pin gets a gold ring sprite that pulses by scale and opacity. The callout is HTML, positioned by projecting the 3D point to the screen each frame with a CSS transform. | Pins kept. Callout appears on tap. | No pulse; the ring is static. | Hidden; the table still works. |
| E8 | **Reveal on enter** | IntersectionObserver at about 15% in view, once. Opacity plus 12px translate, 500ms ease-out, 60ms stagger. All text is in the HTML from first load. | Same. | Everything in its final state. | Same. |
| E9 | **Stat count-up** (03) | Counter driven by `requestAnimationFrame` on first view. The real number is in the DOM from the start, for SEO and screen readers. | Same. | Final numbers only. | Same. |
| E10 | **Glass cards + switches + pill buttons** | CSS only: `backdrop-filter` with a solid fallback, transform/opacity hovers at 150–250ms, gold focus rings. | Blur off under 768px (solid fill). | No hover motion. | Same. |
| E11 | **Pause rules** | Stop the loop when the tab is hidden or the canvas is fully covered (footer, open dialog). Resize is throttled. Geometry, material and renderer are disposed on unmount. | — | — | — |

Bundle: a tree-shaken three.js core (Points, ShaderMaterial, BufferGeometry, PerspectiveCamera,
Sprite) in its own lazy chunk of about 120–140 kB gzip. The main bundle stays about where it is
now (134 kB gzip).

## 4. Media: what CONTOUR ships and what replaces it

CONTOUR ships **no hosted images or video**. Everything is procedural, so there are no Draftly
media links to replace or hotlink.

| Visual | REALM source |
| --- | --- |
| Terrain, contour lines, pins, markers | Procedural (three.js shaders) |
| Header mark | Inline animated logo2 (`src/components/brand/logo-marks.tsx`) |
| Hero fallback (no WebGL) | `public/images/bits-pilani-clock-tower.webp` |
| Pillar detail visuals | Existing `src/components/diagrams/*` |
| Team | Existing `public/images/team/*` |
| Collaborator "logos" | Typographic wordmarks in Geist / Newsreader italic, since `logoPath` is null for all of them |
| Social preview image (new) | A still of the terrain exported once to `public/og-realm-3d.png` |

## 5. Implementation steps (small, each ends with `npm run build`)

1. **Tokens and type.** Add the dark-page tokens (page, glass, hairline, mono, kicker) to
   `globals.css`. Add Geist Mono. Add `Kicker`, `PillButton` and `GlassCard` primitives.
2. **Structure.** Reorder the sections in `App.tsx` and the nav order in data. Restyle the
   header as a floating pill.
3. **Terrain engine (static).** Lazy three.js chunk with E1, E2 and E11. Fixed canvas behind
   `<main>`, plus capability and fallback detection.
4. **Scroll director.** One rAF loop with section progress driving camera states
   (E3, E6) and reduced-motion handling.
5. **Hero.** Restyle the hero, add the HUD (E4) and the bottom strip. The photo becomes
   the fallback only.
6. **01 Pillars as layers.** Pillar state becomes a multi-select set lifted into `App` and
   shared with the publications browser. Add switch cards, E5 and the diagram panel.
7. **02 Publications.** Ranked-table restyle, multi-pillar filter, empty state, pins and
   callout (E7), and row ↔ pin linking. Retest search, year/venue filters, PDF/Code links,
   BibTeX copy and `#pub-<id>` deep links.
8. **03 In the field.** Metric stat cards (E9), project cards, collaborator wordmark row,
   and the moved venue profile.
9. **04 People, 05 News.** Glass cards and the numbered list (E8).
10. **06 Join.** Numbered steps and the mailto form with validation and success state.
11. **Footer, meta and QA.** `theme-color`, Open Graph image, and checks at 375, 768 and
    1440px with reduced motion and no WebGL. Bundle check, then push.

## Decisions (defaults accepted on 2026-12-09, all six built as described)

1. **Whole site dark?** CONTOUR is dark top to bottom. The plan drops REALM's light content
   sections in this sandbox.
2. **Headline style.** Switch section headings from light serif to sans with one italic serif
   phrase, as in CONTOUR. The hero keeps its current wording.
3. **Section order.** Publications moves before Projects (layers → results → proof).
4. **PI metrics in "In the field".** They are Prof. Narang's personal record, so they would be
   labelled as such. Or leave them out of that section.
5. **Join form.** A mailto-composing form needs a short list of "I'm interested in…" options
   (e.g. PhD, research assistant, thesis/project, collaboration). Faculty should confirm the list.
6. **HUD coordinates.** Show the real campus latitude/longitude (to be verified), or only the
   abstract X/Y/H readout.

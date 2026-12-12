import { useEffect, useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { PillarDiagram } from '@/components/diagrams'
import { PageHeader, pillChip, pillPrimary } from '@/components/ui/section-heading'
import { projects, publications, researchPillars } from '@/data/realmData'
import { href, paperHref } from '@/lib/router'
import { cn } from '@/lib/utils'

/**
 * Research areas, laid out as in the first 3D design: a list of areas on the left and a
 * panel on the right with the selected area's diagram, topics, papers and projects.
 * Cards and panel are solid so the text stays readable; the terrain only shows in the
 * margin on the right.
 */
export function ResearchPage({ area }: { area: string | null }) {
  const [activeId, setActiveId] = useState(() => (researchPillars.find((p) => p.slug === area) ?? researchPillars[0]).id)
  const panelRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  // Links such as #/research?area=computer-vision open the page with that area selected.
  useEffect(() => {
    const match = researchPillars.find((p) => p.slug === area)
    if (!match) return
    setActiveId(match.id)
    const frame = requestAnimationFrame(() => listRef.current?.scrollIntoView({ block: 'start' }))
    return () => cancelAnimationFrame(frame)
  }, [area])

  const active = researchPillars.find((p) => p.id === activeId) ?? researchPillars[0]
  const papers = publications.filter((p) => p.pillarTag === active.tag)
  const selected = [...papers]
    .sort((a, b) => Number(b.featured) - Number(a.featured) || (b.year ?? 9999) - (a.year ?? 9999))
    .slice(0, 3)
  const related = projects.filter((p) => p.pillarTag === active.tag)

  const select = (id: string) => {
    setActiveId(id)
    // On narrow screens the panel sits below the list, so bring it into view.
    if (window.matchMedia('(max-width: 1023px)').matches) {
      setTimeout(() => panelRef.current?.scrollIntoView({ block: 'start' }), 30)
    }
  }

  return (
    <>
      <PageHeader title="Research" intro="Our work falls into four areas. Select an area to see its papers and projects." />
      <div className="relative isolate">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-background lg:bg-transparent lg:bg-[linear-gradient(90deg,var(--background)_0%,var(--background)_46%,color-mix(in_oklab,var(--background)_70%,transparent)_70%,color-mix(in_oklab,var(--background)_45%,transparent)_100%)]"
        />
        <div
          ref={listRef}
          className="mx-auto grid max-w-6xl scroll-mt-24 grid-cols-1 items-start gap-10 px-6 pt-4 pb-24 lg:grid-cols-[5fr_6fr] lg:gap-12"
        >
          <div className="flex flex-col gap-3">
            <h2 className="px-1 text-sm text-muted-foreground">Research areas</h2>
            <ul className="flex flex-col gap-3" role="list">
              {researchPillars.map((pillar, index) => {
                const isActive = pillar.id === activeId
                return (
                  <li key={pillar.id}>
                    <div
                      className={cn(
                        'relative flex flex-col gap-3 rounded-2xl border bg-card p-5 transition-colors duration-200 has-[button:focus-visible]:ring-3 has-[button:focus-visible]:ring-ring/60',
                        isActive ? 'border-accent/70' : 'hover:border-foreground/30',
                      )}
                    >
                      <div className="flex min-w-0 items-baseline gap-3">
                        <span className="w-3 text-sm text-muted-foreground tabular-nums" aria-hidden="true">
                          {index + 1}
                        </span>
                        <span
                          aria-hidden="true"
                          className={cn('size-2 shrink-0 -translate-y-px rounded-full transition-colors', isActive ? 'bg-accent' : 'bg-muted-foreground/50')}
                        />
                        <h3 className="min-w-0 text-lg font-medium leading-snug tracking-tight">
                          <button
                            type="button"
                            onClick={() => select(pillar.id)}
                            aria-pressed={isActive}
                            aria-controls="area-detail"
                            className="text-left outline-none after:absolute after:inset-0 after:rounded-2xl after:content-['']"
                          >
                            {pillar.title}
                          </button>
                        </h3>
                      </div>
                      <p className={cn('pl-8 text-sm leading-relaxed text-foreground/85', !isActive && 'line-clamp-2')}>{pillar.summary}</p>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>

          <div
            id="area-detail"
            ref={panelRef}
            className="flex scroll-mt-24 flex-col gap-6 rounded-3xl border bg-card p-4 shadow-xl shadow-black/30 md:p-6 lg:sticky lg:top-28"
          >
            <PillarDiagram key={active.id} tag={active.tag} className="hidden animate-in fade-in duration-500 sm:block" />

            <div className="flex flex-col gap-5 px-1 pb-1">
              <h2 className="text-2xl font-medium leading-tight tracking-tight">{active.title}</h2>

              <div className="flex flex-col gap-2">
                <h3 className="text-sm text-muted-foreground">Topics</h3>
                <ul className="flex flex-wrap gap-2">
                  {active.legacyThemes.map((theme) => (
                    <li key={theme} className="rounded-full border px-3 py-1 text-sm text-foreground/90">
                      {theme}
                    </li>
                  ))}
                </ul>
              </div>

              {selected.length > 0 && (
                <div className="flex flex-col gap-3">
                  <h3 className="text-sm text-muted-foreground">Selected papers</h3>
                  <ul className="flex flex-col gap-2.5">
                    {selected.map((p) => (
                      <li key={p.id} className="flex gap-3 leading-snug">
                        <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                        <a href={paperHref(p.id)} className="hover:underline hover:underline-offset-4">
                          {p.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {related.length > 0 && (
                <div className="flex flex-col gap-3">
                  <h3 className="text-sm text-muted-foreground">Ongoing projects</h3>
                  <ul className="flex flex-col gap-3">
                    {related.map((p) => (
                      <li key={p.id} className="flex flex-col gap-0.5 leading-snug">
                        <a href={href('projects')} className="hover:underline hover:underline-offset-4">
                          {p.title}
                        </a>
                        <span className="text-sm text-muted-foreground">{p.agency}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="border-t pt-5">
                <a href={href('publications', { area: active.slug })} className={pillPrimary}>
                  All {papers.length} papers in this area
                  <span className={pillChip}>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

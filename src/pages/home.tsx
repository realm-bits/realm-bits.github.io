import { ArrowRight } from 'lucide-react'
import { NewsCards } from '@/components/news-list'
import { BlockTitle, PageBody, pillChip, pillOutline, pillPrimary } from '@/components/ui/section-heading'
import { labMetadata, publications, researchPillars } from '@/data/realmData'
import { CAMPUS_COORDS, assetUrl, isMember, venueShort, yearLabel } from '@/lib/realm'
import { href, paperHref } from '@/lib/router'
import { cn } from '@/lib/utils'

/** Shown only when WebGL is unavailable (html[data-terrain="off"]). */
const HERO_FALLBACK = assetUrl('images/bits-pilani-clock-tower.webp')

const recentPapers = [...publications]
  .filter((p) => p.year !== null)
  .sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || Number(b.featured) - Number(a.featured))
  .slice(0, 4)

/**
 * Small terrain readout. LAT and LON are the campus; X and Y are filled in by the engine
 * (data-hud cells): they follow the ground point under the mouse while it is over the
 * hero and ease back to the view centre when it leaves.
 */
function TerrainHud() {
  const rows: Array<[string, string, string | null]> = [
    ['LAT', CAMPUS_COORDS.lat, null],
    ['LON', CAMPUS_COORDS.lon, null],
    ['LOC', 'PILANI, IN', null],
    ['X', '  0.00', 'x'],
    ['Y', '  0.00', 'y'],
  ]
  return (
    <dl
      aria-hidden="true"
      className="terrain-only grid w-fit grid-cols-[2.25rem_auto] gap-x-3 gap-y-0.5 rounded-lg border bg-background/90 px-3 py-2.5 font-mono text-xs uppercase tracking-widest text-muted-foreground shadow-lg shadow-black/30 light:shadow-black/10 lg:absolute lg:top-28 lg:right-6"
    >
      {rows.map(([k, v, key]) => (
        <div key={k} className="contents">
          <dt>{k}</dt>
          <dd className="text-right whitespace-pre text-foreground tabular-nums" data-hud={key ?? undefined}>
            {v}
          </dd>
        </div>
      ))}
    </dl>
  )
}

function Hero() {
  return (
    <section data-hud-zone className="relative isolate flex min-h-[88svh] flex-col overflow-hidden">
      {/* No-WebGL fallback: the campus photo under a navy tint. */}
      <div aria-hidden="true" className="terrain-fallback pointer-events-none absolute inset-0 -z-10">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat grayscale-[35%]"
          style={{ backgroundImage: `url("${HERO_FALLBACK}")` }}
        />
        <div className="absolute inset-0 bg-background/85" />
      </div>
      {/* Near-solid behind the text on the left; the terrain stays visible on the right. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[color-mix(in_oklab,var(--background)_80%,transparent)] md:bg-transparent md:bg-[linear-gradient(90deg,var(--background)_0%,color-mix(in_oklab,var(--background)_90%,transparent)_38%,color-mix(in_oklab,var(--background)_35%,transparent)_62%,transparent_85%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-32 bg-linear-to-b from-transparent to-background"
      />

      <div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-7 px-6 pt-36 pb-20">
        <TerrainHud />
        <p className="text-sm text-muted-foreground">
          {labMetadata.department}, {labMetadata.institution}
        </p>
        <h1 className="max-w-4xl text-5xl font-medium leading-[1.02] tracking-[-0.04em] text-balance sm:text-6xl md:text-7xl">
          Reasoning Engines <span className="text-accent">&amp;</span> Learning Machines
        </h1>
        <p className="max-w-xl text-lg leading-relaxed text-foreground/90 text-pretty">
          REALM is an AI research group led by Prof. Pratik Narang. Our research covers natural
          language processing, computer vision and multimodal learning, security and digital forensics,
          and reinforcement learning and trustworthy AI. We work with government and industry partners
          on problems in cybersecurity, law enforcement, public safety and customer feedback analysis.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <a href={href('publications')} className={pillPrimary}>
            Publications
            <span className={pillChip}>
              <ArrowRight className="size-4" aria-hidden="true" />
            </span>
          </a>
          <a href={href('research')} className={pillOutline}>
            Research areas
          </a>
        </div>
      </div>
    </section>
  )
}

export function HomePage() {
  return (
    <>
      <Hero />
      <PageBody>
        <section aria-labelledby="home-news" className="flex flex-col gap-6">
          <BlockTitle link={{ href: href('news'), label: 'All news' }}>
            <span id="home-news">Latest news</span>
          </BlockTitle>
          <NewsCards limit={3} />
        </section>

        <section aria-labelledby="home-research" className="flex flex-col gap-6">
          <BlockTitle link={{ href: href('research'), label: 'More on our research' }}>
            <span id="home-research">Research areas</span>
          </BlockTitle>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2" role="list">
            {researchPillars.map((p) => (
              <li key={p.id}>
                <a
                  href={href('research', { area: p.slug })}
                  className="group flex h-full flex-col gap-2 rounded-2xl border bg-card p-6 transition-colors hover:border-foreground/30"
                >
                  <h3 className="flex items-center justify-between gap-3 text-lg font-medium">
                    {p.title}
                    <ArrowRight
                      className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </h3>
                  <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">{p.summary}</p>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="home-papers" className="flex flex-col gap-6">
          <BlockTitle link={{ href: href('publications'), label: 'All publications' }}>
            <span id="home-papers">Recent papers</span>
          </BlockTitle>
          <ul className="flex flex-col" role="list">
            {recentPapers.map((p, i) => (
              <li key={p.id} className={cn('flex flex-col gap-1.5 py-5', i > 0 && 'border-t')}>
                <a href={paperHref(p.id)} className="text-lg font-medium leading-snug hover:underline hover:underline-offset-4">
                  {p.title}
                </a>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {p.authors.map((a, k) => (
                    <span key={`${a}-${k}`}>
                      <span className={cn(isMember(a) && 'font-medium text-foreground')}>{a}</span>
                      {k < p.authors.length - 1 && ', '}
                    </span>
                  ))}
                </p>
                <p className="text-sm text-foreground/80">
                  {venueShort(p)} {yearLabel(p)}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col items-start gap-4 rounded-2xl border bg-card p-6 md:flex-row md:items-center md:justify-between md:p-8">
          <div className="flex flex-col gap-1">
            <h2 className="text-xl font-medium">Want to work with us?</h2>
            <p className="text-muted-foreground">PhD applicants, BITS Pilani students and research partners can get in touch.</p>
          </div>
          <a href={href('join')} className={pillPrimary}>
            Join us
            <span className={pillChip}>
              <ArrowRight className="size-4" aria-hidden="true" />
            </span>
          </a>
        </section>
      </PageBody>
    </>
  )
}

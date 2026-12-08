import { ArrowRight } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { labMetadata, publications, researchPillars } from '@/data/realmData'
import { principalInvestigator } from '@/lib/realm'
import { cn } from '@/lib/utils'

const [acronymLead, ...nameRest] = labMetadata.name
  .replace(/^.*\((.*)\)$/, '$1')
  .split(' and ')

const stats = [
  {
    label: 'Research pillars',
    value: `${researchPillars.length} tracks`,
  },
  {
    label: 'Publication record',
    value: principalInvestigator?.metrics?.totalPublicationsLabel ?? `${publications.length} papers`,
  },
  {
    label: 'Based in',
    value: labMetadata.location.replace(/, India$/, ''),
  },
]

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden bg-hero text-hero-foreground">
      <div aria-hidden="true" className="hero-grid pointer-events-none absolute inset-0" />

      <div className="relative mx-auto flex max-w-6xl flex-col gap-10 px-6 pb-24 pt-20 md:pb-32 md:pt-28">
        <div className="flex animate-in fade-in slide-in-from-bottom-2 duration-700 fill-mode-both">
          <span className="inline-flex flex-wrap items-center gap-3 rounded-full border border-hero-line bg-hero-foreground/5 py-1.5 pl-1.5 pr-4 text-xs font-medium uppercase tracking-[0.16em] text-hero-muted">
            <span className="rounded-full bg-accent px-2 py-0.5 text-[0.7rem] font-semibold tracking-[0.12em] text-accent-foreground">
              {labMetadata.institution}
            </span>
            <span className="hidden sm:inline">{labMetadata.department}</span>
            <span className="sm:hidden">Dept. of CSIS</span>
          </span>
        </div>

        <h1 className="max-w-4xl animate-in fade-in slide-in-from-bottom-3 font-serif text-5xl font-light leading-[1.02] tracking-tight text-balance delay-150 duration-700 fill-mode-both sm:text-6xl md:text-7xl lg:text-8xl">
          {acronymLead} <span className="italic text-accent">&amp;</span> {nameRest.join(' and ')}
        </h1>

        <p className="max-w-2xl animate-in fade-in slide-in-from-bottom-3 text-lg leading-relaxed text-hero-muted text-pretty delay-300 duration-700 fill-mode-both">
          {labMetadata.tagline} We study how machines reason, ground what they know, and scale
          reliably — across language, vision, and production ML systems.
        </p>

        <div className="flex animate-in flex-col gap-3 fade-in slide-in-from-bottom-3 delay-500 duration-700 fill-mode-both sm:flex-row">
          <a
            href="#publications"
            className={cn(
              buttonVariants({ size: 'lg' }),
              'h-11 bg-accent px-5 text-sm font-semibold text-accent-foreground hover:bg-accent/90',
            )}
          >
            Explore Publications
            <ArrowRight data-icon="inline-end" aria-hidden="true" />
          </a>
          <a
            href="#research"
            className={cn(
              buttonVariants({ variant: 'outline', size: 'lg' }),
              'h-11 border-hero-line bg-transparent px-5 text-sm text-hero-foreground hover:bg-hero-foreground/5 hover:text-hero-foreground',
            )}
          >
            Research Pillars
          </a>
        </div>

        <dl className="mt-8 grid animate-in grid-cols-1 gap-6 border-t border-hero-line pt-8 fade-in delay-700 duration-700 fill-mode-both sm:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col gap-1">
              <dt className="text-xs uppercase tracking-[0.16em] text-hero-muted">{s.label}</dt>
              <dd className="font-serif text-xl">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

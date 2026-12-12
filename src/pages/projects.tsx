import { Building2, CalendarRange } from 'lucide-react'
import { BlockTitle, PageBody, PageHeader } from '@/components/ui/section-heading'
import { labMetadata, projects, publications } from '@/data/realmData'
import { paperHref } from '@/lib/router'

const AREA_LABELS: Record<string, string> = {
  cybersecurity: 'Cybersecurity',
  'trustworthy-cost-efficient-ai': 'Trustworthy and cost-efficient AI',
  'enterprise-feedback-analytics': 'Customer feedback analytics',
  'natural-language-processing': 'Natural language processing',
}

function areaLabel(slug: string): string {
  return AREA_LABELS[slug] ?? slug.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase())
}

/** Project summaries still marked as drafts are not shown publicly. */
function isDraftSummary(summary: string): boolean {
  return /draft placeholder/i.test(summary)
}

export function ProjectsPage() {
  return (
    <>
      <PageHeader title="Projects" intro="Sponsored research projects currently running in the lab." />
      <PageBody>
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3" role="list">
          {projects.map((project) => {
            const related = publications.filter((p) => p.projectId === project.id)
            return (
              <li key={project.id} className="flex">
                <article className="flex w-full flex-col gap-4 rounded-2xl border bg-card p-6">
                  <p className="text-sm text-accent">{project.pillarTag}</p>
                  <h2 className="text-lg font-medium leading-snug text-pretty">{project.title}</h2>
                  {!isDraftSummary(project.summary) && (
                    <p className="text-sm leading-relaxed text-muted-foreground">{project.summary}</p>
                  )}
                  <dl className="flex flex-col gap-2 text-sm">
                    <div className="flex items-start gap-2">
                      <dt className="sr-only">Funded by</dt>
                      <Building2 className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                      <dd>{project.agency}</dd>
                    </div>
                    <div className="flex items-start gap-2">
                      <dt className="sr-only">Duration</dt>
                      <CalendarRange className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                      <dd className="text-muted-foreground">{project.duration}</dd>
                    </div>
                  </dl>
                  <ul className="flex flex-wrap gap-1.5" aria-label="Topics">
                    {project.areas.map((area) => (
                      <li key={area} className="rounded-full border px-2.5 py-0.5 text-xs text-foreground/85">
                        {areaLabel(area)}
                      </li>
                    ))}
                  </ul>
                  {related.length > 0 && (
                    <div className="mt-auto flex flex-col gap-2 border-t pt-4">
                      <h3 className="text-sm text-muted-foreground">Papers from this project</h3>
                      <ul className="flex flex-col gap-1.5">
                        {related.map((p) => (
                          <li key={p.id} className="text-sm leading-snug">
                            <a href={paperHref(p.id)} className="hover:underline hover:underline-offset-4">
                              {p.title.split(':')[0]}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </article>
              </li>
            )
          })}
        </ul>

        <section aria-labelledby="collaborators" className="flex flex-col gap-6">
          <BlockTitle>
            <span id="collaborators">Collaborators</span>
          </BlockTitle>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3" role="list">
            {labMetadata.collaborations.map((c) => (
              <li key={c.id} className="flex flex-col gap-1.5 rounded-2xl border bg-card p-5">
                <span className="font-medium">{c.name}</span>
                <span className="text-sm text-muted-foreground">{c.type === 'industry' ? 'Industry' : 'Academic'}</span>
                {c.focusAreas && c.focusAreas.length > 0 && (
                  <span className="text-sm leading-relaxed text-muted-foreground">
                    Joint work on {c.focusAreas.slice(0, -1).join(', ')} and {c.focusAreas.at(-1)}.
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      </PageBody>
    </>
  )
}

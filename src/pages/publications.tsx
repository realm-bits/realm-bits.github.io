import { PublicationsBrowser } from '@/components/sections/publications-browser'
import { PageBody, PageHeader } from '@/components/ui/section-heading'

type PublicationsPageProps = { area: string | null; application: string | null; paper: string | null }

export function PublicationsPage({ area, application, paper }: PublicationsPageProps) {
  return (
    <>
      <PageHeader title="Publications" />
      <PageBody>
        <PublicationsBrowser area={area} application={application} paper={paper} />
      </PageBody>
    </>
  )
}

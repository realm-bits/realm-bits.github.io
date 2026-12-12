import { PublicationsBrowser } from '@/components/sections/publications-browser'
import { PageBody, PageHeader } from '@/components/ui/section-heading'

export function PublicationsPage({ area, paper }: { area: string | null; paper: string | null }) {
  return (
    <>
      <PageHeader title="Publications" intro="Papers by lab members, newest first. Lab members are shown in bold." />
      <PageBody>
        <PublicationsBrowser area={area} paper={paper} />
      </PageBody>
    </>
  )
}

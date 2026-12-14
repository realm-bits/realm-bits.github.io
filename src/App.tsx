import { useEffect, useRef } from 'react'
import { SiteFooter } from '@/components/sections/site-footer'
import { SiteHeader } from '@/components/sections/site-header'
import { TerrainLayer } from '@/components/three/terrain-layer'
import { HomePage } from '@/pages/home'
import { ContactPage } from '@/pages/contact'
import { NewsPage } from '@/pages/news'
import { PeoplePage } from '@/pages/people'
import { ProjectsPage } from '@/pages/projects'
import { PublicationsPage } from '@/pages/publications'
import { ResearchPage } from '@/pages/research'
import { ResourcesPage } from '@/pages/resources'
import { useRoute, type Page } from '@/lib/router'
import { terrainStore } from '@/lib/terrain-store'

const TITLES: Record<Page, string> = {
  home: 'REALM | BITS Pilani',
  research: 'Research | REALM, BITS Pilani',
  publications: 'Publications | REALM, BITS Pilani',
  projects: 'Projects | REALM, BITS Pilani',
  resources: 'Datasets, code and demos | REALM, BITS Pilani',
  people: 'People | REALM, BITS Pilani',
  news: 'News | REALM, BITS Pilani',
  contact: 'Contact us | REALM, BITS Pilani',
}

export function App() {
  const { page, params } = useRoute()
  const mainRef = useRef<HTMLElement>(null)
  const firstRender = useRef(true)

  // New page: start at the top, update the tab title and the terrain view, and move
  // keyboard focus to the content (not on first load).
  useEffect(() => {
    document.title = TITLES[page]
    terrainStore.set({ page })
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    // Pages that scroll to a target themselves (a paper, a research area) keep their position.
    const scrollsItself = params.has('paper') || (page === 'research' && params.has('area'))
    if (!scrollsItself) window.scrollTo({ top: 0, behavior: 'instant' })
    mainRef.current?.focus({ preventScroll: true })
    // Only the page matters here; params are read once per page change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page])

  return (
    <>
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          mainRef.current?.focus()
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-accent focus:px-3 focus:py-2 focus:text-sm focus:text-accent-foreground"
      >
        Skip to content
      </a>
      <TerrainLayer />
      <SiteHeader page={page} />
      <main id="main" ref={mainRef} tabIndex={-1} className="relative z-10 outline-none">
        {page === 'home' && <HomePage />}
        {page === 'research' && <ResearchPage area={params.get('area')} />}
        {page === 'publications' && <PublicationsPage area={params.get('area')} application={params.get('application')} paper={params.get('paper')} />}
        {page === 'projects' && <ProjectsPage />}
        {page === 'resources' && <ResourcesPage />}
        {page === 'people' && <PeoplePage />}
        {page === 'news' && <NewsPage />}
        {page === 'contact' && <ContactPage />}
      </main>
      <SiteFooter />
    </>
  )
}

import { useSyncExternalStore } from 'react'

/**
 * Hash routing (#/research, #/publications?area=…), so the site keeps working on
 * GitHub Pages under any sub-path without server rewrites.
 */
export const PAGES = ['home', 'research', 'publications', 'projects', 'resources', 'people', 'news', 'contact'] as const
export type Page = (typeof PAGES)[number]

export type Route = { page: Page; params: URLSearchParams }

// Old one-page anchors still land on the right page.
const LEGACY: Record<string, Page> = {
  top: 'home',
  main: 'home',
  join: 'contact',
  collaborations: 'projects',
}

function parse(hash: string): Route {
  const legacyPub = hash.match(/^#pub-(.+)$/)
  if (legacyPub) return { page: 'publications', params: new URLSearchParams({ paper: legacyPub[1] }) }

  const match = hash.match(/^#\/?([a-z-]*)(?:\?(.*))?$/)
  const name = match?.[1] ?? ''
  const params = new URLSearchParams(match?.[2] ?? '')
  if ((PAGES as readonly string[]).includes(name)) return { page: name as Page, params }
  return { page: LEGACY[name] ?? 'home', params }
}

export function href(page: Page, params?: Record<string, string>): string {
  const path = page === 'home' ? '#/' : `#/${page}`
  const query = params ? new URLSearchParams(params).toString() : ''
  return query ? `${path}?${query}` : path
}

export function paperHref(id: string): string {
  return href('publications', { paper: id })
}

let current = parse(window.location.hash)
let currentHash = window.location.hash
const listeners = new Set<() => void>()

window.addEventListener('hashchange', () => {
  if (window.location.hash === currentHash) return
  currentHash = window.location.hash
  current = parse(currentHash)
  listeners.forEach((l) => l())
})

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useRoute(): Route {
  return useSyncExternalStore(subscribe, () => current)
}

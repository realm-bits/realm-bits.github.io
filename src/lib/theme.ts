/**
 * Light/dark theme. Dark is the default; the choice is saved in localStorage and applied
 * before first paint by the inline script in index.html, so there is no flash.
 * Listeners (the terrain) hear about changes through the THEME_EVENT window event.
 */

export type Theme = 'dark' | 'light'

const STORAGE_KEY = 'realm-theme'
export const THEME_EVENT = 'realm-theme-change'

const THEME_COLOR: Record<Theme, string> = { dark: '#151c2c', light: '#f6f8fb' }

export function getTheme(): Theme {
  return document.documentElement.classList.contains('light') ? 'light' : 'dark'
}

export function setTheme(theme: Theme) {
  const root = document.documentElement
  root.classList.toggle('light', theme === 'light')
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme])
  document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', theme)
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Private mode or storage disabled: the choice just lasts for this page view.
  }
  window.dispatchEvent(new CustomEvent<Theme>(THEME_EVENT, { detail: theme }))
}

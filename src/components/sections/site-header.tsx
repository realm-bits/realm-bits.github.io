import { useEffect, useRef, useState } from 'react'
import { Menu, Moon, Sun, X } from 'lucide-react'
import { RealmLogo } from '@/components/brand/realm-logo'
import { labMetadata } from '@/data/realmData'
import { href, type Page } from '@/lib/router'
import { getTheme, setTheme, type Theme } from '@/lib/theme'
import { cn } from '@/lib/utils'

const navItems = labMetadata.navigation.main
const contactItem = labMetadata.navigation.more[0]

/** Sun/moon button that switches between the dark (default) and light themes. */
function ThemeToggle() {
  const [theme, setThemeState] = useState<Theme>(getTheme)
  const next: Theme = theme === 'light' ? 'dark' : 'light'
  return (
    <button
      type="button"
      className="inline-flex size-11 items-center justify-center rounded-full border border-border text-foreground outline-none transition-colors hover:bg-foreground/10 focus-visible:ring-3 focus-visible:ring-ring/60 lg:size-9"
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      onClick={() => {
        setTheme(next)
        setThemeState(next)
      }}
    >
      {theme === 'light' ? <Moon className="size-4" aria-hidden="true" /> : <Sun className="size-4" aria-hidden="true" />}
    </button>
  )
}

const pageOf = (link: string) => link.replace(/^#\//, '') as Page

/** Floating pill nav; the current page is marked with aria-current. */
export function SiteHeader({ page }: { page: Page }) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close the mobile menu when the page changes.
  useEffect(() => setOpen(false), [page])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      menuButton.current?.focus()
    }
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node
      if (!panel.current?.contains(target) && !menuButton.current?.contains(target)) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onPointer)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  return (
    // theme-dark: the top bar (and its mobile menu) stays dark in the light theme too.
    <header className="theme-dark pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-3 md:px-6 md:pt-4">
      <div
        className={cn(
          'glass pointer-events-auto mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-full py-3 pr-3 pl-5 lg:py-4 transition-shadow duration-300',
          scrolled && 'shadow-lg shadow-black/30 light:shadow-black/10',
        )}
      >
        <a
          href={href('home')}
          aria-label="REALM, BITS Pilani: home"
          className="flex items-center rounded-full text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
        >
          <RealmLogo compact label={null} />
        </a>

        <nav aria-label="Main" className="flex items-center gap-2">
          <ul className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => {
              const isActive = page === pageOf(item.href)
              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'inline-flex h-9 items-center rounded-full px-3.5 text-sm outline-none transition-colors duration-200 focus-visible:ring-3 focus-visible:ring-ring/60',
                      isActive ? 'bg-foreground/10 text-foreground' : 'text-foreground/80 hover:text-foreground',
                    )}
                  >
                    {item.label}
                  </a>
                </li>
              )
            })}
          </ul>
          <ThemeToggle />
          {contactItem && (
            <a
              href={contactItem.href}
              aria-current={page === 'contact' ? 'page' : undefined}
              className="hidden h-9 items-center rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground outline-none transition-colors hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/60 sm:inline-flex"
            >
              {contactItem.label}
            </a>
          )}
          <button
            ref={menuButton}
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-full border border-border text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/60 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-4" aria-hidden="true" /> : <Menu className="size-4" aria-hidden="true" />}
          </button>
        </nav>
      </div>

      <div
        ref={panel}
        id="mobile-nav"
        hidden={!open}
        className="pointer-events-auto mx-auto mt-2 max-w-6xl rounded-3xl border bg-background shadow-lg shadow-black/40 lg:hidden"
      >
        <ul className="flex flex-col px-5 py-3">
          {[{ label: 'Home', href: href('home') }, ...navItems, ...labMetadata.navigation.more].map((item) => {
            const isActive = page === (pageOf(item.href) || 'home')
            return (
              <li key={item.href}>
                <a
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'flex min-h-11 items-center text-base transition-colors hover:text-foreground',
                    isActive ? 'text-accent' : 'text-foreground/85',
                  )}
                >
                  {item.label}
                </a>
              </li>
            )
          })}
        </ul>
      </div>
    </header>
  )
}

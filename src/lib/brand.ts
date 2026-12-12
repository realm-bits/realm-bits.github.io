import type { ComponentType } from 'react'
import { Logo1Mark, Logo2Mark } from '@/components/brand/logo-marks'
import { assetUrl } from '@/lib/realm'

type LogoEntry = {
  /** Complete lockup (symbol + wordmark) as supplied, in public/images/logos/. */
  full: string
  /** Inline, animated symbol fitted to its own outline (no background, no wordmark). */
  Mark: ComponentType<{ className?: string; title?: string }>
}

const LOGOS = {
  logo1: { full: assetUrl('images/logos/logo1.svg'), Mark: Logo1Mark },
  logo2: { full: assetUrl('images/logos/logo2.svg'), Mark: Logo2Mark },
} satisfies Record<string, LogoEntry>

/** Switch the site's logo here ('logo1' | 'logo2'). */
export const ACTIVE_LOGO: keyof typeof LOGOS = 'logo2'

export const logo: LogoEntry = LOGOS[ACTIVE_LOGO]

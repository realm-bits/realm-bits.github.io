import type { ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * Top of every inner page. The terrain shows through on the right; the left side, where
 * the text is, sits on a near-solid scrim so it always reads cleanly.
 */
export function PageHeader({ title, intro, children }: { title: string; intro?: ReactNode; children?: ReactNode }) {
  return (
    <div className="relative isolate">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[color-mix(in_oklab,var(--background)_82%,transparent)] md:bg-transparent md:bg-[linear-gradient(90deg,var(--background)_0%,color-mix(in_oklab,var(--background)_90%,transparent)_45%,color-mix(in_oklab,var(--background)_30%,transparent)_70%,transparent_90%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-24 bg-linear-to-b from-transparent to-background"
      />
      <div className="mx-auto flex min-h-[42svh] max-w-6xl flex-col justify-end gap-4 px-6 pt-32 pb-12 md:min-h-[46svh]">
        <h1 className="text-4xl font-medium tracking-tight sm:text-5xl md:text-6xl">{title}</h1>
        {intro && <p className="max-w-2xl text-lg leading-relaxed text-foreground/90 text-pretty">{intro}</p>}
        {children}
      </div>
    </div>
  )
}

/** Solid page body: everything below the header sits on the plain background. */
export function PageBody({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('bg-background', className)}>
      <div className="mx-auto flex max-w-6xl flex-col gap-16 px-6 pt-4 pb-24 md:gap-20">{children}</div>
    </div>
  )
}

/** Heading for a block inside a page, with an optional "see all" link on the right. */
export function BlockTitle({ children, link }: { children: ReactNode; link?: { href: string; label: string } }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 border-b pb-4">
      <h2 className="text-2xl font-medium tracking-tight md:text-3xl">{children}</h2>
      {link && (
        <a href={link.href} className="group inline-flex items-center gap-1.5 text-sm text-accent hover:underline hover:underline-offset-4">
          {link.label}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </a>
      )}
    </div>
  )
}

/** Pill buttons. */
export const pillPrimary =
  'group inline-flex h-11 items-center gap-3 rounded-full bg-primary pr-1.5 pl-5 text-sm font-medium text-primary-foreground outline-none transition-[background-color,transform] duration-200 hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/60 active:translate-y-px'

export const pillChip =
  'inline-flex size-8 items-center justify-center rounded-full bg-primary-foreground text-primary transition-transform duration-200 group-hover:translate-x-0.5'

export const pillOutline =
  'inline-flex h-11 items-center gap-2 rounded-full border border-border bg-background/60 px-5 text-sm font-medium text-foreground outline-none transition-colors duration-200 hover:border-foreground/40 hover:bg-foreground/5 focus-visible:ring-3 focus-visible:ring-ring/60 active:translate-y-px'

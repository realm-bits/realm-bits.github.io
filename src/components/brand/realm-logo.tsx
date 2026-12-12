/**
 * The REALM logo (public/images/logos/logo3-reference.webp), redrawn as SVG:
 * an open rounded square with an orange dot, and the REALM wordmark whose R stem is orange.
 * White parts use currentColor so the logo follows the text colour it sits in.
 */

export const LOGO_ORANGE = '#E8862C'

export function RealmMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true" focusable="false">
      <path
        d="M68 92.5H18Q7.5 92.5 7.5 82V18Q7.5 7.5 18 7.5H82Q92.5 7.5 92.5 18V68"
        fill="none"
        stroke="currentColor"
        strokeWidth="9"
      />
      <circle cx="88" cy="88" r="9" fill={LOGO_ORANGE} />
    </svg>
  )
}

export function RealmWordmark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 344 100" className={className} role="img" aria-label="REALM">
      <g fill="none" stroke="currentColor" strokeWidth="13" strokeLinejoin="miter">
        {/* R: top bar, bowl and leg (the stem below is orange) */}
        <path d="M6.5 30V17Q6.5 6.5 17 6.5H36A21.5 21.5 0 0 1 36 49.5H22" />
        <path d="M33 49.5L58 100" />
        {/* E */}
        <path d="M128 6.5H86.5V93.5H128M86.5 50H122" />
        {/* L */}
        <path d="M222.5 0V93.5H262" />
      </g>
      <g fill="currentColor">
        {/* A, drawn without a crossbar */}
        <path d="M142 100L167 0H179L204 100H190.5L173 28L155.5 100Z" />
        {/* M */}
        <path d="M276 100V0H289L310 55L331 0H344V100H331V36L314 80H306L289 36V100Z" />
      </g>
      <path d="M6.5 38V100" stroke={LOGO_ORANGE} strokeWidth="13" />
    </svg>
  )
}

/** Mark + wordmark + "BITS Pilani", as in the supplied logo. */
export function RealmLogo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className ?? ''}`}>
      <RealmMark className={compact ? 'size-9' : 'size-11'} />
      <span className="flex flex-col gap-1.5">
        <RealmWordmark className={compact ? 'h-[1.15rem] w-auto' : 'h-5 w-auto'} />
        <span className="text-xs leading-none tracking-wide text-muted-foreground">BITS Pilani</span>
      </span>
    </span>
  )
}

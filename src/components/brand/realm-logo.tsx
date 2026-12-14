/**
 * The REALM logo (public/images/logos/logo3-reference.webp), redrawn as one SVG. The shapes
 * use the reference image's own pixel coordinates (it is 2000 × 2000), so the mark, the
 * wordmark and "BITS Pilani" keep the same sizes and spacing as the image.
 * White parts use currentColor so the logo follows the text colour it sits in.
 */

export const LOGO_ORANGE = '#E8862C'

/** The logo occupies x 333–1666, y 850–1150 of the reference image. */
const VIEW_BOX = '333 850 1333 300'

type RealmLogoProps = {
  className?: string
  compact?: boolean
  /** Accessible name; pass null when the surrounding link already names it. */
  label?: string | null
}

export function RealmLogo({ className, compact = false, label = 'REALM, BITS Pilani' }: RealmLogoProps) {
  return (
    <svg
      viewBox={VIEW_BOX}
      className={`${compact ? 'h-9' : 'h-11'} w-auto shrink-0 ${className ?? ''}`}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      focusable="false"
    >
      {/* Mark: an open rounded square with an orange dot in the gap */}
      <path
        d="M533 1136.75H365.25A19 19 0 0 1 346.25 1117.75V882.25A19 19 0 0 1 365.25 863.25H599.75A19 19 0 0 1 618.75 882.25V1051"
        fill="none"
        stroke="currentColor"
        strokeWidth="26.5"
      />
      <circle cx="600" cy="1118" r="31" fill={LOGO_ORANGE} />

      {/* R: orange stem, with a white top bar and bowl that runs into the leg */}
      <rect x="753" y="909" width="31" height="131" fill={LOGO_ORANGE} />
      <g fill="currentColor">
        <path d="M753 850H835A55 55 0 0 1 890 905V913A50 50 0 0 1 840 963H820L813 948V944H838A22 22 0 0 0 860 922V897A22 22 0 0 0 838 875H753Z" />
        <path d="M811 945H846L900.3 1040H865.3Z" />
        {/* E: the top bar stands apart, like the top of the R */}
        <path d="M940 850H1063V875.5H940Z" />
        <path d="M940 933H1051V958H967V1013H1063V1040H940Z" />
        {/* A, drawn without a crossbar */}
        <path d="M1097 1040L1164 850H1201L1268 1040H1237L1182.5 886L1128 1040Z" />
        {/* L */}
        <path d="M1309 850H1339V1013.5H1426V1040H1309Z" />
        {/* M */}
        <path d="M1470 1040V850H1508L1567.5 997.5L1627 850H1665V1040H1638V895L1580.5 1040H1554.5L1497 895V1040Z" />
      </g>

      <text
        x="747"
        y="1149"
        fontSize="84.5"
        textLength="495"
        lengthAdjust="spacing"
        className="fill-muted-foreground font-sans"
      >
        BITS Pilani
      </text>
    </svg>
  )
}

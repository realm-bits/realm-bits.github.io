/**
 * Inline, animated versions of the REALM logo symbols (public/images/logos/logo{1,2}.svg),
 * without the white background or wordmark. Inlined rather than loaded through <img> so the
 * viewBox fits the symbol exactly and the animations run as part of the page.
 * Class names, keyframes and ids are prefixed so the two marks never clash.
 */

type MarkProps = { className?: string; title?: string }

export function Logo1Mark({ className, title = 'REALM logo' }: MarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="240 85 521 521"
      className={className}
      role="img"
      aria-label={title}
    >
      <defs>
        <linearGradient id="realm-l1-navyToCyan" x1="25%" y1="15%" x2="80%" y2="85%">
          <stop offset="0%" stopColor="#0B1D3A" />
          <stop offset="48%" stopColor="#0B3B66" />
          <stop offset="78%" stopColor="#0095D9" />
          <stop offset="100%" stopColor="#00C8FF" />
        </linearGradient>
        <linearGradient id="realm-l1-silverToCyan" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#9AA8B8" />
          <stop offset="45%" stopColor="#00AEEB" />
          <stop offset="100%" stopColor="#00D2FF" />
        </linearGradient>
        <filter id="realm-l1-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="4.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <style>{`
          .realm-l1-signal-main { stroke-dasharray: 14 86; animation: realm-l1-forward 3.4s linear infinite; }
          .realm-l1-signal-secondary { stroke-dasharray: 12 88; animation: realm-l1-reverse 3.8s linear infinite; }
          @keyframes realm-l1-forward { from { stroke-dashoffset: 100; } to { stroke-dashoffset: 0; } }
          @keyframes realm-l1-reverse { from { stroke-dashoffset: 0; } to { stroke-dashoffset: 100; } }
          .realm-l1-spoke-a { animation: realm-l1-shimmer 3.2s ease-in-out infinite; }
          .realm-l1-spoke-b { animation: realm-l1-shimmer 3.2s ease-in-out infinite 1.6s; }
          @keyframes realm-l1-shimmer { 0%, 100% { opacity: 0.45; } 50% { opacity: 1; } }
          .realm-l1-node { transform-box: fill-box; transform-origin: center; animation: realm-l1-pulse 2.8s ease-in-out infinite; }
          .realm-l1-d1 { animation-delay: 0s; } .realm-l1-d2 { animation-delay: 0.35s; }
          .realm-l1-d3 { animation-delay: 0.7s; } .realm-l1-d4 { animation-delay: 1.05s; }
          .realm-l1-d5 { animation-delay: 1.4s; } .realm-l1-d6 { animation-delay: 1.75s; }
          .realm-l1-d7 { animation-delay: 2.1s; }
          @keyframes realm-l1-pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.18); } }
        `}</style>
      </defs>

      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <g strokeWidth="9">
          <line className="realm-l1-spoke-a" x1="625" y1="242" x2="625" y2="138" stroke="#9AA8B8" />
          <line className="realm-l1-spoke-b" x1="625" y1="242" x2="710" y2="184" stroke="#00C4F0" />
          <line className="realm-l1-spoke-a" x1="625" y1="242" x2="725" y2="274" stroke="#9AA8B8" />
          <line className="realm-l1-spoke-b" x1="625" y1="242" x2="656" y2="345" stroke="#00C4F0" />
          <line className="realm-l1-spoke-a" x1="625" y1="242" x2="550" y2="296" stroke="#9AA8B8" />
          <line className="realm-l1-spoke-b" x1="625" y1="452" x2="656" y2="345" stroke="#9AA8B8" />
          <line className="realm-l1-spoke-a" x1="625" y1="452" x2="725" y2="420" stroke="#9AA8B8" />
          <line className="realm-l1-spoke-b" x1="625" y1="452" x2="710" y2="508" stroke="#00C4F0" />
          <line className="realm-l1-spoke-a" x1="625" y1="452" x2="625" y2="552" stroke="#9AA8B8" />
          <line className="realm-l1-spoke-b" x1="625" y1="452" x2="550" y2="400" stroke="#9AA8B8" />
        </g>

        <path d="M 656,345 C 585,325 535,285 512,235" stroke="#9AA8B8" strokeWidth="26" />
        <path d="M 525,425 C 500,455 485,490 478,522" stroke="#9AA8B8" strokeWidth="24" />

        <g stroke="#0B1D3A" strokeWidth="26" strokeLinejoin="miter" strokeMiterlimit="6">
          <path d="M 265,260 L 265,148 L 395,148 C 480,148 532,202 532,272 C 532,332 486,382 415,392" />
          <path d="M 318,210 L 392,210 C 438,210 468,236 468,272 C 468,308 438,334 392,334 L 352,334" />
          <path d="M 365,334 C 302,334 265,372 265,432 L 265,548 L 328,548 L 328,430 C 328,402 344,392 372,392 L 402,392" />
          <path d="M 362,392 L 484,548 L 534,548" />
        </g>

        <path
          d="M 488,265 C 512,185 562,138 625,138 C 692,138 730,185 730,245 C 730,296 695,330 656,345 C 605,368 552,395 520,432"
          stroke="url(#realm-l1-silverToCyan)"
          strokeWidth="26"
        />
        <path
          d="M 268,152 L 502,462 C 542,518 580,552 625,552 C 692,552 730,505 730,448 C 730,398 695,362 656,345"
          stroke="#FFFFFF"
          strokeWidth="42"
        />
        <path
          d="M 268,152 L 502,462 C 542,518 580,552 625,552 C 692,552 730,505 730,448 C 730,398 695,362 656,345"
          stroke="url(#realm-l1-navyToCyan)"
          strokeWidth="26"
        />
        <path d="M 656,345 C 695,330 730,296 730,245 C 730,185 692,138 625,138" stroke="#00C8FF" strokeWidth="26" />

        <path
          className="realm-l1-signal-main"
          pathLength={100}
          filter="url(#realm-l1-glow)"
          d="M 268,152 L 502,462 C 542,518 580,552 625,552 C 692,552 730,505 730,448 C 730,398 695,362 656,345 C 695,330 730,296 730,245 C 730,185 692,138 625,138"
          stroke="#BDF4FF"
          strokeWidth="8"
        />
        <path
          className="realm-l1-signal-secondary"
          pathLength={100}
          filter="url(#realm-l1-glow)"
          d="M 488,265 C 512,185 562,138 625,138 C 692,138 730,185 730,245 C 730,296 695,330 656,345 C 605,368 552,395 520,432"
          stroke="#FFFFFF"
          strokeWidth="6.5"
        />

        <g fill="#FFFFFF" stroke="#9AA8B8" strokeWidth="9">
          <circle className="realm-l1-node realm-l1-d1" cx="625" cy="138" r="19" />
          <circle className="realm-l1-node realm-l1-d3" cx="725" cy="274" r="19" />
          <circle className="realm-l1-node realm-l1-d5" cx="725" cy="420" r="19" />
          <circle className="realm-l1-node realm-l1-d7" cx="625" cy="552" r="19" />
        </g>
        <g fill="#FFFFFF" stroke="#00C4F0" strokeWidth="9">
          <circle className="realm-l1-node realm-l1-d2" cx="710" cy="184" r="17" />
          <circle className="realm-l1-node realm-l1-d4" cx="625" cy="242" r="18" />
          <circle className="realm-l1-node realm-l1-d1" cx="656" cy="345" r="17" />
          <circle className="realm-l1-node realm-l1-d6" cx="625" cy="452" r="18" />
          <circle className="realm-l1-node realm-l1-d4" cx="710" cy="508" r="17" />
        </g>
      </g>
    </svg>
  )
}

export function Logo2Mark({ className, title = 'REALM logo' }: MarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="255 98 490 314"
      className={className}
      role="img"
      aria-label={title}
    >
      <defs>
        <filter id="realm-l2-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <style>{`
          .realm-l2-pulse-cyan { stroke-dasharray: 16 84; animation: realm-l2-forward 3.2s linear infinite; }
          .realm-l2-pulse-navy { stroke-dasharray: 16 84; animation: realm-l2-reverse 3.2s linear infinite; }
          @keyframes realm-l2-forward { from { stroke-dashoffset: 100; } to { stroke-dashoffset: 0; } }
          @keyframes realm-l2-reverse { from { stroke-dashoffset: 0; } to { stroke-dashoffset: 100; } }
          .realm-l2-edge { animation: realm-l2-shimmer 3.6s ease-in-out infinite; }
          .realm-l2-edge-alt { animation: realm-l2-shimmer 3.6s ease-in-out infinite 1.8s; }
          @keyframes realm-l2-shimmer { 0%, 100% { opacity: 0.45; } 50% { opacity: 1; } }
          .realm-l2-node { transform-box: fill-box; transform-origin: center; animation: realm-l2-pulse 2.8s ease-in-out infinite; }
          .realm-l2-d1 { animation-delay: 0s; } .realm-l2-d2 { animation-delay: 0.4s; }
          .realm-l2-d3 { animation-delay: 0.8s; } .realm-l2-d4 { animation-delay: 1.2s; }
          .realm-l2-d5 { animation-delay: 1.6s; } .realm-l2-d6 { animation-delay: 2s; }
          @keyframes realm-l2-pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.22); } }
        `}</style>
      </defs>

      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <g stroke="#94A3B8" strokeWidth="5">
          <line className="realm-l2-edge" x1="595" y1="130" x2="618" y2="195" />
          <line className="realm-l2-edge-alt" x1="680" y1="172" x2="618" y2="195" />
          <line className="realm-l2-edge" x1="715" y1="255" x2="618" y2="195" />
          <line className="realm-l2-edge-alt" x1="680" y1="338" x2="618" y2="195" />
          <line className="realm-l2-edge" x1="618" y1="195" x2="618" y2="315" />
          <line className="realm-l2-edge-alt" x1="595" y1="380" x2="618" y2="315" />
          <line className="realm-l2-edge" x1="680" y1="338" x2="618" y2="315" />
          <line className="realm-l2-edge-alt" x1="715" y1="255" x2="618" y2="315" />
          <line className="realm-l2-edge" x1="680" y1="172" x2="618" y2="315" />
          <line className="realm-l2-edge-alt" x1="535" y1="212" x2="618" y2="195" />
          <line className="realm-l2-edge" x1="535" y1="298" x2="618" y2="315" />
        </g>
        <g stroke="#0B1D3A" strokeWidth="5">
          <line className="realm-l2-edge-alt" x1="405" y1="130" x2="382" y2="195" />
          <line className="realm-l2-edge" x1="320" y1="172" x2="382" y2="195" />
          <line className="realm-l2-edge-alt" x1="285" y1="255" x2="382" y2="195" />
          <line className="realm-l2-edge" x1="320" y1="338" x2="382" y2="195" />
          <line className="realm-l2-edge-alt" x1="382" y1="195" x2="382" y2="315" />
          <line className="realm-l2-edge" x1="405" y1="380" x2="382" y2="315" />
          <line className="realm-l2-edge-alt" x1="320" y1="338" x2="382" y2="315" />
          <line className="realm-l2-edge" x1="285" y1="255" x2="382" y2="315" />
          <line className="realm-l2-edge-alt" x1="320" y1="172" x2="382" y2="315" />
          <line className="realm-l2-edge" x1="465" y1="212" x2="382" y2="195" />
          <line className="realm-l2-edge-alt" x1="465" y1="298" x2="382" y2="315" />
        </g>

        <path d="M 405,130 L 320,172 L 285,255 L 320,338 L 405,380 L 452,360 L 585,255" stroke="#0B1D3A" strokeWidth="7.5" />
        <path d="M 595,380 L 680,338 L 715,255 L 680,172 L 595,130 L 548,150 L 415,255" stroke="#00C4F0" strokeWidth="7.5" />
        <path d="M 595,380 L 548,360 L 415,255" stroke="#FFFFFF" strokeWidth="18" />
        <path d="M 595,380 L 548,360 L 415,255" stroke="#00C4F0" strokeWidth="7.5" />
        <path d="M 405,130 L 452,150 L 585,255" stroke="#FFFFFF" strokeWidth="18" />
        <path d="M 405,130 L 452,150 L 585,255" stroke="#0B1D3A" strokeWidth="7.5" />

        <path
          className="realm-l2-pulse-navy"
          pathLength={100}
          filter="url(#realm-l2-glow)"
          d="M 405,130 L 320,172 L 285,255 L 320,338 L 405,380 L 452,360 L 585,255 L 452,150 Z"
          stroke="#00E1FF"
          strokeWidth="5.5"
        />
        <path
          className="realm-l2-pulse-cyan"
          pathLength={100}
          d="M 595,130 L 680,172 L 715,255 L 680,338 L 595,380 L 548,360 L 415,255 L 548,150 Z"
          stroke="#0B1D3A"
          strokeWidth="5.5"
        />

        <g fill="#0B1D3A" stroke="none">
          <circle className="realm-l2-node realm-l2-d1" cx="405" cy="130" r="14" />
          <circle className="realm-l2-node realm-l2-d2" cx="320" cy="172" r="14" />
          <circle className="realm-l2-node realm-l2-d3" cx="285" cy="255" r="14" />
          <circle className="realm-l2-node realm-l2-d4" cx="320" cy="338" r="14" />
          <circle className="realm-l2-node realm-l2-d5" cx="405" cy="380" r="14" />
          <circle className="realm-l2-node realm-l2-d6" cx="382" cy="315" r="12" />
          <circle className="realm-l2-node realm-l2-d2" cx="585" cy="255" r="14" />
        </g>
        <g fill="#00C4F0" stroke="none">
          <circle className="realm-l2-node realm-l2-d4" cx="595" cy="130" r="14" />
          <circle className="realm-l2-node realm-l2-d5" cx="680" cy="172" r="14" />
          <circle className="realm-l2-node realm-l2-d6" cx="715" cy="255" r="14" />
          <circle className="realm-l2-node realm-l2-d1" cx="680" cy="338" r="14" />
          <circle className="realm-l2-node realm-l2-d2" cx="595" cy="380" r="14" />
          <circle className="realm-l2-node realm-l2-d5" cx="415" cy="255" r="14" />
        </g>
        <g fill="#94A3B8" stroke="none">
          <circle className="realm-l2-node realm-l2-d3" cx="382" cy="195" r="11" />
          <circle className="realm-l2-node realm-l2-d1" cx="618" cy="195" r="12" />
          <circle className="realm-l2-node realm-l2-d4" cx="618" cy="315" r="12" />
        </g>
      </g>
    </svg>
  )
}

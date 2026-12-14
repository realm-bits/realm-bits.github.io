import {
  people,
  type Person,
  type PersonGroup,
  type Publication,
  type ResearchPillarTag,
} from '@/data/realmData'

/** Resolve a path inside /public against Vite's base URL (works at a domain root or a sub-path). */
export function assetUrl(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`
}

export const GROUP_ORDER: readonly PersonGroup[] = [
  'PI',
  'PhD',
  'ResearchAssistants',
  'Masters',
  'Undergraduates',
  'Alumni',
]

export const GROUP_LABELS: Record<PersonGroup, string> = {
  PI: 'Principal Investigator',
  PhD: 'PhD Scholars',
  ResearchAssistants: 'Research Assistants',
  Masters: "Master's Students",
  Undergraduates: 'Undergraduate Researchers',
  Alumni: 'Alumni',
}

export const allPeople: readonly Person[] = GROUP_ORDER.flatMap((g) => people[g])

export const principalInvestigator: Person | undefined = people.PI[0]

/** Strip honorifics so "Prof. Pratik Narang" matches the author string "Pratik Narang". */
export function plainName(name: string): string {
  return name.replace(/^(Prof\.|Dr\.)\s+/i, '').trim()
}

export function initials(name: string): string {
  const parts = plainName(name).split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  const first = parts[0][0] ?? ''
  const last = parts.length > 1 ? (parts[parts.length - 1][0] ?? '') : ''
  return (first + last).toUpperCase()
}

function nameKey(name: string): string {
  const parts = plainName(name).toLowerCase().split(/\s+/).filter(Boolean)
  return parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1]}` : (parts[0] ?? '')
}

const memberKeys = new Set(allPeople.map((p) => nameKey(p.name)))

/** True when an author string refers to a current REALM member (first + last name match). */
export function isMember(author: string): boolean {
  return memberKeys.has(nameKey(author))
}

const VENUE_ALIASES: ReadonlyArray<[RegExp, string]> = [
  [/Pending Confirmation/i, 'Forthcoming'],
  [/EMNLP|Empirical Methods in Natural Language Processing/i, 'EMNLP'],
  [/IJCNLP-AACL/i, 'IJCNLP-AACL'],
  [/^arXiv/i, 'arXiv'],
]

/** Short, filterable venue label, e.g. "IEEE TVT", "AAAI", "EMNLP". */
export function venueShort(p: Publication): string {
  for (const [pattern, label] of VENUE_ALIASES) {
    if (pattern.test(p.venue)) return label
  }
  const paren = p.venue.match(/\(([^)]+)\)/)
  const raw = paren ? paren[1] : p.venue
  return raw.replace(/\s+\d{4}$/, '').trim()
}

export const FORTHCOMING = 'Forthcoming'

export function yearLabel(p: Publication): string {
  return p.year === null ? FORTHCOMING : String(p.year)
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** Format partial ISO dates: "2026-08-26" → "Aug 26, 2026", "2026-10" → "Oct 2026", "2026" → "2026". */
export function formatPartialDate(date: string): string {
  const [y, m, d] = date.split('-')
  const month = m ? MONTHS[Number(m) - 1] : undefined
  if (month && d) return `${month} ${Number(d)}, ${y}`
  if (month) return `${month} ${y}`
  return y
}

export const PILLAR_ORDER: readonly ResearchPillarTag[] = [
  'Natural language processing',
  'Computer vision and multimodal learning',
  'Security and digital forensics',
  'Reinforcement learning and trustworthy AI',
]

export type PillarSet = ReadonlySet<ResearchPillarTag>
export const ALL_PILLARS: PillarSet = new Set(PILLAR_ORDER)

/** Campus reference point shown in the terrain HUD (BITS Pilani, Pilani campus). */
export const CAMPUS_COORDS = { lat: '28.3639° N', lon: '75.5870° E' } as const

/** A paper or project belongs to an area through its main area or its second area. */
export function inArea(item: { pillarTag?: ResearchPillarTag; secondaryPillarTag?: ResearchPillarTag }, tag: ResearchPillarTag): boolean {
  return item.pillarTag === tag || item.secondaryPillarTag === tag
}

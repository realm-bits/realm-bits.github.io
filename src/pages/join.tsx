import { useId, useState, type FormEvent, type ReactNode } from 'react'
import { ArrowRight, ArrowUpRight, Mail, MapPin } from 'lucide-react'
import { PageBody, PageHeader, pillChip } from '@/components/ui/section-heading'
import { labMetadata } from '@/data/realmData'
import { cn } from '@/lib/utils'

const paths = [
  {
    role: 'PhD applicant',
    detail: 'Send your CV and a short note on which of our research areas you would like to work in.',
  },
  {
    role: 'BITS Pilani student',
    detail: 'For thesis, project or research assistant work, send your CV and tell us what you are looking for.',
  },
  {
    role: 'Industry or academic partner',
    detail: 'We take on sponsored projects and joint research. Write with a short description of the problem.',
  },
]

type Fields = { name: string; email: string; affiliation: string; path: string; message: string }
type Errors = Partial<Record<'name' | 'email' | 'path', string>>

const EMPTY: Fields = { name: '', email: '', affiliation: '', path: '', message: '' }

function validate(f: Fields): Errors {
  const e: Errors = {}
  if (!f.name.trim()) e.name = 'Please enter your name.'
  if (!f.email.trim()) e.email = 'Please enter your email address.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = 'Please enter a valid email address.'
  if (!f.path) e.path = 'Please choose one.'
  return e
}

const fieldClass =
  'w-full rounded-lg border border-input bg-background px-3 py-2.5 text-base text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-accent aria-invalid:border-destructive'

function Field({
  id,
  label,
  error,
  optional,
  children,
}: {
  id: string
  label: string
  error?: string
  optional?: boolean
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm text-foreground/90">
        {label}
        {optional && <span className="text-muted-foreground"> (optional)</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

/** There is no backend: on submit it opens the visitor's email app with the message filled in. */
function ContactForm() {
  const uid = useId()
  const [fields, setFields] = useState<Fields>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [touched, setTouched] = useState<Partial<Record<keyof Fields, boolean>>>({})
  const [sent, setSent] = useState(false)
  const ids = {
    name: `${uid}-name`,
    email: `${uid}-email`,
    affiliation: `${uid}-affiliation`,
    path: `${uid}-path`,
    message: `${uid}-message`,
  }

  const set = (key: keyof Fields) => (value: string) => {
    const next = { ...fields, [key]: value }
    setFields(next)
    if (touched[key]) setErrors(validate(next))
  }
  const blur = (key: keyof Fields) => () => {
    setTouched((t) => ({ ...t, [key]: true }))
    setErrors(validate(fields))
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const found = validate(fields)
    setErrors(found)
    setTouched({ name: true, email: true, path: true })
    const first = (['name', 'email', 'path'] as const).find((k) => found[k])
    if (first) {
      document.getElementById(ids[first])?.focus()
      return
    }
    const subject = `[${labMetadata.acronym}] ${fields.path}: ${fields.name.trim()}`
    const lines = [`Name: ${fields.name.trim()}`, `Email: ${fields.email.trim()}`]
    if (fields.affiliation.trim()) lines.push(`Affiliation: ${fields.affiliation.trim()}`)
    lines.push(`I am a: ${fields.path}`)
    if (fields.message.trim()) lines.push('', fields.message.trim())
    const body = lines.join('\n')
    window.location.href = `mailto:${labMetadata.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    setSent(true)
  }

  const errorProps = (key: 'name' | 'email' | 'path') =>
    touched[key] && errors[key]
      ? { 'aria-invalid': true as const, 'aria-describedby': `${ids[key]}-error` }
      : { 'aria-invalid': false as const }

  if (sent) {
    return (
      <div role="status" className="flex flex-col gap-3 py-4">
        <p className="text-xl font-medium">Your email app should now be open with the message.</p>
        <p className="leading-relaxed text-muted-foreground">
          If it didn't open, write to{' '}
          <a href={`mailto:${labMetadata.contactEmail}`} className="break-all text-foreground underline underline-offset-4">
            {labMetadata.contactEmail}
          </a>
          .
        </p>
        <button
          type="button"
          onClick={() => {
            setFields(EMPTY)
            setErrors({})
            setTouched({})
            setSent(false)
          }}
          className="self-start text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
        >
          Start again
        </button>
      </div>
    )
  }

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field id={ids.name} label="Name" error={touched.name ? errors.name : undefined}>
          <input
            id={ids.name}
            name="name"
            autoComplete="name"
            className={fieldClass}
            value={fields.name}
            onChange={(e) => set('name')(e.target.value)}
            onBlur={blur('name')}
            {...errorProps('name')}
          />
        </Field>
        <Field id={ids.email} label="Email" error={touched.email ? errors.email : undefined}>
          <input
            id={ids.email}
            name="email"
            type="email"
            autoComplete="email"
            className={fieldClass}
            value={fields.email}
            onChange={(e) => set('email')(e.target.value)}
            onBlur={blur('email')}
            {...errorProps('email')}
          />
        </Field>
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field id={ids.path} label="I am a" error={touched.path ? errors.path : undefined}>
          <select
            id={ids.path}
            name="path"
            className={cn(fieldClass, 'cursor-pointer [&>option]:bg-popover', !fields.path && 'text-muted-foreground')}
            value={fields.path}
            onChange={(e) => set('path')(e.target.value)}
            onBlur={blur('path')}
            {...errorProps('path')}
          >
            <option value="">Choose one</option>
            {paths.map((p) => (
              <option key={p.role} value={p.role}>
                {p.role}
              </option>
            ))}
          </select>
        </Field>
        <Field id={ids.affiliation} label="Organisation" optional>
          <input
            id={ids.affiliation}
            name="affiliation"
            autoComplete="organization"
            className={fieldClass}
            value={fields.affiliation}
            onChange={(e) => set('affiliation')(e.target.value)}
          />
        </Field>
      </div>
      <Field id={ids.message} label="Message" optional>
        <textarea
          id={ids.message}
          name="message"
          rows={4}
          className={cn(fieldClass, 'resize-y')}
          value={fields.message}
          onChange={(e) => set('message')(e.target.value)}
        />
      </Field>
      <button
        type="submit"
        className="group inline-flex h-12 items-center justify-between gap-3 self-start rounded-full bg-accent pr-1.5 pl-6 text-sm font-semibold text-accent-foreground outline-none transition-[background-color,transform] duration-200 hover:bg-accent/90 focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-y-px"
      >
        Open in my email app
        <span className={cn(pillChip, 'bg-accent-foreground text-accent')}>
          <ArrowRight className="size-4" aria-hidden="true" />
        </span>
      </button>
      <p className="text-sm text-muted-foreground">This page does not send anything itself. You can edit the email before sending.</p>
    </form>
  )
}

export function JoinPage() {
  const mailto = `mailto:${labMetadata.contactEmail}`

  return (
    <>
      <PageHeader
        title="Join us"
        intro="We are glad to hear from prospective PhD students, BITS Pilani students and research partners."
      />
      <PageBody>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col gap-8">
            <ul className="flex flex-col">
              {paths.map((p, i) => (
                <li key={p.role} className={cn('flex flex-col gap-1 py-5', i > 0 && 'border-t')}>
                  <h2 className="text-lg font-medium">{p.role}</h2>
                  <p className="leading-relaxed text-muted-foreground">{p.detail}</p>
                </li>
              ))}
            </ul>

            <dl className="flex flex-col gap-4 border-t pt-6">
              <div className="flex items-start gap-3">
                <dt className="sr-only">Email</dt>
                <Mail className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                <dd>
                  <a href={mailto} className="break-all hover:underline hover:underline-offset-4">
                    {labMetadata.contactEmail}
                  </a>
                </dd>
              </div>
              <div className="flex items-start gap-3">
                <dt className="sr-only">Address</dt>
                <MapPin className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                <dd className="flex flex-col text-muted-foreground">
                  <span className="text-foreground">{labMetadata.department}</span>
                  <span>{labMetadata.institution}</span>
                  <span>{labMetadata.location}</span>
                  <a
                    href={labMetadata.institutionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group mt-1 inline-flex items-center gap-1 self-start text-accent hover:underline hover:underline-offset-4"
                  >
                    bits-pilani.ac.in
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                </dd>
              </div>
            </dl>
          </div>

          <section id="contact" aria-labelledby="contact-title" className="flex flex-col gap-6 self-start rounded-2xl border bg-card p-6 md:p-8">
            <h2 id="contact-title" className="text-2xl font-medium">
              Contact
            </h2>
            <ContactForm />
          </section>
        </div>
      </PageBody>
    </>
  )
}

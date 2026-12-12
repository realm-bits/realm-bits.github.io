import { RealmLogo } from '@/components/brand/realm-logo'
import { labMetadata } from '@/data/realmData'

export function SiteFooter() {
  return (
    <footer className="relative z-10 border-t bg-background text-muted-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-12 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col gap-4">
          <span className="text-foreground">
            <RealmLogo />
          </span>
          <p className="max-w-xs text-sm leading-relaxed">
            {labMetadata.department}, {labMetadata.institution}, {labMetadata.location.replace(/, India$/, '')}
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-10 gap-y-2 text-sm sm:grid-cols-3">
            {[...labMetadata.navigation.main, ...labMetadata.navigation.more].map((item) => (
              <li key={item.href}>
                <a href={item.href} className="inline-flex min-h-8 items-center transition-colors hover:text-foreground">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-5 text-sm sm:flex-row sm:justify-between">
          <p>© {labMetadata.fullName}</p>
          {labMetadata.draftNotice && <p>{labMetadata.draftNotice}</p>}
        </div>
      </div>
    </footer>
  )
}

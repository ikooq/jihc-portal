import { Link } from 'react-router-dom'
import { Logo } from '@/components/shared/Logo'
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher'
import { useI18n } from '@/locales'

export function Footer() {
  const { t } = useI18n()
  const links = [
    { href: '#top', label: t.nav.home },
    { href: '#features', label: t.nav.features },
    { href: '#students', label: t.nav.forStudents },
    { href: '#teachers', label: t.nav.forTeachers },
  ]
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-[1240px] px-5 py-14 md:px-8">
        <div className="flex flex-col justify-between gap-10 md:flex-row">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-4 text-[14px] leading-relaxed text-muted">{t.landing.footerText}</p>
          </div>
          <div className="flex flex-wrap gap-12">
            <nav aria-label="Footer">
              <p className="mb-4 text-[12px] font-semibold tracking-[0.08em] text-faint uppercase">JIHC Portal</p>
              <ul className="space-y-2.5">
                {links.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="text-[14px] text-muted transition-colors hover:text-ink">
                      {l.label}
                    </a>
                  </li>
                ))}
                <li>
                  <Link to="/login" className="text-[14px] text-muted transition-colors hover:text-ink">
                    {t.common.login}
                  </Link>
                </li>
              </ul>
            </nav>
            <div>
              <p className="mb-4 text-[12px] font-semibold tracking-[0.08em] text-faint uppercase">{t.landing.language}</p>
              <LanguageSwitcher />
            </div>
          </div>
        </div>
        <div className="mt-12 flex flex-col justify-between gap-3 border-t border-line-soft pt-6 text-[13px] text-muted sm:flex-row">
          <p>© {new Date().getFullYear()} Jambyl Innovation High College · JIHC Portal</p>
          <p>{t.landing.footerProject}</p>
        </div>
      </div>
    </footer>
  )
}

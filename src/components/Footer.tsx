import { Mail } from 'lucide-react'
import type { FC } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import { useSite } from '../context/SiteDataContext'
import { navItems } from '../data/content'
import { resolveSiteName } from '../utils/siteSettings'
import BrandLogo from './BrandLogo'

const Footer: FC = () => {
  const { t } = useLanguage()
  const { settings, contacts } = useSite()
  const year = new Date().getFullYear()
  const siteName = resolveSiteName(settings)
  const email =
    contacts.find((c) => c.type.toLowerCase() === 'email')?.value?.trim() ||
    settings.email?.trim() ||
    ''

  return (
    <footer className="border-t border-white/10 bg-green-gradient">
      <div className="container-site section-pad !py-10 sm:!py-12">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0">
            <BrandLogo onDark />
            {email ? (
              <a
                href={`mailto:${email}`}
                className="mt-4 inline-flex items-center gap-2 text-sm text-white/80 transition hover:text-sky"
                dir="ltr"
              >
                <Mail size={15} className="text-sky" aria-hidden="true" />
                {email}
              </a>
            ) : null}
          </div>

          <ul className="flex flex-wrap gap-x-4 gap-y-2">
            {navItems.map((item) => (
              <li key={item.id}>
                <Link
                  to={item.path}
                  className="inline-flex min-h-10 items-center text-sm text-white/80 transition hover:text-sky"
                >
                  {t.nav[item.labelKey]}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-xs text-white/60">
          <p dir="ltr">
            © {year} {siteName} {t.footer.rights}
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer

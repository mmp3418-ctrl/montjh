import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Camera,
  Info,
  Sparkles,
  Trees,
  UtensilsCrossed,
} from 'lucide-react'
import type { FC, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Hero from '../components/Hero'
import { useLanguage } from '../context/LanguageContext'
import { useSite } from '../context/SiteDataContext'
import type { NavLabelKey } from '../types'

interface HighlightCard {
  path: string
  labelKey: Exclude<NavLabelKey, 'home' | 'contact'>
  icon: ReactNode
  count?: number
}

const HomePage: FC = () => {
  const { language, t } = useLanguage()
  const { accommodations, facilities, services, dining, gallery } = useSite()
  const Arrow = language === 'ar' ? ArrowLeft : ArrowRight

  const highlights: HighlightCard[] = [
    { path: '/about', labelKey: 'about', icon: <Info size={20} /> },
    {
      path: '/accommodation',
      labelKey: 'accommodation',
      icon: <Building2 size={20} />,
      count: accommodations.length,
    },
    {
      path: '/facilities',
      labelKey: 'facilities',
      icon: <Trees size={20} />,
      count: facilities.length,
    },
    {
      path: '/services',
      labelKey: 'services',
      icon: <Sparkles size={20} />,
      count: services.length,
    },
    {
      path: '/dining',
      labelKey: 'dining',
      icon: <UtensilsCrossed size={20} />,
      count: dining.length,
    },
    {
      path: '/gallery',
      labelKey: 'gallery',
      icon: <Camera size={20} />,
      count: gallery.length,
    },
  ]

  return (
    <>
      <Hero />

      <section className="section-pad relative overflow-hidden">
        <div className="pointer-events-none absolute start-1/2 top-10 h-72 w-72 -translate-x-1/2 rounded-full bg-sky/12 blur-3xl" />
        <div className="container-site relative">
          <div className="mx-auto max-w-3xl text-center">
            <p className="mb-3 text-sm font-semibold tracking-wide text-sky">
              {t.home.highlightsEyebrow}
            </p>
            <h2 className="text-balance text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
              {t.home.highlightsTitle}
            </h2>
          </div>

          <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {highlights.map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className="facility-card group flex h-full flex-col rounded-2xl p-6 transition hover:-translate-y-1"
                >
                  <div className="icon-chip mb-4 inline-flex w-fit rounded-2xl p-3">{item.icon}</div>
                  <h3 className="text-lg font-bold text-[var(--text-primary)]">
                    {t.nav[item.labelKey]}
                  </h3>
                  <p className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-sky">
                    {typeof item.count === 'number' ? (
                      <>
                        {item.count} {t.home.itemsLabel}
                      </>
                    ) : null}
                    <Arrow size={14} />
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}

export default HomePage

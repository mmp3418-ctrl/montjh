import { ArrowLeft, ArrowRight, Sparkles, Trees } from 'lucide-react'
import type { FC } from 'react'
import { Link } from 'react-router-dom'
import FacilitiesOverview from '../components/FacilitiesOverview'
import Hero from '../components/Hero'
import { useLanguage } from '../context/LanguageContext'
import { useSite } from '../context/SiteDataContext'
import { pickLocale } from '../utils/locale'

const HomePage: FC = () => {
  const { language, t } = useLanguage()
  const { settings, facilities, services } = useSite()

  const vision = pickLocale(language, settings.vision_ar, settings.vision_en)
  const mission = pickLocale(language, settings.mission_ar, settings.mission_en)
  const Arrow = language === 'ar' ? ArrowLeft : ArrowRight

  return (
    <>
      <Hero />
      <FacilitiesOverview />

      <section className="section-pad relative overflow-hidden">
        <div className="container-site relative">
          <div className="mx-auto max-w-3xl text-center">
            <p className="mb-3 text-sm font-semibold tracking-wide text-sky">{t.home.highlightsEyebrow}</p>
            <h2 className="text-balance text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
              {t.home.highlightsTitle}
            </h2>
          </div>

          <ul className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
            <li>
              <Link
                to="/facilities"
                className="facility-card group flex h-full flex-col rounded-2xl p-6 transition hover:-translate-y-1"
              >
                <div className="icon-chip mb-4 inline-flex w-fit rounded-2xl p-3">
                  <Trees size={20} />
                </div>
                <h3 className="text-lg font-bold text-[var(--text-primary)]">{t.nav.facilities}</h3>
                <p className="mt-3 flex-1 text-sm leading-7 text-[var(--text-secondary)]">
                  {vision || t.home.facilitiesBlurb}
                </p>
                <p className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-sky">
                  {facilities.length} {t.home.itemsLabel}
                  <Arrow size={14} />
                </p>
              </Link>
            </li>
            <li>
              <Link
                to="/services"
                className="facility-card group flex h-full flex-col rounded-2xl p-6 transition hover:-translate-y-1"
              >
                <div className="icon-chip mb-4 inline-flex w-fit rounded-2xl p-3">
                  <Sparkles size={20} />
                </div>
                <h3 className="text-lg font-bold text-[var(--text-primary)]">{t.nav.services}</h3>
                <p className="mt-3 flex-1 text-sm leading-7 text-[var(--text-secondary)]">
                  {mission || t.home.servicesBlurb}
                </p>
                <p className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-sky">
                  {services.length} {t.home.itemsLabel}
                  <Arrow size={14} />
                </p>
              </Link>
            </li>
          </ul>
        </div>
      </section>
    </>
  )
}

export default HomePage

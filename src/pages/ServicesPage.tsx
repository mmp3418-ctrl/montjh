import type { FC } from 'react'
import EmptyState from '../components/EmptyState'
import FacilityCard from '../components/FacilityCard'
import SectionHeading from '../components/SectionHeading'
import { useLanguage } from '../context/LanguageContext'
import { useSite } from '../context/SiteDataContext'

const ServicesPage: FC = () => {
  const { language, t } = useLanguage()
  const { services } = useSite()

  return (
    <section className="section-pad relative overflow-hidden pt-28 sm:pt-32">
      <div className="pointer-events-none absolute -end-10 top-28 h-64 w-64 rounded-full bg-brand-mid/20 blur-3xl" />
      <div className="container-site relative">
        <SectionHeading eyebrow={t.services.eyebrow} title={t.services.title} />

        {services.length === 0 ? (
          <div className="mt-10">
            <EmptyState message={t.empty.noServices} />
          </div>
        ) : (
          <ul className="cards-grid mt-10 grid-cols-1 md:grid-cols-2">
            {services.map((item, index) => (
              <li key={item.id} className="min-h-0">
                <FacilityCard item={item} language={language} index={index} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

export default ServicesPage

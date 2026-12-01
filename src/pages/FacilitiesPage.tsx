import type { FC } from 'react'
import EmptyState from '../components/EmptyState'
import FacilityCard from '../components/FacilityCard'
import SectionHeading from '../components/SectionHeading'
import { useLanguage } from '../context/LanguageContext'
import { useSite } from '../context/SiteDataContext'

const FacilitiesPage: FC = () => {
  const { language, t } = useLanguage()
  const { facilities } = useSite()

  return (
    <section className="section-pad relative overflow-hidden pt-28 sm:pt-32">
      <div className="pointer-events-none absolute start-1/2 top-24 h-72 w-72 -translate-x-1/2 rounded-full bg-sky/12 blur-3xl" />
      <div className="container-site relative">
        <SectionHeading eyebrow={t.amenities.eyebrow} title={t.amenities.title} />

        {facilities.length === 0 ? (
          <div className="mt-10">
            <EmptyState message={t.empty.noItems} />
          </div>
        ) : (
          <ul className="cards-grid mt-10 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
            {facilities.map((item, index) => (
              <li key={item.id} className="min-h-0">
                <FacilityCard
                  item={{
                    title_ar: item.name_ar || item.title_ar,
                    title_en: item.name_en || item.title_en,
                    description_ar: item.description_ar,
                    description_en: item.description_en,
                    icon: item.icon,
                    icon_name: item.icon_name,
                    image_url: item.image_url,
                  }}
                  language={language}
                  index={index}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

export default FacilitiesPage

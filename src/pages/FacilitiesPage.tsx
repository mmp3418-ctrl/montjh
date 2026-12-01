import type { FC } from 'react'
import EmptyState from '../components/EmptyState'
import FacilityCard from '../components/FacilityCard'
import SectionHeading from '../components/SectionHeading'
import { useLanguage } from '../context/LanguageContext'
import { useSite } from '../context/SiteDataContext'
import { pickLocale } from '../utils/locale'
import type { ServiceRow } from '../types'

const FacilitiesPage: FC = () => {
  const { language, t } = useLanguage()
  const { settings, facilities } = useSite()

  const title =
    pickLocale(language, settings.facilities_heading_ar, settings.facilities_heading_en) ||
    t.amenities.title
  const description = pickLocale(
    language,
    settings.facilities_intro_ar,
    settings.facilities_intro_en,
  )

  return (
    <section className="section-pad relative overflow-hidden pt-28 sm:pt-32">
      <div className="pointer-events-none absolute start-1/2 top-24 h-72 w-72 -translate-x-1/2 rounded-full bg-sky/12 blur-3xl" />
      <div className="container-site relative">
        <SectionHeading
          eyebrow={t.amenities.eyebrow}
          title={title}
          description={description || undefined}
        />

        {facilities.length === 0 ? (
          <div className="mt-10">
            <EmptyState message={t.empty.noItems} />
          </div>
        ) : (
          <ul className="cards-grid mt-10 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
            {facilities.map((item, index) => {
              const asService: ServiceRow = {
                id: item.id,
                title_ar: item.title_ar,
                title_en: item.title_en,
                description_ar: item.description_ar,
                description_en: item.description_en,
                icon_name: item.icon_name,
                image_url: item.image_url,
                category: 'amenity',
                is_active: item.is_active,
                sort_order: item.sort_order,
                created_at: item.created_at,
              }
              return (
                <li key={item.id} className="min-h-0">
                  <FacilityCard item={asService} language={language} index={index} />
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}

export default FacilitiesPage

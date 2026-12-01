import type { FC } from 'react'
import { useLanguage } from '../context/LanguageContext'
import { useSite } from '../context/SiteDataContext'
import { filterServicesByCategory } from '../utils/services'
import { pickLocale } from '../utils/locale'
import EmptyState from './EmptyState'
import SectionHeading from './SectionHeading'
import ServiceIcon from './ServiceIcon'

/**
 * Facilities / Amenities grid — `services` where category = 'amenity' and is_active.
 * Compact icon badges styled with sky (#7abce0) + navy (#12103d) on the green theme.
 */
const Amenities: FC = () => {
  const { language, t } = useLanguage()
  const { services } = useSite()

  const amenities = filterServicesByCategory(services, 'amenity', { activeOnly: true })

  return (
    <section id="amenities" className="section-pad relative overflow-hidden">
      <div className="pointer-events-none absolute start-0 top-10 h-72 w-72 rounded-full bg-brand-mid/20 blur-3xl" />
      <div className="pointer-events-none absolute -end-16 bottom-0 h-64 w-64 rounded-full bg-sky/14 blur-3xl" />

      <div className="container-site relative">
        <SectionHeading
          eyebrow={t.amenities.eyebrow}
          title={t.amenities.title}
          description={t.amenities.description}
        />

        {amenities.length === 0 ? (
          <div className="mt-10">
            <EmptyState message={t.empty.noAmenities} />
          </div>
        ) : (
          <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:gap-5">
            {amenities.map((item) => {
              const title = pickLocale(language, item.title_ar, item.title_en)
              const description = pickLocale(
                language,
                item.description_ar,
                item.description_en,
              )

              return (
                <li key={item.id} className="min-h-0">
                  <article className="amenity-card group flex h-full flex-col items-center rounded-2xl border border-[var(--glass-border)] bg-[var(--card-surface)] p-4 text-center shadow-[var(--shadow-glass)] backdrop-blur-xl transition duration-[var(--motion-duration)] ease-[var(--motion-smooth)] hover:-translate-y-1 hover:border-sky/45 hover:shadow-[var(--shadow-glass-hover)] sm:p-5">
                    <div className="icon-chip mb-3 inline-flex rounded-2xl p-3 transition duration-[var(--motion-duration)] ease-[var(--motion-smooth)] group-hover:scale-105 sm:p-3.5">
                      <ServiceIcon name={item.icon_name} className="h-5 w-5 sm:h-6 sm:w-6" />
                    </div>
                    <h3 className="text-sm font-bold leading-snug tracking-tight text-[var(--text-primary)] sm:text-[0.95rem]">
                      {title}
                    </h3>
                    {description ? (
                      <p className="mt-2 line-clamp-3 text-xs leading-6 text-[var(--text-secondary)] sm:text-[0.8rem] sm:leading-6">
                        {description}
                      </p>
                    ) : null}
                  </article>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}

export default Amenities

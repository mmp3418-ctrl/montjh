import type { FC } from 'react'
import EmptyState from '../components/EmptyState'
import SafeImage from '../components/SafeImage'
import SectionHeading from '../components/SectionHeading'
import { useLanguage } from '../context/LanguageContext'
import { useSite } from '../context/SiteDataContext'
import { isHttpImageUrl } from '../lib/storage'
import { firstCleanText } from '../utils/displayText'
import { pickLocale } from '../utils/locale'

const AccommodationPage: FC = () => {
  const { language, t } = useLanguage()
  const { accommodations } = useSite()

  return (
    <section className="section-pad relative overflow-hidden pt-28 sm:pt-32">
      <div className="pointer-events-none absolute end-0 top-28 h-64 w-64 rounded-full bg-sky/14 blur-3xl" />
      <div className="container-site relative">
        <SectionHeading eyebrow={t.accommodation.eyebrow} title={t.accommodation.title} />

        {accommodations.length === 0 ? (
          <div className="mt-10">
            <EmptyState message={t.empty.noItems} />
          </div>
        ) : (
          <ul className="cards-grid mt-10 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
            {accommodations.map((item) => {
              const title =
                firstCleanText(pickLocale(language, item.title_ar, item.title_en)) ||
                (language === 'ar' ? 'إقامة' : 'Stay')
              const description = firstCleanText(
                pickLocale(language, item.description_ar, item.description_en),
              )
              const category = firstCleanText(
                pickLocale(language, item.category_ar, item.category_en),
              )
              const price = firstCleanText(
                pickLocale(language, item.price_info_ar, item.price_info_en),
              )
              const capacityRaw =
                item.capacity == null || item.capacity === ''
                  ? null
                  : String(item.capacity).trim()
              const capacity = firstCleanText(capacityRaw)
              const image = item.image_url?.trim() || ''
              const hasImage = isHttpImageUrl(image)

              return (
                <li key={item.id} className="min-h-0">
                  <article className="facility-card group flex h-full flex-col overflow-hidden rounded-2xl">
                    {hasImage ? (
                      <div className="relative aspect-[16/10] overflow-hidden border-b border-[var(--glass-border)]">
                        <SafeImage
                          src={image}
                          alt={title}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                          loading="lazy"
                        />
                      </div>
                    ) : null}
                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      {category ? (
                        <p className="mb-2 text-xs font-semibold tracking-wide text-sky">{category}</p>
                      ) : null}
                      <h3 className="text-lg font-bold text-[var(--text-primary)] sm:text-xl">
                        {title}
                      </h3>
                      {description ? (
                        <p className="mt-3 flex-1 text-sm leading-7 text-[var(--text-secondary)]">
                          {description}
                        </p>
                      ) : null}
                      {(capacity || price) && (
                        <div className="mt-4 space-y-1 border-t border-[var(--glass-border)] pt-4 text-sm text-[var(--text-secondary)]">
                          {capacity ? (
                            <p>
                              <span className="font-semibold text-sky">{t.accommodation.capacity}: </span>
                              {capacity}
                            </p>
                          ) : null}
                          {price ? <p className="font-medium text-[var(--text-primary)]">{price}</p> : null}
                        </div>
                      )}
                    </div>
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

export default AccommodationPage

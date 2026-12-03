import type { FC } from 'react'
import EmptyState from '../components/EmptyState'
import SafeImage from '../components/SafeImage'
import SectionHeading from '../components/SectionHeading'
import { useLanguage } from '../context/LanguageContext'
import { useSite } from '../context/SiteDataContext'
import { isHttpImageUrl } from '../lib/storage'
import { firstCleanText } from '../utils/displayText'
import { pickLocale } from '../utils/locale'

const DiningPage: FC = () => {
  const { language, t } = useLanguage()
  const { dining } = useSite()

  return (
    <section className="section-pad relative overflow-hidden pt-28 sm:pt-32">
      <div className="pointer-events-none absolute -start-10 top-28 h-64 w-64 rounded-full bg-brand-mid/18 blur-3xl" />
      <div className="container-site relative">
        <SectionHeading eyebrow={t.dining.eyebrow} title={t.dining.title} />

        {dining.length === 0 ? (
          <div className="mt-10">
            <EmptyState message={t.empty.noItems} />
          </div>
        ) : (
          <ul className="cards-grid mt-10 grid-cols-1 md:grid-cols-2">
            {dining.map((item) => {
              const name =
                firstCleanText(pickLocale(language, item.name_ar, item.name_en)) ||
                (language === 'ar' ? 'مطعم' : 'Dining')
              const description = firstCleanText(
                pickLocale(language, item.description_ar, item.description_en),
              )
              const cuisine = firstCleanText(
                pickLocale(language, item.cuisine_ar, item.cuisine_en),
              )
              const hours = firstCleanText(pickLocale(language, item.hours_ar, item.hours_en))
              const image = item.image_url?.trim() || ''
              const hasImage = isHttpImageUrl(image)

              return (
                <li key={item.id} className="min-h-0">
                  <article className="facility-card group flex h-full flex-col overflow-hidden rounded-2xl sm:flex-row">
                    {hasImage ? (
                      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden border-b border-[var(--glass-border)] sm:aspect-auto sm:h-auto sm:w-[42%] sm:border-b-0 sm:border-e">
                        <SafeImage
                          src={image}
                          alt={name}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                          loading="lazy"
                        />
                      </div>
                    ) : null}
                    <div className="flex flex-1 flex-col p-5 sm:p-6 md:p-7">
                      {cuisine ? (
                        <p className="mb-2 text-xs font-semibold tracking-wide text-sky">{cuisine}</p>
                      ) : null}
                      <h3 className="text-lg font-bold text-[var(--text-primary)] sm:text-xl">
                        {name}
                      </h3>
                      {description ? (
                        <p className="mt-3 flex-1 text-sm leading-7 text-[var(--text-secondary)]">
                          {description}
                        </p>
                      ) : null}
                      {hours ? (
                        <p className="mt-4 border-t border-[var(--glass-border)] pt-4 text-sm text-[var(--text-secondary)]">
                          <span className="font-semibold text-sky">{t.dining.hours}: </span>
                          {hours}
                        </p>
                      ) : null}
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

export default DiningPage

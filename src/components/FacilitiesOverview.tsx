import type { FC } from 'react'
import EmptyState from './EmptyState'
import { useLanguage } from '../context/LanguageContext'
import { useSite } from '../context/SiteDataContext'
import { firstCleanText } from '../utils/displayText'
import { pickLocale } from '../utils/locale'
import { resolveSiteName } from '../utils/siteSettings'

const FacilitiesOverview: FC = () => {
  const { language, t } = useLanguage()
  const { settings } = useSite()

  const heading = firstCleanText(
    pickLocale(language, settings.about_title_ar, settings.about_title_en),
  )
  const overview = firstCleanText(
    pickLocale(language, settings.about_text_ar, settings.about_text_en),
  )
  const siteName = resolveSiteName(settings)

  if (!heading && !overview) {
    return (
      <section className="section-pad relative overflow-hidden">
        <div className="container-site relative">
          <EmptyState message={t.empty.noItems} />
        </div>
      </section>
    )
  }

  return (
    <section className="section-pad relative overflow-hidden">
      <div className="pointer-events-none absolute -start-24 top-10 h-72 w-72 rounded-full bg-brand-mid/25 blur-3xl" />
      <div className="pointer-events-none absolute -end-16 bottom-0 h-64 w-64 rounded-full bg-sky/14 blur-3xl" />

      <div className="container-site relative">
        <article className="overview-card glass overflow-hidden rounded-[1.75rem] border border-[var(--glass-border)]">
          <div className="relative border-b border-white/10 bg-green-gradient px-6 py-5 sm:px-8 sm:py-7">
            <p
              className="font-display text-xs font-semibold tracking-[0.18em] text-sky uppercase sm:text-sm"
              dir="ltr"
            >
              {siteName}
            </p>
            {heading ? (
              <h2 className="mt-3 max-w-4xl text-balance text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl md:text-4xl">
                {heading}
              </h2>
            ) : null}
          </div>

          {overview ? (
            <div className="px-6 py-6 sm:px-8 sm:py-8 md:py-9">
              <p className="max-w-4xl text-pretty text-sm leading-8 text-[var(--text-secondary)] sm:text-base sm:leading-9">
                {overview}
              </p>
            </div>
          ) : null}
        </article>
      </div>
    </section>
  )
}

export default FacilitiesOverview

import type { FC } from 'react'
import EmptyState from '../components/EmptyState'
import SafeImage from '../components/SafeImage'
import SectionHeading from '../components/SectionHeading'
import { useLanguage } from '../context/LanguageContext'
import { useSite } from '../context/SiteDataContext'
import { isHttpImageUrl } from '../lib/storage'
import { firstCleanText } from '../utils/displayText'
import { pickLocale } from '../utils/locale'
import { resolveSiteName } from '../utils/siteSettings'

const AboutPage: FC = () => {
  const { language, t } = useLanguage()
  const { settings } = useSite()
  const siteName = resolveSiteName(settings)

  const title =
    firstCleanText(pickLocale(language, settings.about_title_ar, settings.about_title_en)) ||
    t.about.title
  const subtitle = firstCleanText(
    pickLocale(language, settings.about_subtitle_ar, settings.about_subtitle_en),
  )
  const body = firstCleanText(pickLocale(language, settings.about_text_ar, settings.about_text_en))
  const vision = firstCleanText(pickLocale(language, settings.vision_ar, settings.vision_en))
  const mission = firstCleanText(pickLocale(language, settings.mission_ar, settings.mission_en))
  const image = settings.about_image_url?.trim() || ''
  const hasImage = isHttpImageUrl(image)
  const hasContent = Boolean(subtitle || body || vision || mission || hasImage)

  return (
    <section className="section-pad relative overflow-hidden pt-28 sm:pt-32">
      <div className="pointer-events-none absolute -start-16 top-24 h-72 w-72 rounded-full bg-brand-mid/20 blur-3xl" />
      <div className="container-site relative">
        <SectionHeading eyebrow={t.about.eyebrow} title={title} description={subtitle || undefined} />

        {!hasContent ? (
          <div className="mt-10">
            <EmptyState message={t.empty.noItems} />
          </div>
        ) : (
          <div className="mt-10 space-y-8">
            {hasImage ? (
              <div className="overflow-hidden rounded-[1.75rem] border border-[var(--glass-border)]">
                <SafeImage
                  src={image}
                  alt={title}
                  className="aspect-[21/9] w-full object-cover sm:aspect-[2.4/1]"
                  loading="lazy"
                />
              </div>
            ) : null}

            {body ? (
              <article className="glass rounded-[1.75rem] border border-[var(--glass-border)] px-6 py-7 sm:px-8 sm:py-9">
                <p
                  className="mb-4 font-display text-xs font-semibold tracking-[0.16em] text-sky uppercase"
                  dir="ltr"
                >
                  {siteName}
                </p>
                <p className="max-w-4xl text-pretty text-sm leading-8 text-[var(--text-secondary)] sm:text-base sm:leading-9">
                  {body}
                </p>
              </article>
            ) : null}

            {vision || mission ? (
              <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {vision ? (
                  <li className="facility-card rounded-2xl p-6 sm:p-7">
                    <h3 className="text-lg font-bold text-[var(--text-primary)]">{t.about.vision}</h3>
                    <p className="mt-3 text-sm leading-7 text-[var(--text-secondary)] sm:leading-8">
                      {vision}
                    </p>
                  </li>
                ) : null}
                {mission ? (
                  <li className="facility-card rounded-2xl p-6 sm:p-7">
                    <h3 className="text-lg font-bold text-[var(--text-primary)]">{t.about.mission}</h3>
                    <p className="mt-3 text-sm leading-7 text-[var(--text-secondary)] sm:leading-8">
                      {mission}
                    </p>
                  </li>
                ) : null}
              </ul>
            ) : null}
          </div>
        )}
      </div>
    </section>
  )
}

export default AboutPage

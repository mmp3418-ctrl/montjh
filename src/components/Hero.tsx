import { ArrowRight } from 'lucide-react'
import { useEffect, useState, type FC } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import { useSite } from '../context/SiteDataContext'
import { isHttpImageUrl } from '../lib/storage'
import { firstCleanText } from '../utils/displayText'
import { pickLocale } from '../utils/locale'
import { resolveBrandTitle, resolveSiteName } from '../utils/siteSettings'

const Hero: FC = () => {
  const { t, language } = useLanguage()
  const { settings } = useSite()
  const backgroundImage = (settings.hero_bg_url || settings.hero_image_url)?.trim() || ''
  const [backgroundFailed, setBackgroundFailed] = useState(false)
  const showBackground = isHttpImageUrl(backgroundImage) && !backgroundFailed
  const siteName = resolveSiteName(settings)

  useEffect(() => {
    setBackgroundFailed(false)
  }, [backgroundImage])

  const title = resolveBrandTitle(language, settings)
  const subtitle = firstCleanText(
    pickLocale(language, settings.hero_subtitle_ar, settings.hero_subtitle_en),
  )

  return (
    <section className="relative flex min-h-dvh items-end overflow-hidden pb-16 pt-28 sm:pb-20 md:items-center md:pb-28 md:pt-32">
      <div className="absolute inset-0" style={{ backgroundImage: 'var(--hero-gradient)' }} />

      {showBackground ? (
        <img
          key={backgroundImage}
          src={backgroundImage}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          onError={() => setBackgroundFailed(true)}
          decoding="async"
        />
      ) : null}

      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_18%_22%,rgba(47,82,52,0.55),transparent_44%),radial-gradient(ellipse_at_82%_14%,rgba(122,188,224,0.22),transparent_42%),radial-gradient(ellipse_at_70%_82%,rgba(22,40,25,0.55),transparent_46%)]" />
      <div className="pointer-events-none absolute -start-10 top-24 h-72 w-72 rounded-full bg-brand-mid/40 blur-[100px]" />
      <div className="pointer-events-none absolute end-0 bottom-10 h-80 w-80 rounded-full bg-sky/20 blur-[110px]" />
      <div
        className={`absolute inset-0 bg-gradient-to-b from-brand-deep/25 via-transparent to-brand-deep/85 ${
          showBackground ? 'bg-brand-deep/55' : ''
        }`}
      />

      <div className="relative container-site w-full">
        <div className="max-w-4xl">
          <p
            className="mb-4 inline-flex items-center rounded-full border border-sky/40 bg-navy/35 px-3.5 py-1.5 font-display text-xs font-semibold tracking-[0.16em] text-sky-soft uppercase sm:text-sm"
            dir="ltr"
          >
            {siteName}
          </p>

          <h1 className="text-balance text-[2rem] font-extrabold leading-[1.18] tracking-tight text-white sm:text-5xl md:text-6xl">
            {title}
          </h1>

          {subtitle ? (
            <p className="mt-5 max-w-2xl text-pretty text-sm leading-8 text-white/85 sm:mt-6 sm:text-base md:text-lg md:leading-9">
              {subtitle}
            </p>
          ) : null}

          <div className="mt-8 flex w-full flex-col gap-3 sm:mt-10 sm:w-auto sm:flex-row sm:items-center">
            <Link
              to="/facilities"
              className="btn-primary inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold sm:w-auto"
            >
              {t.homeCta.ctaPrimary}
              <ArrowRight
                size={16}
                className={`shrink-0 opacity-85 ${language === 'ar' ? 'rotate-180' : ''}`}
              />
            </Link>
            <Link
              to="/contact"
              className="btn-secondary inline-flex min-h-12 w-full items-center justify-center rounded-xl px-6 py-3.5 text-sm font-bold sm:w-auto"
            >
              {t.homeCta.ctaSecondary}
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero

import { ArrowRight } from 'lucide-react'
import type { FC } from 'react'
import { useLanguage } from '../context/LanguageContext'
import { useSite } from '../context/SiteDataContext'
import { BRAND_NAME } from '../data/content'
import { pickLocale } from '../utils/locale'

const Hero: FC = () => {
  const { t, language } = useLanguage()
  const { settings } = useSite()

  const title = pickLocale(language, settings.hero_title_ar, settings.hero_title_en)
  const subtitle = pickLocale(language, settings.hero_subtitle_ar, settings.hero_subtitle_en)

  return (
    <section
      id="home"
      className="relative flex min-h-dvh items-end overflow-hidden pb-16 pt-28 sm:pb-20 md:items-center md:pb-28 md:pt-32"
    >
      <div className="absolute inset-0 bg-navy" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_18%_22%,rgba(35,61,39,0.48),transparent_44%),radial-gradient(ellipse_at_82%_12%,rgba(122,188,224,0.28),transparent_42%),radial-gradient(ellipse_at_70%_82%,rgba(24,41,27,0.42),transparent_46%),linear-gradient(145deg,#0A0924_0%,#12103D_46%,#1C1A52_100%)]" />
      <div className="pointer-events-none absolute -start-10 top-24 h-72 w-72 rounded-full bg-brand/35 blur-[100px]" />
      <div className="pointer-events-none absolute end-0 bottom-10 h-80 w-80 rounded-full bg-sky/25 blur-[110px]" />
      <div className="pointer-events-none absolute start-1/2 top-1/3 h-40 w-[min(90vw,36rem)] -translate-x-1/2 rounded-full bg-brand-light/15 blur-[80px]" />
      <div className="absolute inset-0 bg-gradient-to-b from-navy/30 via-transparent to-navy-deep/90" />

      <div className="relative container-site w-full">
        <div className="max-w-4xl">
          <p
            className="mb-4 inline-flex items-center rounded-full border border-brand/35 bg-brand/20 px-3.5 py-1.5 font-display text-xs font-semibold tracking-[0.16em] text-sky-soft uppercase sm:text-sm"
            dir="ltr"
          >
            {BRAND_NAME}
          </p>

          <h1 className="text-balance text-[2rem] font-extrabold leading-[1.18] tracking-tight text-white sm:text-5xl md:text-6xl">
            {title}
          </h1>

          <p className="mt-5 max-w-2xl text-pretty text-sm leading-8 text-white/80 sm:mt-6 sm:text-base md:text-lg md:leading-9">
            {subtitle}
          </p>

          <div className="mt-8 flex w-full flex-col gap-3 sm:mt-10 sm:w-auto sm:flex-row sm:items-center">
            <a
              href="#vision"
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-gradient px-6 py-3.5 text-sm font-bold text-white shadow-[0_10px_32px_rgba(35,61,39,0.45)] transition duration-[var(--motion-duration)] ease-[var(--motion-smooth)] hover:brightness-110 sm:w-auto"
            >
              {t.hero.ctaPrimary}
              <ArrowRight
                size={16}
                className={`shrink-0 opacity-85 ${language === 'ar' ? 'rotate-180' : ''}`}
              />
            </a>
            <a
              href="#contact"
              className="inline-flex min-h-12 w-full items-center justify-center rounded-xl border border-sky/35 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-2xl transition duration-[var(--motion-duration)] ease-[var(--motion-smooth)] hover:border-sky/60 hover:bg-white/15 sm:w-auto"
            >
              {t.hero.ctaSecondary}
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero

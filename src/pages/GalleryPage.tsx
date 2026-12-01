import { Camera, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState, type FC } from 'react'
import EmptyState from '../components/EmptyState'
import SafeImage from '../components/SafeImage'
import SectionHeading from '../components/SectionHeading'
import { useLanguage } from '../context/LanguageContext'
import { useSite } from '../context/SiteDataContext'
import { firstCleanText } from '../utils/displayText'
import { pickLocale } from '../utils/locale'

const GalleryPage: FC = () => {
  const { language, t } = useLanguage()
  const { gallery } = useSite()
  const cards = useMemo(
    () => gallery.filter((item) => Boolean(item.image_url?.trim())),
    [gallery],
  )
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  const closeLightbox = useCallback(() => setLightboxIndex(null), [])
  const showPrev = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev == null || cards.length === 0) return prev
      return (prev - 1 + cards.length) % cards.length
    })
  }, [cards.length])
  const showNext = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev == null || cards.length === 0) return prev
      return (prev + 1) % cards.length
    })
  }, [cards.length])

  useEffect(() => {
    if (lightboxIndex == null) return
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') closeLightbox()
      if (event.key === 'ArrowLeft') {
        if (language === 'ar') showNext()
        else showPrev()
      }
      if (event.key === 'ArrowRight') {
        if (language === 'ar') showPrev()
        else showNext()
      }
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [lightboxIndex, closeLightbox, language, showNext, showPrev])

  const resolveCaption = (item: (typeof cards)[number]): string | null =>
    firstCleanText(
      item.title,
      pickLocale(language, item.title_ar, item.title_en),
      item.category,
      item.category_en,
      item.category_ar,
    )

  const active = lightboxIndex != null ? cards[lightboxIndex] : null
  const activeCaption = active ? resolveCaption(active) : null
  const photoFallback = language === 'ar' ? 'صورة' : 'Photo'

  return (
    <section className="section-pad relative overflow-hidden pt-28 sm:pt-32">
      <div className="container-site relative">
        <SectionHeading eyebrow={t.gallery.eyebrow} title={t.gallery.title} />

        {cards.length === 0 ? (
          <div className="mt-10">
            <EmptyState message={t.empty.noItems} />
          </div>
        ) : (
          <ul className="cards-grid mt-10 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
            {cards.map((item, index) => {
              const caption = resolveCaption(item)
              const altText = caption || `${photoFallback} ${index + 1}`
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(index)}
                    className="gallery-frame group relative block w-full overflow-hidden rounded-2xl border-2 border-[var(--glass-border)] text-start transition hover:border-sky focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky/60"
                    aria-label={altText}
                  >
                    <span className="relative block aspect-[4/3]">
                      <SafeImage
                        src={item.image_url}
                        alt={altText}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                        loading="lazy"
                        fallback={
                          <span className="flex h-full w-full items-center justify-center">
                            <Camera size={22} className="text-sky/80" />
                          </span>
                        }
                      />
                    </span>
                    {caption ? (
                      <span className="block truncate px-3 py-2 text-xs font-semibold text-[var(--text-secondary)]">
                        {caption}
                      </span>
                    ) : null}
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {active && lightboxIndex != null ? (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-navy/80 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={t.gallery.title}
          onClick={closeLightbox}
        >
          <button
            type="button"
            className="absolute end-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white"
            aria-label={t.nav.closeMenu}
            onClick={closeLightbox}
          >
            <X size={20} />
          </button>

          {cards.length > 1 ? (
            <>
              <button
                type="button"
                className="absolute start-3 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white sm:start-6"
                aria-label={t.gallery.prev}
                onClick={(event) => {
                  event.stopPropagation()
                  showPrev()
                }}
              >
                {language === 'ar' ? <ChevronRight size={22} /> : <ChevronLeft size={22} />}
              </button>
              <button
                type="button"
                className="absolute end-3 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white sm:end-6"
                aria-label={t.gallery.next}
                onClick={(event) => {
                  event.stopPropagation()
                  showNext()
                }}
              >
                {language === 'ar' ? <ChevronLeft size={22} /> : <ChevronRight size={22} />}
              </button>
            </>
          ) : null}

          <div
            className="relative w-full max-w-5xl overflow-hidden rounded-2xl border border-white/15 bg-black/40"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="relative aspect-[16/10] w-full">
              <SafeImage
                src={active.image_url}
                alt={activeCaption || `${photoFallback} ${lightboxIndex + 1}`}
                className="h-full w-full object-contain"
              />
            </div>
            <div className="flex items-center justify-between gap-3 px-4 py-3 text-sm text-white/85">
              <p className="truncate font-semibold">
                {activeCaption || `${photoFallback} ${lightboxIndex + 1}`}
              </p>
              <p className="shrink-0 font-display text-xs tracking-wide text-sky">
                {lightboxIndex + 1} / {cards.length}
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  )
}

export default GalleryPage

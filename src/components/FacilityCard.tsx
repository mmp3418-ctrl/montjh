import type { FC } from 'react'
import type { Language, ServiceRow } from '../types'
import { isHttpImageUrl } from '../lib/storage'
import { firstCleanText } from '../utils/displayText'
import { pickLocale } from '../utils/locale'
import SafeImage from './SafeImage'
import ServiceIcon from './ServiceIcon'

interface FacilityCardProps {
  item: Pick<
    ServiceRow,
    | 'title_ar'
    | 'title_en'
    | 'description_ar'
    | 'description_en'
    | 'icon'
    | 'icon_name'
    | 'image_url'
  >
  language: Language
  index?: number
  showIndex?: boolean
}

const FacilityCard: FC<FacilityCardProps> = ({
  item,
  language,
  index,
  showIndex = true,
}) => {
  const title =
    firstCleanText(pickLocale(language, item.title_ar, item.title_en)) ||
    (language === 'ar' ? 'مرفق' : 'Facility')
  const description = firstCleanText(
    pickLocale(language, item.description_ar, item.description_en),
  )
  const image = item.image_url?.trim() || ''
  const hasImage = isHttpImageUrl(image)
  const iconName = item.icon || item.icon_name

  return (
    <article className="facility-card group relative flex h-full flex-col overflow-hidden rounded-2xl">
      {hasImage ? (
        <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[var(--glass-border)]">
          <SafeImage
            src={image}
            alt={title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            loading="lazy"
          />
        </div>
      ) : null}

      <div className="relative flex flex-1 flex-col p-5 sm:p-6 md:p-7">
        <div
          className="pointer-events-none absolute -end-10 -top-10 h-36 w-36 rounded-full bg-sky/15 blur-3xl transition-[opacity,transform] duration-[var(--motion-duration)] ease-[var(--motion-smooth)] group-hover:scale-110 group-hover:opacity-100"
          aria-hidden="true"
        />

        <div className="relative mb-5 flex items-center gap-3.5">
          <div className="card-icon icon-chip inline-flex shrink-0 rounded-2xl p-3.5">
            <ServiceIcon name={iconName} className="h-6 w-6" />
          </div>
          {showIndex && typeof index === 'number' ? (
            <span className="font-display text-sm font-bold tracking-[0.14em] text-sky">
              {String(index + 1).padStart(2, '0')}
            </span>
          ) : null}
        </div>

        <h3 className="card-title relative text-lg font-bold leading-snug tracking-tight text-[var(--text-primary)] sm:text-xl">
          {title}
        </h3>
        {description ? (
          <p className="relative mt-3.5 flex-1 text-sm leading-7 text-[var(--text-secondary)] sm:mt-4 sm:text-[0.95rem] sm:leading-8">
            {description}
          </p>
        ) : null}
      </div>
    </article>
  )
}

export default FacilityCard

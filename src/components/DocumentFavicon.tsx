import { useEffect, type FC } from 'react'
import { useSite } from '../context/SiteDataContext'
import { resolveLogoUrl } from '../utils/siteSettings'

/** Minimal brand mark as data URI — used only when logo_url is empty. */
const DEFAULT_FAVICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'%3E%3Crect width='48' height='48' rx='12' fill='%2312103D'/%3E%3Ccircle cx='24' cy='24' r='5' fill='%237ABCE0'/%3E%3Cellipse cx='24' cy='14' rx='4.5' ry='7' fill='%23233D27'/%3E%3Cellipse cx='24' cy='34' rx='4.5' ry='7' fill='%23233D27'/%3E%3C/svg%3E"

const DocumentFavicon: FC = () => {
  const { settings } = useSite()
  const logoUrl = resolveLogoUrl(settings.logo_url, settings.updated_at)

  useEffect(() => {
    const href = logoUrl || DEFAULT_FAVICON
    let link = document.querySelector<HTMLLinkElement>("link[rel='icon']")

    if (!link) {
      link = document.createElement('link')
      link.setAttribute('rel', 'icon')
      document.head.appendChild(link)
    }

    const lower = href.toLowerCase()
    link.type = lower.startsWith('data:image/svg')
      ? 'image/svg+xml'
      : lower.includes('.svg')
        ? 'image/svg+xml'
        : lower.includes('.jpg') || lower.includes('.jpeg')
          ? 'image/jpeg'
          : lower.includes('.webp')
            ? 'image/webp'
            : 'image/png'
    link.href = href
  }, [logoUrl])

  return null
}

export default DocumentFavicon

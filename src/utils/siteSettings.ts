import { BRAND_NAME } from '../data/content'
import type { SiteSettings } from '../types'
import { cleanDisplayText } from './displayText'
import { hasText } from './locale'

function textOrNull(value: string | null | undefined): string | null {
  return hasText(value) ? value!.trim() : null
}

function coalesceDb(
  primary: string | null | undefined,
  secondary?: string | null | undefined,
): string | null {
  return textOrNull(primary) ?? textOrNull(secondary) ?? null
}

/** Empty shell — no marketing copy or contact placeholders. */
export function emptySettings(id: string | number = 1): SiteSettings {
  return {
    id,
    site_name: null,
    logo_url: null,
    hero_title_ar: null,
    hero_title_en: null,
    hero_subtitle_ar: null,
    hero_subtitle_en: null,
    hero_bg_url: null,
    hero_image_url: null,
    about_title_ar: null,
    about_title_en: null,
    about_subtitle_ar: null,
    about_subtitle_en: null,
    about_text_ar: null,
    about_text_en: null,
    about_image_url: null,
    main_heading_ar: null,
    main_heading_en: null,
    complex_overview_ar: null,
    complex_overview_en: null,
    facilities_heading_ar: null,
    facilities_heading_en: null,
    facilities_intro_ar: null,
    facilities_intro_en: null,
    about_ar: null,
    about_en: null,
    vision_ar: null,
    vision_en: null,
    mission_ar: null,
    mission_en: null,
    phone: null,
    whatsapp: null,
    email: null,
    address_ar: null,
    address_en: null,
    map_url: null,
    updated_at: new Date().toISOString(),
  }
}

/**
 * Normalize a live site_settings row to the exact schema + UI aliases.
 */
export function mergeSettings(
  row:
    | (Partial<SiteSettings> & {
        hero_image_url?: string | null
      })
    | null
    | undefined,
): SiteSettings {
  const base = emptySettings(row?.id ?? 1)
  if (!row) return base

  const aboutTitleAr = coalesceDb(row.about_title_ar, row.main_heading_ar)
  const aboutTitleEn = coalesceDb(row.about_title_en, row.main_heading_en)
  const aboutTextAr = coalesceDb(row.about_text_ar, coalesceDb(row.about_ar, row.complex_overview_ar))
  const aboutTextEn = coalesceDb(row.about_text_en, coalesceDb(row.about_en, row.complex_overview_en))
  const heroBg = textOrNull(row.hero_bg_url) ?? textOrNull(row.hero_image_url)

  return {
    id: row.id ?? base.id,
    site_name: textOrNull(row.site_name),
    logo_url: textOrNull(row.logo_url),
    hero_title_ar: textOrNull(row.hero_title_ar),
    hero_title_en: textOrNull(row.hero_title_en),
    hero_subtitle_ar: textOrNull(row.hero_subtitle_ar),
    hero_subtitle_en: textOrNull(row.hero_subtitle_en),
    hero_bg_url: heroBg,
    hero_image_url: heroBg,
    about_title_ar: aboutTitleAr,
    about_title_en: aboutTitleEn,
    about_subtitle_ar: textOrNull(row.about_subtitle_ar),
    about_subtitle_en: textOrNull(row.about_subtitle_en),
    about_text_ar: aboutTextAr,
    about_text_en: aboutTextEn,
    about_image_url: textOrNull(row.about_image_url),
    main_heading_ar: aboutTitleAr,
    main_heading_en: aboutTitleEn,
    complex_overview_ar: aboutTextAr,
    complex_overview_en: aboutTextEn,
    facilities_heading_ar: textOrNull(row.facilities_heading_ar),
    facilities_heading_en: textOrNull(row.facilities_heading_en),
    facilities_intro_ar: textOrNull(row.facilities_intro_ar),
    facilities_intro_en: textOrNull(row.facilities_intro_en),
    about_ar: aboutTextAr,
    about_en: aboutTextEn,
    vision_ar: textOrNull(row.vision_ar),
    vision_en: textOrNull(row.vision_en),
    mission_ar: textOrNull(row.mission_ar),
    mission_en: textOrNull(row.mission_en),
    phone: textOrNull(row.phone),
    whatsapp: textOrNull(row.whatsapp),
    email: textOrNull(row.email),
    address_ar: textOrNull(row.address_ar),
    address_en: textOrNull(row.address_en),
    map_url: textOrNull(row.map_url),
    updated_at: row.updated_at ?? base.updated_at,
  }
}

export function resolveLogoUrl(
  logoUrl: string | null | undefined,
  updatedAt?: string | null,
): string | null {
  const trimmed = logoUrl?.trim()
  if (!trimmed) return null
  if (!updatedAt?.trim()) return trimmed
  const join = trimmed.includes('?') ? '&' : '?'
  return `${trimmed}${join}v=${encodeURIComponent(updatedAt.trim())}`
}

/** Display name — site_name from DB, else brand constant. */
export function resolveSiteName(settings: Pick<SiteSettings, 'site_name'>): string {
  return cleanDisplayText(settings.site_name) || BRAND_NAME
}

export function resolveBrandTitle(
  language: 'ar' | 'en',
  settings: Pick<SiteSettings, 'hero_title_ar' | 'hero_title_en' | 'site_name'>,
): string {
  const primary = language === 'ar' ? settings.hero_title_ar : settings.hero_title_en
  const secondary = language === 'ar' ? settings.hero_title_en : settings.hero_title_ar
  return cleanDisplayText(primary) || cleanDisplayText(secondary) || resolveSiteName(settings)
}

export function toMapEmbedUrl(mapUrl: string | null | undefined): string | null {
  const raw = (mapUrl ?? '').trim()
  if (!raw) return null
  if (raw.includes('output=embed')) return raw
  const coordMatch = raw.match(/(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)/)
  if (coordMatch) {
    return `https://maps.google.com/maps?q=${coordMatch[1]},${coordMatch[2]}&z=16&output=embed`
  }
  try {
    const url = new URL(raw)
    if (!url.searchParams.has('output')) url.searchParams.set('output', 'embed')
    return url.toString()
  } catch {
    return null
  }
}

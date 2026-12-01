import { BRAND_NAME } from '../data/content'
import type { SiteSettings } from '../types'
import { firstText, hasText } from './locale'

function textOrNull(value: string | null | undefined): string | null {
  return hasText(value) ? value!.trim() : null
}

function coalesceDb(
  primary: string | null | undefined,
  secondary?: string | null | undefined,
): string | null {
  return textOrNull(primary) ?? textOrNull(secondary) ?? null
}

/** Empty shell — no marketing copy, phones, maps, or images. */
export function emptySettings(id: string | number = 1): SiteSettings {
  return {
    id,
    hero_title_ar: null,
    hero_title_en: null,
    hero_subtitle_ar: null,
    hero_subtitle_en: null,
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
    hero_image_url: null,
    logo_url: null,
    updated_at: new Date().toISOString(),
  }
}

/**
 * Normalize a DB row onto SiteSettings.
 * Only live Supabase values are kept — never fill from hardcoded seed copy.
 */
export function mergeSettings(
  row: (Partial<SiteSettings> & { hero_bg_url?: string | null }) | null | undefined,
): SiteSettings {
  const base = emptySettings(row?.id ?? 1)
  if (!row) return base

  const mainHeadingAr = coalesceDb(row.main_heading_ar, row.hero_title_ar)
  const mainHeadingEn = coalesceDb(row.main_heading_en, row.hero_title_en)
  const overviewAr = coalesceDb(
    row.complex_overview_ar,
    coalesceDb(row.about_ar, row.hero_subtitle_ar),
  )
  const overviewEn = coalesceDb(
    row.complex_overview_en,
    coalesceDb(row.about_en, row.hero_subtitle_en),
  )
  const facilitiesHeadingAr = coalesceDb(row.facilities_heading_ar, row.vision_ar)
  const facilitiesHeadingEn = coalesceDb(row.facilities_heading_en, row.vision_en)
  const facilitiesIntroAr = coalesceDb(row.facilities_intro_ar, row.mission_ar)
  const facilitiesIntroEn = coalesceDb(row.facilities_intro_en, row.mission_en)

  // Support either hero_image_url or hero_bg_url from Admin / schema variants
  const heroImage = textOrNull(row.hero_image_url) ?? textOrNull(row.hero_bg_url)

  return {
    id: row.id ?? base.id,
    hero_title_ar: coalesceDb(row.hero_title_ar, mainHeadingAr),
    hero_title_en: coalesceDb(row.hero_title_en, mainHeadingEn),
    hero_subtitle_ar: coalesceDb(row.hero_subtitle_ar, overviewAr),
    hero_subtitle_en: coalesceDb(row.hero_subtitle_en, overviewEn),
    main_heading_ar: mainHeadingAr,
    main_heading_en: mainHeadingEn,
    complex_overview_ar: overviewAr,
    complex_overview_en: overviewEn,
    facilities_heading_ar: facilitiesHeadingAr,
    facilities_heading_en: facilitiesHeadingEn,
    facilities_intro_ar: facilitiesIntroAr,
    facilities_intro_en: facilitiesIntroEn,
    about_ar: coalesceDb(row.about_ar, overviewAr),
    about_en: coalesceDb(row.about_en, overviewEn),
    vision_ar: coalesceDb(row.vision_ar, facilitiesHeadingAr),
    vision_en: coalesceDb(row.vision_en, facilitiesHeadingEn),
    mission_ar: coalesceDb(row.mission_ar, facilitiesIntroAr),
    mission_en: coalesceDb(row.mission_en, facilitiesIntroEn),
    phone: textOrNull(row.phone),
    whatsapp: textOrNull(row.whatsapp),
    email: textOrNull(row.email),
    address_ar: textOrNull(row.address_ar),
    address_en: textOrNull(row.address_en),
    map_url: textOrNull(row.map_url),
    hero_image_url: heroImage,
    logo_url: textOrNull(row.logo_url),
    updated_at: row.updated_at ?? base.updated_at,
  }
}

/** Live logo from Supabase only — null means use the minimal vector mark. */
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

/** Display name — brand constant when DB has no custom title. */
export function resolveBrandTitle(
  language: 'ar' | 'en',
  settings: Pick<SiteSettings, 'hero_title_ar' | 'hero_title_en'>,
): string {
  const fromDb = firstText(
    language === 'ar' ? settings.hero_title_ar : settings.hero_title_en,
    language === 'ar' ? settings.hero_title_en : settings.hero_title_ar,
  )
  return fromDb || BRAND_NAME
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

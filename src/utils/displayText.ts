import type { Language } from '../types'

const TECHNICAL_TOKENS = new Set([
  'hero',
  'hero_title',
  'hero_title_ar',
  'hero_title_en',
  'hero_subtitle',
  'hero_subtitle_ar',
  'hero_subtitle_en',
  'hero_bg',
  'hero_bg_url',
  'hero_image',
  'hero_image_url',
  'logo_url',
  'site_name',
  'site_settings',
  'gallery',
  'gallery_items',
  'accommodations',
  'facilities',
  'services',
  'dining',
  'management_contacts',
  'contact_messages',
  'image_url',
  'about_image_url',
  'about_subtitle_ar',
  'about_subtitle_en',
  'icon',
  'icon_name',
  'sort_order',
  'is_active',
  'created_at',
  'updated_at',
  'title_ar',
  'title_en',
  'name_ar',
  'name_en',
  'category_ar',
  'category_en',
  'description_ar',
  'description_en',
  'price_info_ar',
  'price_info_en',
  'cuisine_ar',
  'cuisine_en',
  'hours_ar',
  'hours_en',
  'about_title_ar',
  'about_title_en',
  'about_text_ar',
  'about_text_en',
  'vision_ar',
  'vision_en',
  'mission_ar',
  'mission_en',
  'null',
  'undefined',
  'n/a',
  'na',
  'test',
  'todo',
  'placeholder',
])

const FILE_EXT_PATTERN = /\.(jpe?g|png|gif|webp|svg|avif|bmp|heic|pdf)(\?.*)?$/i
const STORAGE_PATH_PATTERN = /^[a-z0-9_-]+\/.+/i
const SNAKE_COLUMN_PATTERN = /^[a-z]+(_[a-z0-9]+)+$/i
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function stripUrlToLeaf(value: string): string {
  try {
    if (/^https?:\/\//i.test(value)) {
      const url = new URL(value)
      const leaf = url.pathname.split('/').filter(Boolean).pop() || ''
      return decodeURIComponent(leaf)
    }
  } catch {
    // ignore
  }
  return value
}

/** True when a string looks like a code token, DB column, path, or filename. */
export function isTechnicalLabel(value: string | null | undefined): boolean {
  const raw = (value ?? '').trim()
  if (!raw) return true

  const lower = raw.toLowerCase()
  if (TECHNICAL_TOKENS.has(lower)) return true
  if (lower.includes('hero_') || lower.includes('gallery_items')) return true
  if (FILE_EXT_PATTERN.test(raw)) return true
  if (STORAGE_PATH_PATTERN.test(raw) && (raw.includes('/') || raw.includes('\\'))) return true
  if (UUID_PATTERN.test(raw)) return true

  const leaf = stripUrlToLeaf(raw)
  if (leaf !== raw) {
    if (FILE_EXT_PATTERN.test(leaf)) return true
    if (TECHNICAL_TOKENS.has(leaf.toLowerCase())) return true
  }

  // Bare snake_case developer identifiers (but allow normal multi-word titles)
  if (SNAKE_COLUMN_PATTERN.test(lower) && !lower.includes(' ')) return true

  return false
}

/** Return trimmed user-facing text, or null when the value is technical/empty. */
export function cleanDisplayText(value: string | null | undefined): string | null {
  const trimmed = (value ?? '').trim()
  if (!trimmed) return null
  if (isTechnicalLabel(trimmed)) return null
  return trimmed
}

/** First clean candidate among several bilingual/DB fields. */
export function firstCleanText(
  ...values: Array<string | null | undefined>
): string | null {
  for (const value of values) {
    const cleaned = cleanDisplayText(value)
    if (cleaned) return cleaned
  }
  return null
}

const CONTACT_TYPE_LABELS: Record<string, { ar: string; en: string }> = {
  email: { ar: 'البريد الإلكتروني', en: 'Email' },
  phone: { ar: 'الهاتف', en: 'Phone' },
  tel: { ar: 'الهاتف', en: 'Phone' },
  mobile: { ar: 'الجوال', en: 'Mobile' },
  whatsapp: { ar: 'واتساب', en: 'WhatsApp' },
  map: { ar: 'الموقع', en: 'Location' },
  address: { ar: 'العنوان', en: 'Address' },
  location: { ar: 'الموقع', en: 'Location' },
  other: { ar: 'التواصل', en: 'Contact' },
}

export function contactTypeLabel(type: string | null | undefined, language: Language): string {
  const key = (type ?? '').trim().toLowerCase()
  const fallback = { ar: 'التواصل', en: 'Contact' }
  const mapped = CONTACT_TYPE_LABELS[key] ?? fallback
  return language === 'ar' ? mapped.ar : mapped.en
}

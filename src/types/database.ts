export interface SiteSettings {
  id: string | number
  site_name: string | null
  logo_url: string | null
  hero_title_ar: string | null
  hero_title_en: string | null
  hero_subtitle_ar: string | null
  hero_subtitle_en: string | null
  /** Exact schema column for hero background */
  hero_bg_url: string | null
  /** Alias kept in sync with hero_bg_url for older UI paths */
  hero_image_url: string | null
  about_title_ar: string | null
  about_title_en: string | null
  about_subtitle_ar: string | null
  about_subtitle_en: string | null
  about_text_ar: string | null
  about_text_en: string | null
  about_image_url: string | null
  /** Legacy aliases mapped from about_* when present */
  main_heading_ar: string | null
  main_heading_en: string | null
  complex_overview_ar: string | null
  complex_overview_en: string | null
  facilities_heading_ar: string | null
  facilities_heading_en: string | null
  facilities_intro_ar: string | null
  facilities_intro_en: string | null
  about_ar: string | null
  about_en: string | null
  vision_ar: string | null
  vision_en: string | null
  mission_ar: string | null
  mission_en: string | null
  phone: string | null
  whatsapp: string | null
  email: string | null
  address_ar: string | null
  address_en: string | null
  map_url: string | null
  updated_at: string
}

export type ServiceCategory = 'recreation' | 'service' | 'amenity'

export interface ServiceRow {
  id: string
  title_ar: string
  title_en: string
  description_ar: string | null
  description_en: string | null
  /** Exact schema column */
  icon: string | null
  /** Alias of icon for shared card components */
  icon_name: string | null
  image_url: string | null
  category: ServiceCategory | string | null
  is_active?: boolean | null
  sort_order: number
  created_at: string
}

export interface FacilityRow {
  id: string
  name_ar: string
  name_en: string
  title_ar: string
  title_en: string
  description_ar: string | null
  description_en: string | null
  icon: string | null
  icon_name: string | null
  image_url: string | null
  is_active?: boolean | null
  sort_order: number
  created_at: string
}

export interface AccommodationRow {
  id: string
  title_ar: string
  title_en: string
  description_ar: string | null
  description_en: string | null
  category_ar: string | null
  category_en: string | null
  capacity: number | string | null
  price_info_ar: string | null
  price_info_en: string | null
  image_url: string | null
  is_active?: boolean | null
  sort_order: number
  created_at: string
}

export interface DiningRow {
  id: string
  name_ar: string
  name_en: string
  description_ar: string | null
  description_en: string | null
  cuisine_ar: string | null
  cuisine_en: string | null
  hours_ar: string | null
  hours_en: string | null
  image_url: string | null
  is_active?: boolean | null
  sort_order: number
  created_at: string
}

export interface GalleryItem {
  id: string
  title: string | null
  title_ar: string | null
  title_en: string | null
  category: string | null
  category_ar: string | null
  category_en: string | null
  image_url: string | null
  created_at: string
}

export interface ManagementContact {
  id: string
  label_ar: string
  label_en: string
  type: string | null
  value: string | null
  is_active?: boolean | null
  sort_order: number
  created_at: string
}

export interface ContactMessage {
  id: string
  name: string
  /** Legacy admin inbox alias */
  full_name?: string | null
  email: string
  phone: string | null
  subject: string | null
  message: string
  is_read: boolean | null
  created_at: string
}

export type ContactMessageInsert = {
  name: string
  email: string
  phone?: string | null
  subject?: string | null
  message: string
}

export type SiteSettingsUpdate = Partial<Omit<SiteSettings, 'id' | 'updated_at'>> & {
  updated_at?: string
}

export type ServiceInsert = {
  title_ar: string
  title_en: string
  description_ar?: string | null
  description_en?: string | null
  icon?: string | null
  icon_name?: string | null
  image_url?: string | null
  category?: ServiceCategory | string | null
  is_active?: boolean | null
  sort_order?: number
}

export type ServiceUpdate = Partial<ServiceInsert>

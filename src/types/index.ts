export type ThemeMode = 'dark' | 'light'
export type Language = 'ar' | 'en'

export type NavLabelKey =
  | 'home'
  | 'about'
  | 'accommodation'
  | 'facilities'
  | 'services'
  | 'dining'
  | 'gallery'
  | 'contact'

export interface NavItem {
  id: NavLabelKey
  path: string
  labelKey: NavLabelKey
}

export interface ContactFormData {
  name: string
  email: string
  phone: string
  subject: string
  message: string
}

export type ContactFormErrors = Partial<Record<keyof ContactFormData, string>>

export type {
  AccommodationRow,
  ContactMessage,
  ContactMessageInsert,
  DiningRow,
  FacilityRow,
  GalleryItem,
  ManagementContact,
  ServiceCategory,
  ServiceRow,
  SiteSettings,
} from './database'

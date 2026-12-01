import type { NavItem } from '../types'

/** Canonical brand — never translate or localize this string. */
export const BRAND_NAME = 'Garden City LLC.' as const

export const navItems: NavItem[] = [
  { id: 'home', href: '#home', labelKey: 'home' },
  { id: 'about', href: '#about', labelKey: 'about' },
  { id: 'vision', href: '#vision', labelKey: 'vision' },
  { id: 'amenities', href: '#amenities', labelKey: 'amenities' },
  { id: 'services', href: '#services', labelKey: 'services' },
  { id: 'gallery', href: '#gallery', labelKey: 'gallery' },
  { id: 'contact', href: '#contact', labelKey: 'contact' },
]

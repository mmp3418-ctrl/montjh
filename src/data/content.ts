import type { NavItem } from '../types'

/** Canonical brand — never translate or localize this string. */
export const BRAND_NAME = 'Garden City LLC.' as const

/** Public site — only these 8 pages. */
export const navItems: NavItem[] = [
  { id: 'home', path: '/', labelKey: 'home' },
  { id: 'about', path: '/about', labelKey: 'about' },
  { id: 'accommodation', path: '/accommodation', labelKey: 'accommodation' },
  { id: 'facilities', path: '/facilities', labelKey: 'facilities' },
  { id: 'services', path: '/services', labelKey: 'services' },
  { id: 'dining', path: '/dining', labelKey: 'dining' },
  { id: 'gallery', path: '/gallery', labelKey: 'gallery' },
  { id: 'contact', path: '/contact', labelKey: 'contact' },
]

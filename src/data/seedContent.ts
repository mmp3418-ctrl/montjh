import type { SiteSettings } from '../types'
import { emptySettings } from '../utils/siteSettings'

/**
 * Blank admin form defaults only — never used as public-site fake content.
 * Amenities catalog for Admin "Sync" lives in `data/amenities.ts`.
 */
export const seedSettings: SiteSettings = emptySettings(1)

export { toMapEmbedUrl } from '../utils/siteSettings'

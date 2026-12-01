import { AMENITY_DEFINITIONS } from '../data/amenities'
import { seedServices } from '../data/seedContent'
import type { FacilityRow, ServiceRow } from '../types'
import { isServiceActive, normalizeServiceCategory, withNormalizedCategory } from '../utils/services'
import { supabase } from './supabase'

function toFacility(row: Record<string, unknown>): FacilityRow {
  return {
    id: String(row.id ?? ''),
    title_ar: String(row.title_ar ?? row.name_ar ?? ''),
    title_en: String(row.title_en ?? row.name_en ?? ''),
    description_ar: (row.description_ar as string | null) ?? null,
    description_en: (row.description_en as string | null) ?? null,
    icon_name: (row.icon_name as string | null) ?? null,
    image_url: (row.image_url as string | null) ?? null,
    is_active: row.is_active === false ? false : true,
    sort_order: Number(row.sort_order ?? 0),
    created_at: String(row.created_at ?? new Date().toISOString()),
  }
}

function serviceToFacility(row: ServiceRow): FacilityRow {
  return {
    id: row.id,
    title_ar: row.title_ar,
    title_en: row.title_en,
    description_ar: row.description_ar,
    description_en: row.description_en,
    icon_name: row.icon_name,
    image_url: row.image_url,
    is_active: isServiceActive(row),
    sort_order: row.sort_order,
    created_at: row.created_at,
  }
}

export function buildSeedFacilities(now = new Date().toISOString()): FacilityRow[] {
  const amenities = AMENITY_DEFINITIONS.map((item) => ({
    id: `facility-${item.key}`,
    title_ar: item.title_ar,
    title_en: item.title_en,
    description_ar: item.description_ar,
    description_en: item.description_en,
    icon_name: item.icon_name,
    image_url: null,
    is_active: true,
    sort_order: item.sort_order,
    created_at: now,
  }))

  const recreation = seedServices
    .map(withNormalizedCategory)
    .filter((row) => normalizeServiceCategory(row.category) === 'recreation')
    .map(serviceToFacility)

  return [...recreation, ...amenities].sort((a, b) => a.sort_order - b.sort_order)
}

/**
 * Preferred: public.facilities.
 * Fallback: amenity/recreation rows in public.services, then local seed (19+recreation).
 */
export async function fetchFacilities(): Promise<{
  items: FacilityRow[]
  error: string | null
}> {
  const primary = await supabase
    .from('facilities')
    .select('*')
    .order('sort_order', { ascending: true })

  if (!primary.error && Array.isArray(primary.data) && primary.data.length > 0) {
    const items = (primary.data as Record<string, unknown>[])
      .map(toFacility)
      .filter((row) => row.is_active !== false)
    return { items, error: null }
  }

  if (primary.error && !/does not exist|could not find|PGRST205|42P01/i.test(primary.error.message)) {
    console.warn('[facilities]', primary.error.message)
  }

  const servicesRes = await supabase
    .from('services')
    .select('*')
    .order('sort_order', { ascending: true })

  if (!servicesRes.error && Array.isArray(servicesRes.data) && servicesRes.data.length > 0) {
    const items = (servicesRes.data as ServiceRow[])
      .map(withNormalizedCategory)
      .filter((row) => {
        const cat = normalizeServiceCategory(row.category)
        return (cat === 'amenity' || cat === 'recreation') && isServiceActive(row)
      })
      .map(serviceToFacility)

    if (items.length > 0) {
      return { items, error: null }
    }
  }

  return { items: buildSeedFacilities(), error: primary.error?.message ?? null }
}

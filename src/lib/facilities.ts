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

/**
 * Live facilities only from Supabase:
 * 1) public.facilities (active rows)
 * 2) else amenity/recreation rows in public.services
 * Never invent seed/fake cards when both are empty.
 */
export async function fetchFacilities(): Promise<{
  items: FacilityRow[]
  error: string | null
}> {
  const primary = await supabase
    .from('facilities')
    .select('*')
    .order('sort_order', { ascending: true })

  if (!primary.error && Array.isArray(primary.data)) {
    const items = (primary.data as Record<string, unknown>[])
      .map(toFacility)
      .filter((row) => row.is_active !== false && (row.title_ar || row.title_en))
    if (items.length > 0 || primary.data.length === 0) {
      // Empty table → empty list (no seed). Non-empty → return active rows.
      return { items, error: null }
    }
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

    return { items, error: null }
  }

  return {
    items: [],
    error: primary.error?.message ?? servicesRes.error?.message ?? null,
  }
}

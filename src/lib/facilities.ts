import type { FacilityRow } from '../types'
import { supabase } from './supabase'

function toFacility(row: Record<string, unknown>): FacilityRow {
  const nameAr = String(row.name_ar ?? row.title_ar ?? '')
  const nameEn = String(row.name_en ?? row.title_en ?? '')
  const icon = (row.icon as string | null) ?? (row.icon_name as string | null) ?? null

  return {
    id: String(row.id ?? ''),
    name_ar: nameAr,
    name_en: nameEn,
    title_ar: nameAr,
    title_en: nameEn,
    description_ar: (row.description_ar as string | null) ?? null,
    description_en: (row.description_en as string | null) ?? null,
    icon,
    icon_name: icon,
    image_url: (row.image_url as string | null) ?? null,
    is_active: row.is_active === false ? false : true,
    sort_order: Number(row.sort_order ?? 0),
    created_at: String(row.created_at ?? new Date().toISOString()),
  }
}

/**
 * Active facilities from public.facilities (sort_order ASC).
 * Columns: name_ar/en, description_ar/en, icon, image_url, is_active.
 */
export async function fetchFacilities(): Promise<{
  items: FacilityRow[]
  error: string | null
}> {
  const { data, error } = await supabase
    .from('facilities')
    .select(
      'id, name_ar, name_en, title_ar, title_en, description_ar, description_en, icon, icon_name, image_url, is_active, sort_order, created_at',
    )
    .eq('is_active', true)
    .order('sort_order', { ascending: true })

  if (error) {
    // Fallback select * if some columns are missing on older schemas
    const retry = await supabase
      .from('facilities')
      .select('*')
      .order('sort_order', { ascending: true })

    if (retry.error) {
      return { items: [], error: retry.error.message }
    }

    const items = ((retry.data as Record<string, unknown>[]) ?? [])
      .map(toFacility)
      .filter((row) => row.is_active !== false && (row.name_ar || row.name_en))

    return { items, error: null }
  }

  const items = ((data as Record<string, unknown>[]) ?? [])
    .map(toFacility)
    .filter((row) => row.name_ar || row.name_en)

  return { items, error: null }
}

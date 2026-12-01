import type { FacilityRow } from '../types'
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

/**
 * Live facilities from public.facilities only.
 * Empty table → empty list (no seed / no services fallback).
 */
export async function fetchFacilities(): Promise<{
  items: FacilityRow[]
  error: string | null
}> {
  const { data, error } = await supabase
    .from('facilities')
    .select('*')
    .order('sort_order', { ascending: true })

  if (error) {
    return { items: [], error: error.message }
  }

  const items = ((data as Record<string, unknown>[]) ?? [])
    .map(toFacility)
    .filter((row) => row.is_active !== false && (row.title_ar || row.title_en))

  return { items, error: null }
}

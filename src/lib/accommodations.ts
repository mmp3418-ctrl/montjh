import type { AccommodationRow } from '../types'
import { supabase } from './supabase'

function toAccommodation(row: Record<string, unknown>): AccommodationRow {
  return {
    id: String(row.id ?? ''),
    title_ar: String(row.title_ar ?? ''),
    title_en: String(row.title_en ?? ''),
    description_ar: (row.description_ar as string | null) ?? null,
    description_en: (row.description_en as string | null) ?? null,
    category_ar: (row.category_ar as string | null) ?? null,
    category_en: (row.category_en as string | null) ?? null,
    capacity: (row.capacity as number | string | null) ?? null,
    price_info_ar: (row.price_info_ar as string | null) ?? null,
    price_info_en: (row.price_info_en as string | null) ?? null,
    image_url: (row.image_url as string | null) ?? null,
    is_active: row.is_active === false ? false : true,
    sort_order: Number(row.sort_order ?? 0),
    created_at: String(row.created_at ?? new Date().toISOString()),
  }
}

/** Active accommodations from public.accommodations (sort_order ASC). */
export async function fetchAccommodations(): Promise<{
  items: AccommodationRow[]
  error: string | null
}> {
  const { data, error } = await supabase
    .from('accommodations')
    .select(
      'id, title_ar, title_en, description_ar, description_en, category_ar, category_en, capacity, price_info_ar, price_info_en, image_url, is_active, sort_order, created_at',
    )
    .eq('is_active', true)
    .order('sort_order', { ascending: true })

  if (error) {
    const retry = await supabase
      .from('accommodations')
      .select('*')
      .order('sort_order', { ascending: true })

    if (retry.error) {
      return { items: [], error: retry.error.message }
    }

    return {
      items: ((retry.data as Record<string, unknown>[]) ?? [])
        .map(toAccommodation)
        .filter((row) => row.is_active !== false && (row.title_ar || row.title_en)),
      error: null,
    }
  }

  return {
    items: ((data as Record<string, unknown>[]) ?? [])
      .map(toAccommodation)
      .filter((row) => row.title_ar || row.title_en),
    error: null,
  }
}

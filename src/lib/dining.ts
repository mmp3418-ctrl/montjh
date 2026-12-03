import type { DiningRow } from '../types'
import { supabase } from './supabase'

function toDining(row: Record<string, unknown>): DiningRow {
  const nameAr = String(row.name_ar ?? row.title_ar ?? '')
  const nameEn = String(row.name_en ?? row.title_en ?? '')

  return {
    id: String(row.id ?? ''),
    name_ar: nameAr,
    name_en: nameEn,
    description_ar: (row.description_ar as string | null) ?? null,
    description_en: (row.description_en as string | null) ?? null,
    cuisine_ar: (row.cuisine_ar as string | null) ?? null,
    cuisine_en: (row.cuisine_en as string | null) ?? null,
    hours_ar: (row.hours_ar as string | null) ?? null,
    hours_en: (row.hours_en as string | null) ?? null,
    image_url: (row.image_url as string | null) ?? null,
    is_active: row.is_active === false ? false : true,
    sort_order: Number(row.sort_order ?? 0),
    created_at: String(row.created_at ?? new Date().toISOString()),
  }
}

/** Active dining venues from public.dining (sort_order ASC). */
export async function fetchDining(): Promise<{
  items: DiningRow[]
  error: string | null
}> {
  const { data, error } = await supabase
    .from('dining')
    .select(
      'id, name_ar, name_en, description_ar, description_en, cuisine_ar, cuisine_en, hours_ar, hours_en, image_url, is_active, sort_order, created_at',
    )
    .eq('is_active', true)
    .order('sort_order', { ascending: true })

  if (error) {
    const retry = await supabase.from('dining').select('*').order('sort_order', { ascending: true })

    if (retry.error) {
      return { items: [], error: retry.error.message }
    }

    return {
      items: ((retry.data as Record<string, unknown>[]) ?? [])
        .map(toDining)
        .filter((row) => row.is_active !== false && (row.name_ar || row.name_en)),
      error: null,
    }
  }

  return {
    items: ((data as Record<string, unknown>[]) ?? [])
      .map(toDining)
      .filter((row) => row.name_ar || row.name_en),
    error: null,
  }
}

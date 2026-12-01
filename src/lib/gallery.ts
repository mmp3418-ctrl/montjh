import type { GalleryItem } from '../types'
import { supabase } from './supabase'

/** Canonical public gallery table for garden-city.com.ly */
export const GALLERY_TABLE = 'gallery_items' as const

function normalizeRow(row: Record<string, unknown>): GalleryItem {
  const category =
    (typeof row.category === 'string' ? row.category : null) ??
    (typeof row.category_en === 'string' ? row.category_en : null) ??
    (typeof row.category_ar === 'string' ? row.category_ar : null)

  const title =
    (typeof row.title === 'string' ? row.title : null) ??
    (typeof row.title_en === 'string' ? row.title_en : null) ??
    (typeof row.title_ar === 'string' ? row.title_ar : null)

  return {
    id: String(row.id ?? ''),
    title_ar: (row.title_ar as string | null) ?? title,
    title_en: (row.title_en as string | null) ?? title,
    category_ar: (row.category_ar as string | null) ?? category,
    category_en: (row.category_en as string | null) ?? category,
    category,
    image_url: (row.image_url as string | null) ?? null,
    created_at: String(row.created_at ?? new Date().toISOString()),
  }
}

/**
 * Fresh fetch from public.gallery_items only (created_at DESC).
 * No alternate tables, no seed rows.
 */
export async function fetchGalleryItems(): Promise<{
  items: GalleryItem[]
  table: typeof GALLERY_TABLE
  error: string | null
}> {
  const { data, error } = await supabase
    .from(GALLERY_TABLE)
    .select('id, image_url, category, title, title_ar, title_en, category_ar, category_en, created_at')
    .order('created_at', { ascending: false })

  if (error) {
    // Retry with * if selective columns fail on older schemas
    const retry = await supabase
      .from(GALLERY_TABLE)
      .select('*')
      .order('created_at', { ascending: false })

    if (retry.error) {
      return { items: [], table: GALLERY_TABLE, error: retry.error.message }
    }

    return {
      items: ((retry.data as Record<string, unknown>[]) ?? [])
        .map(normalizeRow)
        .filter((item) => Boolean(item.image_url?.trim())),
      table: GALLERY_TABLE,
      error: null,
    }
  }

  return {
    items: ((data as Record<string, unknown>[]) ?? [])
      .map(normalizeRow)
      .filter((item) => Boolean(item.image_url?.trim())),
    table: GALLERY_TABLE,
    error: null,
  }
}

export async function insertGalleryImage(params: {
  image_url: string
  category?: string | null
  title?: string | null
}): Promise<{ item: GalleryItem | null; table: typeof GALLERY_TABLE; error: string | null }> {
  const category = params.category?.trim() || 'gallery'
  const title = params.title?.trim() || null

  const payloads: Record<string, unknown>[] = [
    {
      image_url: params.image_url,
      category,
      title,
      title_ar: title,
      title_en: title,
      category_ar: category,
      category_en: category,
    },
    {
      image_url: params.image_url,
      category,
      title,
    },
    {
      image_url: params.image_url,
      category_en: category,
      title_en: title,
    },
    { image_url: params.image_url },
  ]

  let lastError: string | null = null

  for (const payload of payloads) {
    const { data, error } = await supabase
      .from(GALLERY_TABLE)
      .insert(payload)
      .select('*')
      .maybeSingle()

    if (!error) {
      return {
        item: data ? normalizeRow(data as Record<string, unknown>) : null,
        table: GALLERY_TABLE,
        error: null,
      }
    }
    lastError = error.message
    if (!/column|schema cache|PGRST204/i.test(error.message)) {
      break
    }
  }

  return {
    item: null,
    table: GALLERY_TABLE,
    error: lastError || `Failed to insert into ${GALLERY_TABLE}`,
  }
}

export async function deleteGalleryItem(id: string): Promise<{ error: string | null }> {
  const { error } = await supabase.from(GALLERY_TABLE).delete().eq('id', id)
  return { error: error?.message ?? null }
}

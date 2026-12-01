import type { GalleryItem } from '../types'
import { supabase } from './supabase'

/** Preferred table name for this Supabase project; legacy alias kept for older schemas. */
export const GALLERY_TABLE_CANDIDATES = ['gallery', 'gallery_items'] as const

export type GalleryTableName = (typeof GALLERY_TABLE_CANDIDATES)[number]

let resolvedTable: GalleryTableName | null = null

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
    category: category,
    image_url: (row.image_url as string | null) ?? null,
    created_at: String(row.created_at ?? new Date().toISOString()),
  }
}

async function probeTable(table: GalleryTableName): Promise<boolean> {
  const { error } = await supabase.from(table).select('id').limit(1)
  if (!error) return true
  // Missing relation / schema cache miss → try next candidate
  return !/does not exist|could not find|PGRST205|42P01/i.test(error.message)
    ? true
    : false
}

export async function resolveGalleryTable(): Promise<GalleryTableName> {
  if (resolvedTable) return resolvedTable

  for (const table of GALLERY_TABLE_CANDIDATES) {
    const ok = await probeTable(table)
    if (ok) {
      resolvedTable = table
      return table
    }
  }

  // Default to the project-preferred name so insert errors stay actionable
  resolvedTable = 'gallery'
  return 'gallery'
}

export async function fetchGalleryItems(): Promise<{
  items: GalleryItem[]
  table: GalleryTableName
  error: string | null
}> {
  const table = await resolveGalleryTable()
  const { data, error } = await supabase
    .from(table)
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    // Retry other candidate once if the cached table is wrong
    for (const alt of GALLERY_TABLE_CANDIDATES) {
      if (alt === table) continue
      const retry = await supabase
        .from(alt)
        .select('*')
        .order('created_at', { ascending: false })
      if (!retry.error) {
        resolvedTable = alt
        return {
          items: ((retry.data as Record<string, unknown>[]) ?? []).map(normalizeRow),
          table: alt,
          error: null,
        }
      }
    }
    return { items: [], table, error: error.message }
  }

  return {
    items: ((data as Record<string, unknown>[]) ?? []).map(normalizeRow),
    table,
    error: null,
  }
}

export async function insertGalleryImage(params: {
  image_url: string
  category?: string | null
}): Promise<{ item: GalleryItem | null; table: GalleryTableName; error: string | null }> {
  const table = await resolveGalleryTable()
  const category = params.category?.trim() || 'gallery'

  const payloads: Record<string, unknown>[] =
    table === 'gallery'
      ? [
          { image_url: params.image_url, category },
          {
            image_url: params.image_url,
            category,
            title_ar: null,
            title_en: null,
          },
        ]
      : [
          {
            image_url: params.image_url,
            title_ar: null,
            title_en: null,
            category_ar: null,
            category_en: category,
            category,
          },
          { image_url: params.image_url },
        ]

  let lastError: string | null = null

  for (const payload of payloads) {
    const { data, error } = await supabase.from(table).insert(payload).select('*').maybeSingle()
    if (!error) {
      return {
        item: data ? normalizeRow(data as Record<string, unknown>) : null,
        table,
        error: null,
      }
    }
    lastError = error.message

    // Column mismatch — try a leaner payload
    if (!/column|schema cache|PGRST204/i.test(error.message)) {
      break
    }
  }

  // Last resort: try the other table name
  for (const alt of GALLERY_TABLE_CANDIDATES) {
    if (alt === table) continue
    const { data, error } = await supabase
      .from(alt)
      .insert({ image_url: params.image_url, category })
      .select('*')
      .maybeSingle()
    if (!error) {
      resolvedTable = alt
      return {
        item: data ? normalizeRow(data as Record<string, unknown>) : null,
        table: alt,
        error: null,
      }
    }
    lastError = error.message
  }

  return { item: null, table, error: lastError || 'Failed to insert gallery row' }
}

export async function deleteGalleryItem(id: string): Promise<{ error: string | null }> {
  const table = await resolveGalleryTable()
  const { error } = await supabase.from(table).delete().eq('id', id)
  if (!error) return { error: null }

  for (const alt of GALLERY_TABLE_CANDIDATES) {
    if (alt === table) continue
    const retry = await supabase.from(alt).delete().eq('id', id)
    if (!retry.error) {
      resolvedTable = alt
      return { error: null }
    }
  }

  return { error: error.message }
}

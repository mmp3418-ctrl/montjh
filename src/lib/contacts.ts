import type { ManagementContact } from '../types'
import { supabase } from './supabase'

export interface ContactChannel {
  id: string
  label_ar: string
  label_en: string
  type: string
  value: string
  sort_order: number
}

function normalizeType(raw: string | null | undefined): string {
  return (raw ?? '').trim().toLowerCase()
}

function toChannel(row: Record<string, unknown>): ContactChannel | null {
  const value = String(row.value ?? row.phone ?? row.email ?? row.whatsapp ?? '').trim()
  if (!value) return null

  const type = normalizeType(
    (row.type as string | null) ??
      (row.email ? 'email' : null) ??
      (row.whatsapp ? 'whatsapp' : null) ??
      (row.phone ? 'phone' : null) ??
      'other',
  )

  // Prefer human labels from DB; never fall back to raw type/column names here.
  const labelAr = String(row.label_ar ?? row.name_ar ?? '').trim()
  const labelEn = String(row.label_en ?? row.name_en ?? '').trim()

  return {
    id: String(row.id ?? ''),
    label_ar: labelAr,
    label_en: labelEn,
    type: type || 'other',
    value,
    sort_order: Number(row.sort_order ?? 0),
  }
}

/**
 * Active management_contacts: label_ar/en, type, value, sort_order.
 */
export async function fetchManagementContacts(): Promise<{
  items: ContactChannel[]
  error: string | null
}> {
  const primary = await supabase
    .from('management_contacts')
    .select('id, label_ar, label_en, type, value, is_active, sort_order, created_at')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })

  if (!primary.error && Array.isArray(primary.data)) {
    const items = (primary.data as Record<string, unknown>[])
      .map(toChannel)
      .filter((row): row is ContactChannel => Boolean(row))
    return { items, error: null }
  }

  // Legacy / permissive fallback if is_active or exact columns differ
  const retry = await supabase
    .from('management_contacts')
    .select('*')
    .order('sort_order', { ascending: true })

  if (retry.error) {
    return {
      items: [],
      error: primary.error?.message ?? retry.error.message,
    }
  }

  const items = ((retry.data as Record<string, unknown>[]) ?? [])
    .filter((row) => row.is_active !== false)
    .map(toChannel)
    .filter((row): row is ContactChannel => Boolean(row))

  return { items, error: null }
}

export function channelHref(channel: ContactChannel): string | null {
  const type = normalizeType(channel.type)
  const value = channel.value.trim()
  if (!value) return null

  if (type === 'email' || value.includes('@')) {
    return value.startsWith('mailto:') ? value : `mailto:${value}`
  }
  if (type === 'whatsapp') {
    const digits = value.replace(/\D/g, '')
    return digits ? `https://wa.me/${digits}` : null
  }
  if (type === 'phone' || type === 'tel' || type === 'mobile') {
    const digits = value.replace(/[^\d+]/g, '')
    return digits ? `tel:${digits}` : null
  }
  if (type === 'map' || type === 'address' || type === 'location') {
    if (/^https?:\/\//i.test(value)) return value
    return `https://maps.google.com/?q=${encodeURIComponent(value)}`
  }
  if (/^https?:\/\//i.test(value)) return value
  return null
}

export type { ManagementContact }

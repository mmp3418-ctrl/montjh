import type { ManagementContact, SiteSettings } from '../types'
import { supabase } from './supabase'

function normalizeContact(row: Record<string, unknown>): ManagementContact {
  return {
    id: String(row.id ?? ''),
    name_ar: String(row.name_ar ?? row.full_name_ar ?? row.name ?? 'Garden City LLC.'),
    name_en: String(row.name_en ?? row.full_name_en ?? row.name ?? 'Garden City LLC.'),
    role_ar: (row.role_ar as string | null) ?? null,
    role_en: (row.role_en as string | null) ?? null,
    phone: (row.phone as string | null) ?? null,
    sort_order: Number(row.sort_order ?? 0),
    created_at: String(row.created_at ?? new Date().toISOString()),
  }
}

/** Extend ManagementContact usage on the contact page with optional email/whatsapp/address. */
export interface ContactChannel {
  id: string
  name_ar: string
  name_en: string
  role_ar: string | null
  role_en: string | null
  phone: string | null
  email: string | null
  whatsapp: string | null
  address_ar: string | null
  address_en: string | null
  map_url: string | null
  sort_order: number
}

export async function fetchManagementContacts(
  settings: SiteSettings,
): Promise<{ items: ContactChannel[]; error: string | null }> {
  const res = await supabase
    .from('management_contacts')
    .select('*')
    .order('sort_order', { ascending: true })

  if (!res.error && Array.isArray(res.data) && res.data.length > 0) {
    const items = (res.data as Record<string, unknown>[]).map((row) => {
      const base = normalizeContact(row)
      return {
        id: base.id,
        name_ar: base.name_ar,
        name_en: base.name_en,
        role_ar: base.role_ar,
        role_en: base.role_en,
        phone: (row.phone as string | null) ?? settings.phone,
        email: (row.email as string | null) ?? settings.email,
        whatsapp: (row.whatsapp as string | null) ?? settings.whatsapp,
        address_ar: (row.address_ar as string | null) ?? settings.address_ar,
        address_en: (row.address_en as string | null) ?? settings.address_en,
        map_url: (row.map_url as string | null) ?? settings.map_url,
        sort_order: base.sort_order,
      } satisfies ContactChannel
    })
    return { items, error: null }
  }

  // Fallback: synthesize one channel from site_settings
  const fallback: ContactChannel = {
    id: 'settings-contact',
    name_ar: 'Garden City LLC.',
    name_en: 'Garden City LLC.',
    role_ar: 'التواصل',
    role_en: 'Contact',
    phone: settings.phone,
    email: settings.email,
    whatsapp: settings.whatsapp,
    address_ar: settings.address_ar,
    address_en: settings.address_en,
    map_url: settings.map_url,
    sort_order: 0,
  }

  return {
    items: [fallback],
    error: res.error && !/does not exist|PGRST205|42P01/i.test(res.error.message)
      ? res.error.message
      : null,
  }
}

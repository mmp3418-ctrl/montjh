import type { ManagementContact, SiteSettings } from '../types'
import { BRAND_NAME } from '../data/content'
import { supabase } from './supabase'

function normalizeContact(row: Record<string, unknown>): ManagementContact {
  return {
    id: String(row.id ?? ''),
    name_ar: String(row.name_ar ?? row.full_name_ar ?? row.name ?? BRAND_NAME),
    name_en: String(row.name_en ?? row.full_name_en ?? row.name ?? BRAND_NAME),
    role_ar: (row.role_ar as string | null) ?? null,
    role_en: (row.role_en as string | null) ?? null,
    phone: (row.phone as string | null) ?? null,
    sort_order: Number(row.sort_order ?? 0),
    created_at: String(row.created_at ?? new Date().toISOString()),
  }
}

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

function hasAnyChannelValue(channel: ContactChannel): boolean {
  return Boolean(
    channel.phone?.trim() ||
      channel.email?.trim() ||
      channel.whatsapp?.trim() ||
      channel.address_ar?.trim() ||
      channel.address_en?.trim() ||
      channel.map_url?.trim(),
  )
}

/**
 * Live management contacts from Supabase only.
 * If the table is empty, optionally surface site_settings contact fields (also live).
 * Never invent fake people or placeholder phone numbers.
 */
export async function fetchManagementContacts(
  settings: SiteSettings,
): Promise<{ items: ContactChannel[]; error: string | null }> {
  const res = await supabase
    .from('management_contacts')
    .select('*')
    .order('sort_order', { ascending: true })

  if (!res.error && Array.isArray(res.data) && res.data.length > 0) {
    const items = (res.data as Record<string, unknown>[])
      .map((row) => {
        const base = normalizeContact(row)
        return {
          id: base.id,
          name_ar: base.name_ar,
          name_en: base.name_en,
          role_ar: base.role_ar,
          role_en: base.role_en,
          phone: (row.phone as string | null) ?? null,
          email: (row.email as string | null) ?? null,
          whatsapp: (row.whatsapp as string | null) ?? null,
          address_ar: (row.address_ar as string | null) ?? null,
          address_en: (row.address_en as string | null) ?? null,
          map_url: (row.map_url as string | null) ?? null,
          sort_order: base.sort_order,
        } satisfies ContactChannel
      })
      .filter(hasAnyChannelValue)

    return { items, error: null }
  }

  const fromSettings: ContactChannel = {
    id: 'settings-contact',
    name_ar: BRAND_NAME,
    name_en: BRAND_NAME,
    role_ar: null,
    role_en: null,
    phone: settings.phone,
    email: settings.email,
    whatsapp: settings.whatsapp,
    address_ar: settings.address_ar,
    address_en: settings.address_en,
    map_url: settings.map_url,
    sort_order: 0,
  }

  return {
    items: hasAnyChannelValue(fromSettings) ? [fromSettings] : [],
    error:
      res.error && !/does not exist|PGRST205|42P01/i.test(res.error.message)
        ? res.error.message
        : null,
  }
}

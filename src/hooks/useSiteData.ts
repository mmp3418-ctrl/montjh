import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { fetchAccommodations } from '../lib/accommodations'
import { fetchManagementContacts, type ContactChannel } from '../lib/contacts'
import { fetchDining } from '../lib/dining'
import { fetchFacilities } from '../lib/facilities'
import { fetchGalleryItems } from '../lib/gallery'
import { supabase } from '../lib/supabase'
import type {
  AccommodationRow,
  DiningRow,
  FacilityRow,
  GalleryItem,
  ServiceRow,
  SiteSettings,
} from '../types'
import { isServiceActive, withNormalizedCategory } from '../utils/services'
import { emptySettings, mergeSettings } from '../utils/siteSettings'

export interface SiteData {
  settings: SiteSettings
  accommodations: AccommodationRow[]
  facilities: FacilityRow[]
  services: ServiceRow[]
  dining: DiningRow[]
  gallery: GalleryItem[]
  contacts: ContactChannel[]
}

interface SiteDataState extends SiteData {
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
}

function normalizeService(row: Record<string, unknown>): ServiceRow {
  const icon = (row.icon as string | null) ?? (row.icon_name as string | null) ?? null
  const base = withNormalizedCategory({
    id: String(row.id ?? ''),
    title_ar: String(row.title_ar ?? ''),
    title_en: String(row.title_en ?? ''),
    description_ar: (row.description_ar as string | null) ?? null,
    description_en: (row.description_en as string | null) ?? null,
    icon,
    icon_name: icon,
    image_url: (row.image_url as string | null) ?? null,
    category: (row.category as string | null) ?? 'service',
    is_active: row.is_active === false ? false : true,
    sort_order: Number(row.sort_order ?? 0),
    created_at: String(row.created_at ?? new Date().toISOString()),
  })
  return base
}

async function fetchSiteSettings(): Promise<SiteSettings> {
  const byId = await supabase.from('site_settings').select('*').eq('id', 1).maybeSingle()

  if (!byId.error && byId.data) {
    return mergeSettings(byId.data as SiteSettings)
  }

  if (byId.error) {
    console.warn('[useSiteData] site_settings id=1:', byId.error.message)
  }

  const first = await supabase
    .from('site_settings')
    .select('*')
    .order('id', { ascending: true })
    .limit(1)
    .maybeSingle()

  if (first.error) {
    console.warn('[useSiteData] site_settings:', first.error.message)
  }

  return mergeSettings((first.data as SiteSettings | null) ?? null)
}

async function fetchActiveServices(): Promise<{ items: ServiceRow[]; error: string | null }> {
  const res = await supabase
    .from('services')
    .select(
      'id, title_ar, title_en, description_ar, description_en, icon, icon_name, image_url, category, is_active, sort_order, created_at',
    )
    .eq('is_active', true)
    .order('sort_order', { ascending: true })

  if (!res.error && Array.isArray(res.data)) {
    return {
      items: (res.data as Record<string, unknown>[])
        .map(normalizeService)
        .filter((row) => row.title_ar || row.title_en),
      error: null,
    }
  }

  const retry = await supabase
    .from('services')
    .select('*')
    .order('sort_order', { ascending: true })

  if (retry.error) {
    return { items: [], error: res.error?.message ?? retry.error.message }
  }

  return {
    items: ((retry.data as Record<string, unknown>[]) ?? [])
      .map(normalizeService)
      .filter((row) => isServiceActive(row) && (row.title_ar || row.title_en)),
    error: null,
  }
}

async function fetchSiteData(): Promise<SiteData> {
  const [
    settings,
    accommodationsRes,
    facilitiesRes,
    servicesRes,
    diningRes,
    galleryRes,
    contactsRes,
  ] = await Promise.all([
    fetchSiteSettings(),
    fetchAccommodations(),
    fetchFacilities(),
    fetchActiveServices(),
    fetchDining(),
    fetchGalleryItems(),
    fetchManagementContacts(),
  ])

  if (accommodationsRes.error) {
    console.warn('[useSiteData] accommodations:', accommodationsRes.error)
  }
  if (facilitiesRes.error) console.warn('[useSiteData] facilities:', facilitiesRes.error)
  if (servicesRes.error) console.warn('[useSiteData] services:', servicesRes.error)
  if (diningRes.error) console.warn('[useSiteData] dining:', diningRes.error)
  if (galleryRes.error) console.warn('[useSiteData] gallery_items:', galleryRes.error)
  if (contactsRes.error) console.warn('[useSiteData] contacts:', contactsRes.error)

  return {
    settings,
    accommodations: accommodationsRes.items,
    facilities: facilitiesRes.items,
    services: servicesRes.items,
    dining: diningRes.items,
    gallery: galleryRes.items,
    contacts: contactsRes.items,
  }
}

const emptyData = (): SiteData => ({
  settings: emptySettings(),
  accommodations: [],
  facilities: [],
  services: [],
  dining: [],
  gallery: [],
  contacts: [],
})

export function useSiteData(): SiteDataState {
  const location = useLocation()
  const [data, setData] = useState<SiteData>(emptyData)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const requestId = useRef(0)

  const refresh = useCallback(async () => {
    const id = ++requestId.current
    setError(null)
    try {
      const next = await fetchSiteData()
      if (id !== requestId.current) return
      setData(next)
    } catch (err) {
      if (id !== requestId.current) return
      const message = err instanceof Error ? err.message : 'Failed to load site data'
      setError(message)
      setData(emptyData())
    } finally {
      if (id === requestId.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    setLoading(true)
    void refresh()
  }, [refresh, location.pathname])

  useEffect(() => {
    const channel = supabase
      .channel(`garden-city-live-${Date.now()}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'site_settings' }, () => {
        void refresh()
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'accommodations' }, () => {
        void refresh()
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'facilities' }, () => {
        void refresh()
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'services' }, () => {
        void refresh()
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'dining' }, () => {
        void refresh()
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'gallery_items' }, () => {
        void refresh()
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'gallery' }, () => {
        void refresh()
      })
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'management_contacts' },
        () => {
          void refresh()
        },
      )
      .subscribe()

    return () => {
      void supabase.removeChannel(channel)
    }
  }, [refresh])

  useEffect(() => {
    const onFocus = (): void => {
      void refresh()
    }
    const onVisibility = (): void => {
      if (document.visibilityState === 'visible') void refresh()
    }

    window.addEventListener('focus', onFocus)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.removeEventListener('focus', onFocus)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [refresh])

  return {
    ...data,
    loading,
    error,
    refresh,
  }
}

import { useCallback, useEffect, useRef, useState } from 'react'
import { seedGallery, seedServices } from '../data/seedContent'
import { fetchManagementContacts, type ContactChannel } from '../lib/contacts'
import { buildSeedFacilities, fetchFacilities } from '../lib/facilities'
import { fetchGalleryItems } from '../lib/gallery'
import { supabase } from '../lib/supabase'
import type { FacilityRow, GalleryItem, ServiceRow, SiteSettings } from '../types'
import { filterServicesByCategory, withNormalizedCategory } from '../utils/services'
import { mergeSettings } from '../utils/siteSettings'

export interface SiteData {
  settings: SiteSettings
  facilities: FacilityRow[]
  services: ServiceRow[]
  gallery: GalleryItem[]
  contacts: ContactChannel[]
}

interface SiteDataState extends SiteData {
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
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
    console.warn('[useSiteData] site_settings fallback:', first.error.message)
  }

  return mergeSettings((first.data as SiteSettings | null) ?? null)
}

async function fetchSiteData(): Promise<SiteData> {
  const [settings, facilitiesRes, servicesRes, galleryRes] = await Promise.all([
    fetchSiteSettings(),
    fetchFacilities(),
    supabase.from('services').select('*').order('sort_order', { ascending: true }),
    fetchGalleryItems(),
  ])

  const contactsRes = await fetchManagementContacts(settings)

  if (servicesRes.error) {
    console.warn('[useSiteData] services:', servicesRes.error.message)
  }
  if (galleryRes.error) {
    console.warn('[useSiteData] gallery:', galleryRes.error)
  }
  if (contactsRes.error) {
    console.warn('[useSiteData] contacts:', contactsRes.error)
  }

  const allServices =
    !servicesRes.error && Array.isArray(servicesRes.data) && servicesRes.data.length > 0
      ? (servicesRes.data as ServiceRow[]).map(withNormalizedCategory)
      : seedServices.map(withNormalizedCategory)

  const servicesFromDb = filterServicesByCategory(allServices, 'service', { activeOnly: true })
  const services =
    servicesFromDb.length > 0
      ? servicesFromDb
      : filterServicesByCategory(seedServices, 'service', { activeOnly: true })

  const facilities =
    facilitiesRes.items.length > 0 ? facilitiesRes.items : buildSeedFacilities()

  const gallery =
    !galleryRes.error && galleryRes.items.length > 0 ? galleryRes.items : seedGallery

  return {
    settings,
    facilities,
    services,
    gallery,
    contacts: contactsRes.items,
  }
}

const emptyData = (): SiteData => ({
  settings: mergeSettings(null),
  facilities: buildSeedFacilities(),
  services: filterServicesByCategory(seedServices, 'service'),
  gallery: seedGallery,
  contacts: [],
})

export function useSiteData(): SiteDataState {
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
    void refresh()
  }, [refresh])

  useEffect(() => {
    const channel = supabase
      .channel(`garden-city-live-${Date.now()}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'site_settings' }, () => {
        void refresh()
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'facilities' }, () => {
        void refresh()
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'services' }, () => {
        void refresh()
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'gallery' }, () => {
        void refresh()
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'gallery_items' }, () => {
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

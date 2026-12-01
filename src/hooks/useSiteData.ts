import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { fetchManagementContacts, type ContactChannel } from '../lib/contacts'
import { fetchFacilities } from '../lib/facilities'
import { fetchGalleryItems } from '../lib/gallery'
import { supabase } from '../lib/supabase'
import type { FacilityRow, GalleryItem, ServiceRow, SiteSettings } from '../types'
import { isServiceActive, withNormalizedCategory } from '../utils/services'
import { emptySettings, mergeSettings } from '../utils/siteSettings'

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
    console.warn('[useSiteData] site_settings:', first.error.message)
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
    console.warn('[useSiteData] gallery_items:', galleryRes.error)
  }
  if (contactsRes.error) {
    console.warn('[useSiteData] contacts:', contactsRes.error)
  }

  const taggedServices =
    !servicesRes.error && Array.isArray(servicesRes.data)
      ? (servicesRes.data as ServiceRow[])
          .map(withNormalizedCategory)
          .filter((row) => isServiceActive(row))
          .filter((row) => {
            const cat = String(row.category ?? '').toLowerCase()
            return cat === 'service' || cat === 'services'
          })
      : []

  const allActiveServices =
    !servicesRes.error && Array.isArray(servicesRes.data)
      ? (servicesRes.data as ServiceRow[])
          .map(withNormalizedCategory)
          .filter((row) => isServiceActive(row))
      : []

  // Prefer explicitly tagged services; otherwise show every active services row from Supabase.
  const services = taggedServices.length > 0 ? taggedServices : allActiveServices

  return {
    settings,
    facilities: facilitiesRes.items,
    services,
    gallery: galleryRes.items,
    contacts: contactsRes.items,
  }
}

const emptyData = (): SiteData => ({
  settings: emptySettings(),
  facilities: [],
  services: [],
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

  // Fresh load on mount and every public route change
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
      .on('postgres_changes', { event: '*', schema: 'public', table: 'facilities' }, () => {
        void refresh()
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'services' }, () => {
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

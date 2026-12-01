import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/** Canonical project — used when env is missing or still a paste placeholder. */
const FALLBACK_URL = 'https://tmwyfiskcznbwxdlfsvat.supabase.co'
const FALLBACK_PUBLISHABLE_KEY = 'sb_publishable_0xhNbRPzH1NbQfTSA89-uA_MrYnOHfq'

function readEnv(name: string): string | undefined {
  const value = import.meta.env[name]
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

function resolveUrl(raw: string | undefined): string {
  if (!raw) return FALLBACK_URL
  if (/PASTE_YOUR_SUPABASE_URL_HERE|YOUR_PROJECT\.supabase\.co/i.test(raw)) {
    return FALLBACK_URL
  }
  // Migrate any stale previous project host to the current one
  if (/tmwyfskcznbwxdfsnvat\.supabase\.co/i.test(raw)) {
    return FALLBACK_URL
  }
  return raw.replace(/\/+$/, '')
}

function resolveKey(raw: string | undefined): string {
  if (!raw) return FALLBACK_PUBLISHABLE_KEY
  if (/your-anon|your-publishable|PASTE_YOUR/i.test(raw)) {
    return FALLBACK_PUBLISHABLE_KEY
  }
  return raw
}

/**
 * Shared Supabase connection for the public website and admin dashboard.
 * Prefers Vite env vars; falls back to the project URL + publishable key.
 */
export const SUPABASE_URL = resolveUrl(
  readEnv('VITE_SUPABASE_URL') ?? readEnv('NEXT_PUBLIC_SUPABASE_URL'),
)

export const SUPABASE_ANON_KEY = resolveKey(
  readEnv('VITE_SUPABASE_PUBLISHABLE_KEY') ??
    readEnv('VITE_SUPABASE_ANON_KEY') ??
    readEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY') ??
    readEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY'),
)

/** Always true when fallbacks are present — suppresses missing-env UI. */
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY)

export const supabase: SupabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
  global: {
    headers: {
      'Cache-Control': 'no-store',
    },
  },
  realtime: {
    params: {
      eventsPerSecond: 8,
    },
  },
})

/** Preferred public media bucket; `gallery` is tried as a fallback. */
export const MEDIA_BUCKET = 'images'
export const MEDIA_BUCKET_FALLBACK = 'gallery'

/** Legacy bucket name — kept for deleting older public URLs. */
export const LEGACY_MEDIA_BUCKET = 'media'

import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const FALLBACK_URL = 'https://tmwyfskcznbwxdfsnvat.supabase.co'
const FALLBACK_ANON_KEY = 'sb_publishable_0xhNbRPzH1NbQfTSA89-uA_MrYnOHfq'

function readEnv(name: string): string | undefined {
  const value = import.meta.env[name]
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

/** Vite env vars (preferred) with safe project fallbacks. */
export const SUPABASE_URL =
  readEnv('VITE_SUPABASE_URL') ??
  readEnv('NEXT_PUBLIC_SUPABASE_URL') ??
  FALLBACK_URL

export const SUPABASE_ANON_KEY =
  readEnv('VITE_SUPABASE_ANON_KEY') ??
  readEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY') ??
  FALLBACK_ANON_KEY

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error(
    '[supabase] Missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY. Uploads and live data will fail.',
  )
}

export const supabase: SupabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
  realtime: {
    params: {
      eventsPerSecond: 8,
    },
  },
})

/** Canonical public media bucket used by admin uploads. */
export const MEDIA_BUCKET = 'images'

/** Legacy bucket name — kept for deleting older public URLs. */
export const LEGACY_MEDIA_BUCKET = 'media'

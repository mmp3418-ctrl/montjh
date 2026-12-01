import type { Session, User } from '@supabase/supabase-js'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type FC,
  type ReactNode,
} from 'react'
import { supabase } from '../lib/supabase'

const LOCAL_ADMIN_USERNAME = 'admin'
const LOCAL_ADMIN_PASSWORD = '20262026'
const LOCAL_ADMIN_EMAIL = 'admin@gardencity.local'
const LOCAL_SESSION_KEY = 'garden-city-admin-local'

interface AuthContextValue {
  session: Session | null
  user: User | null
  /** True when either Supabase Auth or the local admin gate is active. */
  isAuthenticated: boolean
  loading: boolean
  signIn: (usernameOrEmail: string, password: string) => Promise<{ error: string | null }>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

interface AuthProviderProps {
  children: ReactNode
}

function readLocalAdminFlag(): boolean {
  try {
    return window.localStorage.getItem(LOCAL_SESSION_KEY) === '1'
  } catch {
    return false
  }
}

function writeLocalAdminFlag(active: boolean): void {
  try {
    if (active) window.localStorage.setItem(LOCAL_SESSION_KEY, '1')
    else window.localStorage.removeItem(LOCAL_SESSION_KEY)
  } catch {
    // ignore quota / private mode
  }
}

function resolveLoginEmail(usernameOrEmail: string): string {
  const trimmed = usernameOrEmail.trim()
  if (trimmed.toLowerCase() === LOCAL_ADMIN_USERNAME) return LOCAL_ADMIN_EMAIL
  return trimmed
}

export const AuthProvider: FC<AuthProviderProps> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null)
  const [localAdmin, setLocalAdmin] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    setLocalAdmin(readLocalAdminFlag())

    void supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return
      setSession(data.session)
      setLoading(false)
    })

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next)
      setLoading(false)
    })

    return () => {
      mounted = false
      subscription.subscription.unsubscribe()
    }
  }, [])

  const signIn = useCallback(async (usernameOrEmail: string, password: string) => {
    const identity = usernameOrEmail.trim()
    const pass = password
    const isLocalCreds =
      identity.toLowerCase() === LOCAL_ADMIN_USERNAME && pass === LOCAL_ADMIN_PASSWORD

    // Always honor the documented local admin credentials for dashboard access.
    if (isLocalCreds) {
      setLocalAdmin(true)
      writeLocalAdminFlag(true)
    }

    const email = resolveLoginEmail(identity)
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: pass,
    })

    // Local credentials are enough for UI access; Supabase Auth is best-effort
    // (uploads still work via anon storage policies when Auth user is absent).
    if (isLocalCreds) {
      return { error: null }
    }

    if (error) {
      return { error: error.message }
    }

    setLocalAdmin(false)
    writeLocalAdminFlag(false)
    return { error: null }
  }, [])

  const signOut = useCallback(async () => {
    setLocalAdmin(false)
    writeLocalAdminFlag(false)
    await supabase.auth.signOut()
  }, [])

  const isAuthenticated = Boolean(session) || localAdmin

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      isAuthenticated,
      loading,
      signIn,
      signOut,
    }),
    [session, isAuthenticated, loading, signIn, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

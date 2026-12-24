import { createContext, useContext, useState, useCallback, useMemo } from 'react'
import { ROLES, ROLE_LABELS } from '@/utils/constants'

const AuthContext = createContext(null)
const STORAGE_KEY = 'chl.auth'

// Demo profiles per role. Real auth is Google OAuth 2.0 via the Go backend,
// which will issue the session JWT; this only models the signed-in identity.
const DEMO_PROFILES = {
  [ROLES.ADMIN]: { name: 'Dr. Arjun Mehta', email: 'admin@chlurja.care' },
  [ROLES.NURSE]: { name: 'Priya Nair', email: 'priya.nair@chlurja.care' },
  [ROLES.STAFF]: { name: 'Ravi Kumar', email: 'ravi.kumar@chlurja.care' },
}

function readStored() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStored)

  const login = useCallback((role) => {
    const profile = DEMO_PROFILES[role] || DEMO_PROFILES[ROLES.NURSE]
    const next = { ...profile, role, roleLabel: ROLE_LABELS[role] }
    setUser(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Storage may be unavailable; session stays in memory.
    }
    return next
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    try {
      localStorage.removeItem(STORAGE_KEY)
      localStorage.removeItem('chl.token')
      localStorage.removeItem('chl.band.code')
    } catch {
      // Ignore.
    }
  }, [])

  // Convenience for the demo: switch role without signing out.
  const switchRole = useCallback(
    (role) => {
      login(role)
    },
    [login],
  )

  const value = useMemo(
    () => ({ user, role: user?.role || null, isAuthenticated: Boolean(user), login, logout, switchRole }),
    [user, login, logout, switchRole],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { api } from '../api/client'
import type { User } from '../api/types'

type AuthState = {
  user: User | null
  token: string | null
  loading: boolean
  login: (email: string, password: string) => Promise<User>
  register: (payload: {
    name: string
    email: string
    password: string
    password_confirmation: string
    role: 'candidate' | 'employer'
  }) => Promise<User>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

function consumeTokenFromHash(): string | null {
  if (typeof window === 'undefined') return null
  const hash = window.location.hash
  if (!hash.startsWith('#token=')) return null
  const raw = hash.slice('#token='.length)
  try {
    return decodeURIComponent(raw)
  } catch {
    return raw
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null
    const fromHash = consumeTokenFromHash()
    if (fromHash) {
      localStorage.setItem('plateau_token', fromHash)
      window.history.replaceState(null, '', window.location.pathname + window.location.search)
      return fromHash
    }
    return localStorage.getItem('plateau_token')
  })
  const [loading, setLoading] = useState(true)

  const refreshUser = useCallback(async () => {
    const t = localStorage.getItem('plateau_token')
    if (!t) {
      setUser(null)
      setToken(null)
      setLoading(false)
      return
    }
    setToken(t)
    try {
      const res = await api.get<{ data: User }>('/auth/user')
      setUser(res.data.data)
    } catch {
      localStorage.removeItem('plateau_token')
      setToken(null)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refreshUser()
  }, [refreshUser])

  const login = useCallback(async (email: string, password: string) => {
    const { data } = await api.post<{ user: User; token: string }>('/auth/login', { email, password })
    localStorage.setItem('plateau_token', data.token)
    setToken(data.token)
    setUser(data.user)
    return data.user
  }, [])

  const register = useCallback(
    async (payload: {
      name: string
      email: string
      password: string
      password_confirmation: string
      role: 'candidate' | 'employer'
    }) => {
      const { data } = await api.post<{ user: User; token: string }>('/auth/register', payload)
      localStorage.setItem('plateau_token', data.token)
      setToken(data.token)
      setUser(data.user)
      return data.user
    },
    [],
  )

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout')
    } catch {
      /* ignore */
    }
    localStorage.removeItem('plateau_token')
    setToken(null)
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, token, loading, login, register, logout, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth outside AuthProvider')
  return ctx
}

export function usePrimaryRole(user: User | null): string | null {
  if (!user?.roles?.length) return null
  const r = user.roles[0]
  return typeof r === 'string' ? r : (r as { name: string }).name
}

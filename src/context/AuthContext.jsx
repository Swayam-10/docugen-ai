import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { api, setToken, getToken } from '../lib/api'

const AuthContext = createContext(null)
const SESSION_KEY = 'docugen_session_v1'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY))
    } catch {
      return null
    }
  })
  const [loading, setLoading] = useState(true)

  // Verify JWT session on initial load
  useEffect(() => {
    async function checkAuth() {
      const token = getToken()
      if (!token) {
        setLoading(false)
        return
      }

      try {
        const data = await api.get('/auth/me')
        if (data.user) {
          setUser(data.user)
          localStorage.setItem(SESSION_KEY, JSON.stringify(data.user))
        }
      } catch (err) {
        console.warn('Session verification failed, resetting token')
        setToken(null)
        localStorage.removeItem(SESSION_KEY)
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [])

  const signup = useCallback(async ({ name, email, password }) => {
    try {
      const data = await api.post('/auth/signup', { name, email, password })
      if (data.token) setToken(data.token)
      if (data.user) {
        setUser(data.user)
        localStorage.setItem(SESSION_KEY, JSON.stringify(data.user))
      }
      return { ok: true }
    } catch (err) {
      return { ok: false, error: err.message || 'Signup failed' }
    }
  }, [])

  const login = useCallback(async ({ email, password }) => {
    try {
      const data = await api.post('/auth/login', { email, password })
      if (data.token) setToken(data.token)
      if (data.user) {
        setUser(data.user)
        localStorage.setItem(SESSION_KEY, JSON.stringify(data.user))
      }
      return { ok: true }
    } catch (err) {
      return { ok: false, error: err.message || 'Login failed' }
    }
  }, [])

  const logout = useCallback(() => {
    setToken(null)
    localStorage.removeItem(SESSION_KEY)
    setUser(null)
  }, [])

  const updateProfile = useCallback(async (patch) => {
    try {
      const data = await api.put('/auth/profile', patch)
      if (data.user) {
        setUser((prev) => {
          const next = { ...prev, ...data.user }
          localStorage.setItem(SESSION_KEY, JSON.stringify(next))
          return next
        })
      }
    } catch (err) {
      console.error('Failed to update profile:', err.message)
    }
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, signup, login, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { authService } from '../services/authService'
import { clearSession, getToken, saveSession } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('fiecfy_user') || 'null') } catch { return null }
  })
  const [loading, setLoading] = useState(Boolean(getToken()))

  useEffect(() => {
    let active = true
    async function validateSession() {
      if (!getToken()) { setLoading(false); return }
      try {
        const response = await authService.me()
        if (active) {
          const currentUser = response?.data || response
          setUser(currentUser)
          localStorage.setItem('fiecfy_user', JSON.stringify(currentUser))
        }
      } catch {
        clearSession()
        if (active) setUser(null)
      } finally {
        if (active) setLoading(false)
      }
    }
    validateSession()
    return () => { active = false }
  }, [])

  const register = useCallback(async (name, email, password, passwordConfirmation) => {
    const response = await authService.register(name, email, password, passwordConfirmation)
    if (!response?.token) throw new Error('A API não retornou o token de autenticação.')
    const currentUser = response.user?.data || response.user
    saveSession(response.token, currentUser)
    setUser(currentUser)
    return currentUser
  }, [])

  const login = useCallback(async (email, password) => {
    const response = await authService.login(email, password)
    if (!response?.token) throw new Error('A API não retornou o token de autenticação.')
    const currentUser = response.user?.data || response.user
    saveSession(response.token, currentUser)
    setUser(currentUser)
    return currentUser
  }, [])

  const logout = useCallback(async () => {
    try { await authService.logout() } finally { clearSession(); setUser(null) }
  }, [])

  const value = useMemo(() => ({ user, loading, isAuthenticated: Boolean(user && getToken()), login, register, logout }), [user, loading, login, register, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth deve ser utilizado dentro de AuthProvider.')
  return context
}

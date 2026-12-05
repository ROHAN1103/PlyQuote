import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authApi } from '../services/api'

const Ctx = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]     = useState(null)
  const [loading, setLoad]  = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('arav_token')
    if (token) {
      authApi.me().then(setUser).catch(() => localStorage.removeItem('arav_token')).finally(() => setLoad(false))
    } else { setLoad(false) }
  }, [])

  const login = useCallback(async (email, password) => {
    const { access_token } = await authApi.login(email, password)
    localStorage.setItem('arav_token', access_token)
    const me = await authApi.me()
    setUser(me); return me
  }, [])

  const logout = useCallback(() => { localStorage.removeItem('arav_token'); setUser(null) }, [])

  return <Ctx.Provider value={{ user, loading, login, logout }}>{children}</Ctx.Provider>
}

export const useAuth = () => useContext(Ctx)

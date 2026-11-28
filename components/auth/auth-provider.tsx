'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import useSWR, { useSWRConfig } from 'swr'
import { api, ApiError, clearToken, getToken, setToken, type Account } from '@/lib/api'

type AuthStatus = 'loading' | 'authed' | 'anon'

type AuthContextValue = {
  status: AuthStatus
  user: Account | null
  login: (email: string, password: string) => Promise<void>
  register: (input: { username: string; email: string; password: string; display_name?: string }) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { mutate: mutateAll } = useSWRConfig()
  // undefined until localStorage has been read on the client
  const [token, setTokenState] = useState<string | null | undefined>(undefined)

  useEffect(() => setTokenState(getToken()), [])

  const { data: user, error } = useSWR(token ? ['auth/me', token] : null, () => api.me(), {
    shouldRetryOnError: false,
    revalidateOnFocus: false,
  })

  useEffect(() => {
    if (error instanceof ApiError && error.status === 401) {
      clearToken()
      setTokenState(null)
    }
  }, [error])

  const start = useCallback((accessToken: string) => {
    setToken(accessToken)
    setTokenState(accessToken)
  }, [])

  const login = useCallback<AuthContextValue['login']>(
    async (email, password) => start((await api.login({ email, password })).access_token),
    [start],
  )

  const register = useCallback<AuthContextValue['register']>(
    async (input) => start((await api.register(input)).access_token),
    [start],
  )

  const logout = useCallback(async () => {
    try {
      await api.logout()
    } catch {
      // The token is dropped locally either way.
    }
    clearToken()
    setTokenState(null)
    await mutateAll(() => true, undefined, { revalidate: false })
  }, [mutateAll])

  const status: AuthStatus = token === undefined ? 'loading' : token === null ? 'anon' : user ? 'authed' : error ? 'anon' : 'loading'

  const value = useMemo<AuthContextValue>(
    () => ({ status, user: user ?? null, login, register, logout }),
    [status, user, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}

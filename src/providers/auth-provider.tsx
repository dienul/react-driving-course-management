import {
  type PropsWithChildren,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'

import { queryClient } from '@/app/query-client'
import { ACCESS_TOKEN_STORAGE_KEY, AUTH_UNAUTHORIZED_EVENT } from '@/constants/auth'
import { authApi } from '@/features/auth/api/auth-api'
import type {
  AuthenticatedUser,
  LoginRequest,
} from '@/features/auth/types/auth'
import { subscribeToAuthEvent } from '@/lib/auth-events'
import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from '@/lib/auth-storage'
import { authKeys } from '@/lib/query-keys'
import { AuthContext } from '@/providers/auth-context'

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AuthenticatedUser | null>(null)
  const [isLoading, setIsLoading] = useState(() => Boolean(getAccessToken()))

  const clearSession = useCallback(() => {
    clearAccessToken()
    queryClient.clear()
    setUser(null)
    setIsLoading(false)
  }, [])

  useEffect(() => {
    return subscribeToAuthEvent(AUTH_UNAUTHORIZED_EVENT, clearSession)
  }, [clearSession])

  useEffect(() => {
    if (!getAccessToken()) {
      return
    }

    let isActive = true

    void queryClient
      .fetchQuery({
        queryKey: authKeys.currentUser(),
        queryFn: authApi.getCurrentUser,
        staleTime: 0,
      })
      .then((authenticatedUser) => {
        if (isActive) {
          setUser(authenticatedUser)
        }
      })
      .catch(() => {
        if (isActive) {
          clearSession()
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false)
        }
      })

    return () => {
      isActive = false
    }
  }, [clearSession])

  useEffect(() => {
    function handleStorageChange(event: StorageEvent) {
      if (event.key === ACCESS_TOKEN_STORAGE_KEY && !event.newValue) {
        clearSession()
      }
    }

    window.addEventListener('storage', handleStorageChange)

    return () => {
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [clearSession])

  const login = useCallback(async (credentials: LoginRequest) => {
    const loginData = await authApi.login(credentials)

    setAccessToken(loginData.token)
    queryClient.removeQueries({ queryKey: authKeys.currentUser() })

    try {
      const authenticatedUser = await queryClient.fetchQuery({
        queryKey: authKeys.currentUser(),
        queryFn: authApi.getCurrentUser,
        staleTime: 0,
      })

      setUser(authenticatedUser)

      return authenticatedUser
    } catch (error) {
      clearAccessToken()
      queryClient.clear()
      setUser(null)

      throw error
    }
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      logout: clearSession,
    }),
    [clearSession, isLoading, login, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

import axios from 'axios'

import { queryClient } from '@/app/query-client'
import {
  dispatchForbiddenEvent,
  dispatchUnauthorizedEvent,
} from '@/lib/auth-events'
import { clearAccessToken, getAccessToken } from '@/lib/auth-storage'

const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL
const useDevelopmentProxy =
  import.meta.env.DEV &&
  /^https?:\/\//.test(configuredApiBaseUrl ?? '')

export const api = axios.create({
  baseURL: useDevelopmentProxy ? undefined : configuredApiBaseUrl,
  timeout: 15_000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = getAccessToken()

  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }

  return config
})

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (!axios.isAxiosError(error)) {
      return Promise.reject(error)
    }

    const requestUrl = error.config?.url?.split('?')[0] ?? ''
    const isPublicAuthRequest =
      requestUrl.endsWith('/api/users/login') ||
      requestUrl.endsWith('/api/users/register')

    if (error.response?.status === 401 && !isPublicAuthRequest) {
      const hadToken = Boolean(getAccessToken())

      clearAccessToken()
      queryClient.clear()

      if (hadToken) {
        dispatchUnauthorizedEvent()
      }
    }

    if (
      error.response?.status === 403 &&
      !isPublicAuthRequest &&
      getAccessToken()
    ) {
      dispatchForbiddenEvent()
    }

    return Promise.reject(error)
  },
)

import { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { queryClient } from '@/app/query-client'
import { AUTH_FORBIDDEN_EVENT, AUTH_UNAUTHORIZED_EVENT } from '@/constants/auth'
import { api } from '@/lib/api'
import { subscribeToAuthEvent } from '@/lib/auth-events'
import { getAccessToken, setAccessToken } from '@/lib/auth-storage'
import type { ApiErrorResponse } from '@/types/api'

function rejectedRequest(status: number, url: string) {
  return api.get(url, {
    adapter: (config) => {
      const response: AxiosResponse<ApiErrorResponse> = {
        config,
        data: { success: false, message: 'request failed' },
        headers: {},
        status,
        statusText: 'Error',
      }

      return Promise.reject(
        new AxiosError(
          'Request failed',
          'ERR_BAD_RESPONSE',
          config as InternalAxiosRequestConfig,
          undefined,
          response,
        ),
      )
    },
  })
}

afterEach(() => {
  queryClient.clear()
})

describe('API authentication interceptors', () => {
  it('menambahkan Bearer token pada request privat', async () => {
    setAccessToken('secure-token')
    let authorization = ''

    await api.get('/api/v1/auth/me', {
      adapter: (config) => {
        authorization = config.headers.get('Authorization')?.toString() ?? ''
        return Promise.resolve({
          config,
          data: { success: true, message: 'success', data: null },
          headers: {},
          status: 200,
          statusText: 'OK',
        })
      },
    })

    expect(authorization).toBe('Bearer secure-token')
  })

  it('membersihkan sesi/cache dan mengirim event unauthorized pada 401 privat', async () => {
    setAccessToken('expired-token')
    queryClient.setQueryData(['private'], { secret: true })
    const listener = vi.fn()
    const unsubscribe = subscribeToAuthEvent(AUTH_UNAUTHORIZED_EVENT, listener)

    await expect(rejectedRequest(401, '/api/v1/student/enrollments')).rejects.toBeInstanceOf(
      AxiosError,
    )

    expect(getAccessToken()).toBeNull()
    expect(queryClient.getQueryData(['private'])).toBeUndefined()
    expect(listener).toHaveBeenCalledOnce()
    unsubscribe()
  })

  it('tidak menghapus token atau mengirim event untuk 401 endpoint login publik', async () => {
    setAccessToken('existing-token')
    const listener = vi.fn()
    const unsubscribe = subscribeToAuthEvent(AUTH_UNAUTHORIZED_EVENT, listener)

    await expect(rejectedRequest(401, '/api/users/login')).rejects.toBeInstanceOf(
      AxiosError,
    )

    expect(getAccessToken()).toBe('existing-token')
    expect(listener).not.toHaveBeenCalled()
    unsubscribe()
  })

  it('mengirim event forbidden pada 403 privat tanpa menghapus token', async () => {
    setAccessToken('valid-token')
    const listener = vi.fn()
    const unsubscribe = subscribeToAuthEvent(AUTH_FORBIDDEN_EVENT, listener)

    await expect(rejectedRequest(403, '/api/v1/admin/students')).rejects.toBeInstanceOf(
      AxiosError,
    )

    expect(getAccessToken()).toBe('valid-token')
    expect(listener).toHaveBeenCalledOnce()
    unsubscribe()
  })
})


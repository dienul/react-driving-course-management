import { useEffect } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router'
import { toast } from 'sonner'

import { AUTH_FORBIDDEN_EVENT, AUTH_UNAUTHORIZED_EVENT } from '@/constants/auth'
import { publicRoutes } from '@/constants/routes'
import { subscribeToAuthEvent } from '@/lib/auth-events'

export function SessionRoute() {
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    return subscribeToAuthEvent(AUTH_UNAUTHORIZED_EVENT, () => {
      if (location.pathname !== publicRoutes.login) {
        toast.error('Sesi Anda telah berakhir. Silakan masuk kembali.')
        void navigate(publicRoutes.login, { replace: true })
      }
    })
  }, [location.pathname, navigate])

  useEffect(() => {
    return subscribeToAuthEvent(AUTH_FORBIDDEN_EVENT, () => {
      if (location.pathname !== publicRoutes.forbidden) {
        void navigate(publicRoutes.forbidden, {
          replace: true,
          state: { from: location.pathname },
        })
      }
    })
  }, [location.pathname, navigate])

  useEffect(() => {
    let wasOffline = !navigator.onLine

    function announceOffline() {
      wasOffline = true
      toast.warning('Koneksi internet terputus. Periksa jaringan Anda.', {
        id: 'network-status',
        duration: Infinity,
      })
    }

    function announceOnline() {
      if (!wasOffline) return
      wasOffline = false
      toast.success('Koneksi internet kembali tersedia.', { id: 'network-status' })
    }

    if (wasOffline) announceOffline()
    window.addEventListener('offline', announceOffline)
    window.addEventListener('online', announceOnline)

    return () => {
      window.removeEventListener('offline', announceOffline)
      window.removeEventListener('online', announceOnline)
    }
  }, [])

  return <Outlet />
}

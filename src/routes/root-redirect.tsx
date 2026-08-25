import { Navigate } from 'react-router'

import { AppLoadingScreen } from '@/components/shared/app-loading-screen'
import { getDashboardRoute, publicRoutes } from '@/constants/routes'
import { useAuth } from '@/hooks/use-auth'

export function RootRedirect() {
  const { isLoading, user } = useAuth()

  if (isLoading) {
    return <AppLoadingScreen />
  }

  return (
    <Navigate
      to={user ? getDashboardRoute(user.role) : publicRoutes.login}
      replace
    />
  )
}

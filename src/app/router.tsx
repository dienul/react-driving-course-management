import { createBrowserRouter, Navigate } from 'react-router'

import { portalRouteGroups } from '@/app/portal-routes'
import { ErrorScreen } from '@/components/shared/error-screen'
import { RouteErrorBoundary } from '@/components/shared/route-error-boundary'
import { publicRoutes } from '@/constants/routes'
import { LoginPage } from '@/features/auth/pages/login-page'
import { RegisterPage } from '@/features/auth/pages/register-page'
import { GuestRoute } from '@/routes/guest-route'
import { ProtectedRoute } from '@/routes/protected-route'
import { RootRedirect } from '@/routes/root-redirect'
import { SessionRoute } from '@/routes/session-route'

export const router = createBrowserRouter([
  {
    path: publicRoutes.home,
    element: <SessionRoute />,
    errorElement: <RouteErrorBoundary />,
    children: [
      {
        index: true,
        element: <RootRedirect />,
      },
      {
        element: <GuestRoute />,
        children: [
          {
            path: publicRoutes.login,
            element: <LoginPage />,
          },
          {
            path: publicRoutes.register,
            element: <RegisterPage />,
          },
        ],
      },
      {
        path: publicRoutes.forbidden,
        element: <ErrorScreen variant="forbidden" />,
      },
      {
        path: publicRoutes.notFound,
        element: <ErrorScreen variant="not-found" />,
      },
      {
        element: <ProtectedRoute />,
        children: portalRouteGroups,
      },
      {
        path: '*',
        element: <Navigate to={publicRoutes.notFound} replace />,
      },
    ],
  },
])

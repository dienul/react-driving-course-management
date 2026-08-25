import { createBrowserRouter, Navigate } from 'react-router'

import { ErrorScreen } from '@/components/shared/error-screen'
import { RouteErrorBoundary } from '@/components/shared/route-error-boundary'
import { portalRoutes, publicRoutes } from '@/constants/routes'
import { LoginPage } from '@/features/auth/pages/login-page'
import { RegisterPage } from '@/features/auth/pages/register-page'
import { RoleDashboardPlaceholderPage } from '@/features/auth/pages/role-dashboard-placeholder-page'
import { GuestRoute } from '@/routes/guest-route'
import { ProtectedRoute } from '@/routes/protected-route'
import { RoleRoute } from '@/routes/role-route'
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
        children: [
          {
            element: <RoleRoute allowedRoles={['STUDENT']} />,
            children: [
              {
                path: portalRoutes.STUDENT,
                element: <RoleDashboardPlaceholderPage />,
              },
            ],
          },
          {
            element: <RoleRoute allowedRoles={['TRAINER']} />,
            children: [
              {
                path: portalRoutes.TRAINER,
                element: <RoleDashboardPlaceholderPage />,
              },
            ],
          },
          {
            element: <RoleRoute allowedRoles={['ADMIN']} />,
            children: [
              {
                path: portalRoutes.ADMIN,
                element: <RoleDashboardPlaceholderPage />,
              },
            ],
          },
        ],
      },
      {
        path: '*',
        element: <Navigate to={publicRoutes.notFound} replace />,
      },
    ],
  },
])

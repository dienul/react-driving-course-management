import {
  BadgeCheckIcon,
  CircleUserRoundIcon,
  FileTextIcon,
  PackageIcon,
} from 'lucide-react'
import { Navigate, type RouteObject } from 'react-router'

import { AdminLayout } from '@/components/layout/admin-layout'
import { StudentLayout } from '@/components/layout/student-layout'
import { TrainerLayout } from '@/components/layout/trainer-layout'
import { PortalPlaceholderPage } from '@/components/shared/portal-placeholder-page'
import {
  adminFinanceItems,
  adminMoreItems,
  adminOperationsItems,
  adminPeopleItems,
  studentNavigation,
  trainerNavigation,
} from '@/constants/navigation'
import {
  adminRoutes,
  studentRoutes,
  trainerRoutes,
} from '@/constants/routes'
import { AdminDashboardPage } from '@/features/admin/pages/admin-dashboard-page'
import { AdminGroupPage } from '@/features/admin/pages/admin-group-page'
import { StudentDashboardPage } from '@/features/student/pages/student-dashboard-page'
import { TrainerDashboardPage } from '@/features/trainer/pages/trainer-dashboard-page'
import { RoleRoute } from '@/routes/role-route'
import type { NavigationItem } from '@/types/navigation'

function createPlaceholderRoute(item: NavigationItem): RouteObject {
  const path = item.path.split('/').filter(Boolean).at(-1)

  return {
    path,
    element: (
      <PortalPlaceholderPage
        title={item.label}
        description={item.description ?? 'Area portal ini siap digunakan.'}
        icon={item.icon}
      />
    ),
  }
}

const studentSectionItems: NavigationItem[] = [
  ...studentNavigation.mobileItems.slice(1),
  {
    label: 'Paket Kursus',
    path: studentRoutes.packages,
    icon: PackageIcon,
    description: 'Pilih paket belajar mengemudi yang sesuai kebutuhan Anda.',
  },
  {
    label: 'Invoice',
    path: studentRoutes.invoices,
    icon: FileTextIcon,
    description: 'Lihat dokumen pembayaran course Anda.',
  },
  {
    label: 'Sertifikat',
    path: studentRoutes.certificates,
    icon: BadgeCheckIcon,
    description: 'Temukan sertifikat kursus yang sudah diterbitkan.',
  },
]

const trainerSectionItems: NavigationItem[] = [
  ...trainerNavigation.mobileItems.slice(1),
]

const adminSectionItems: NavigationItem[] = [
  ...adminPeopleItems,
  ...adminOperationsItems,
  ...adminFinanceItems,
  ...adminMoreItems,
]

export const portalRouteGroups: RouteObject[] = [
  {
    element: <RoleRoute allowedRoles={['STUDENT']} />,
    children: [
      {
        path: '/student',
        element: <StudentLayout />,
        children: [
          {
            index: true,
            element: <Navigate to={studentRoutes.dashboard} replace />,
          },
          {
            path: 'dashboard',
            element: <StudentDashboardPage />,
          },
          ...studentSectionItems.map(createPlaceholderRoute),
        ],
      },
    ],
  },
  {
    element: <RoleRoute allowedRoles={['TRAINER']} />,
    children: [
      {
        path: '/trainer',
        element: <TrainerLayout />,
        children: [
          {
            index: true,
            element: <Navigate to={trainerRoutes.dashboard} replace />,
          },
          {
            path: 'dashboard',
            element: <TrainerDashboardPage />,
          },
          ...trainerSectionItems.map(createPlaceholderRoute),
        ],
      },
    ],
  },
  {
    element: <RoleRoute allowedRoles={['ADMIN']} />,
    children: [
      {
        path: '/admin',
        element: <AdminLayout />,
        children: [
          {
            index: true,
            element: <Navigate to={adminRoutes.dashboard} replace />,
          },
          {
            path: 'dashboard',
            element: <AdminDashboardPage />,
          },
          {
            path: 'people',
            element: <AdminGroupPage group="people" />,
          },
          {
            path: 'operations',
            element: <AdminGroupPage group="operations" />,
          },
          {
            path: 'finance',
            element: <AdminGroupPage group="finance" />,
          },
          {
            path: 'more',
            element: <AdminGroupPage group="more" />,
          },
          ...adminSectionItems.map((item) =>
            createPlaceholderRoute({
              ...item,
              icon:
                item.path === adminRoutes.profile
                  ? CircleUserRoundIcon
                  : item.icon,
            }),
          ),
        ],
      },
    ],
  },
]

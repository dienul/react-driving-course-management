import { CircleUserRoundIcon } from 'lucide-react'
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
  trainerNavigation,
} from '@/constants/navigation'
import {
  adminRoutes,
  studentRoutes,
  trainerRoutes,
} from '@/constants/routes'
import { AdminAvailabilityDetailPage } from '@/features/admin/pages/admin-availability-detail-page'
import { AdminAvailabilityPage } from '@/features/admin/pages/admin-availability-page'
import { AdminCertificateDetailPage } from '@/features/admin/pages/admin-certificate-detail-page'
import { AdminCertificatesPage } from '@/features/admin/pages/admin-certificates-page'
import { AdminCurriculumPage } from '@/features/admin/pages/admin-curriculum-page'
import { AdminDashboardPage } from '@/features/admin/pages/admin-dashboard-page'
import { AdminEnrollmentDetailPage } from '@/features/admin/pages/admin-enrollment-detail-page'
import { AdminEnrollmentsPage } from '@/features/admin/pages/admin-enrollments-page'
import { AdminGroupPage } from '@/features/admin/pages/admin-group-page'
import { AdminInvoiceDetailPage } from '@/features/admin/pages/admin-invoice-detail-page'
import { AdminInvoicesPage } from '@/features/admin/pages/admin-invoices-page'
import { AdminPackagesPage } from '@/features/admin/pages/admin-packages-page'
import { AdminPaymentDetailPage } from '@/features/admin/pages/admin-payment-detail-page'
import { AdminPaymentsPage } from '@/features/admin/pages/admin-payments-page'
import { AdminRescheduleSessionPage } from '@/features/admin/pages/admin-reschedule-session-page'
import { AdminReviewsPage } from '@/features/admin/pages/admin-reviews-page'
import { AdminStudentDetailPage } from '@/features/admin/pages/admin-student-detail-page'
import { AdminStudentsPage } from '@/features/admin/pages/admin-students-page'
import { AdminTrainerDetailPage } from '@/features/admin/pages/admin-trainer-detail-page'
import {
  AdminCreateTrainerPage,
  AdminEditTrainerPage,
} from '@/features/admin/pages/admin-trainer-form-page'
import { AdminTrainersPage } from '@/features/admin/pages/admin-trainers-page'
import { AdminTrainingSessionDetailPage } from '@/features/admin/pages/admin-training-session-detail-page'
import { AdminTrainingSessionsPage } from '@/features/admin/pages/admin-training-sessions-page'
import { CertificateDetailPage } from '@/features/student/pages/certificate-detail-page'
import { CertificateListPage } from '@/features/student/pages/certificate-list-page'
import { CheckoutPage } from '@/features/student/pages/checkout-page'
import { InvoiceDetailPage } from '@/features/student/pages/invoice-detail-page'
import { InvoiceListPage } from '@/features/student/pages/invoice-list-page'
import { PackageDetailPage } from '@/features/student/pages/package-detail-page'
import { PackageListPage } from '@/features/student/pages/package-list-page'
import { PaymentPage } from '@/features/student/pages/payment-page'
import { PaymentSuccessPage } from '@/features/student/pages/payment-success-page'
import { RescheduleSessionPage } from '@/features/student/pages/reschedule-session-page'
import { StudentCoursePage } from '@/features/student/pages/student-course-page'
import { StudentDashboardPage } from '@/features/student/pages/student-dashboard-page'
import { StudentProfilePage } from '@/features/student/pages/student-profile-page'
import { StudentProgressHistoryPage } from '@/features/student/pages/student-progress-history-page'
import { StudentProgressPage } from '@/features/student/pages/student-progress-page'
import { StudentSchedulePage } from '@/features/student/pages/student-schedule-page'
import { TrainingSessionDetailPage } from '@/features/student/pages/training-session-detail-page'
import { CreateAvailabilityPage } from '@/features/trainer/pages/create-availability-page'
import { EditAvailabilityPage } from '@/features/trainer/pages/edit-availability-page'
import { TrainerAvailabilityPage } from '@/features/trainer/pages/trainer-availability-page'
import { TrainerDashboardPage } from '@/features/trainer/pages/trainer-dashboard-page'
import { TrainerProfilePage } from '@/features/trainer/pages/trainer-profile-page'
import { TrainerReviewsPage } from '@/features/trainer/pages/trainer-reviews-page'
import { TrainerSchedulePage } from '@/features/trainer/pages/trainer-schedule-page'
import { TrainerStudentProgressPage } from '@/features/trainer/pages/trainer-student-progress-page'
import { TrainerTrainingSessionPage } from '@/features/trainer/pages/trainer-training-session-page'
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

const trainerSectionItems: NavigationItem[] = [
  ...trainerNavigation.mobileItems
    .slice(1)
    .filter(
      (item) =>
        item.path !== trainerRoutes.availability &&
        item.path !== trainerRoutes.profile &&
        item.path !== trainerRoutes.schedule &&
        item.path !== trainerRoutes.reviews,
    ),
]

const adminSectionItems: NavigationItem[] = [
  ...adminPeopleItems,
  ...adminOperationsItems,
  ...adminFinanceItems,
  ...adminMoreItems,
].filter(
  (item) =>
    ![
      adminRoutes.students,
      adminRoutes.trainers,
      adminRoutes.packages,
      adminRoutes.curriculum,
      adminRoutes.availability,
      adminRoutes.trainingSessions,
      adminRoutes.enrollments,
      adminRoutes.payments,
      adminRoutes.invoices,
      adminRoutes.reviews,
      adminRoutes.certificates,
    ].some((path) => path === item.path),
)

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
          {
            path: 'schedule',
            element: <StudentSchedulePage />,
          },
          {
            path: 'training-sessions/:id',
            element: <TrainingSessionDetailPage />,
          },
          {
            path: 'training-sessions/:id/reschedule',
            element: <RescheduleSessionPage />,
          },
          {
            path: 'progress',
            element: <StudentProgressPage />,
          },
          {
            path: 'progress/history',
            element: <StudentProgressHistoryPage />,
          },
          {
            path: 'course',
            element: <StudentCoursePage />,
          },
          {
            path: 'packages',
            element: <PackageListPage />,
          },
          {
            path: 'packages/:id',
            element: <PackageDetailPage />,
          },
          {
            path: 'checkout',
            element: <CheckoutPage />,
          },
          {
            path: 'payments/:id',
            element: <PaymentPage />,
          },
          {
            path: 'payments/:id/success',
            element: <PaymentSuccessPage />,
          },
          {
            path: 'invoices',
            element: <InvoiceListPage />,
          },
          {
            path: 'invoices/:id',
            element: <InvoiceDetailPage />,
          },
          {
            path: 'certificates',
            element: <CertificateListPage />,
          },
          {
            path: 'certificates/:id',
            element: <CertificateDetailPage />,
          },
          {
            path: 'profile',
            element: <StudentProfilePage />,
          },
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
          {
            path: 'schedule',
            element: <TrainerSchedulePage />,
          },
          {
            path: 'training-sessions/:id',
            element: <TrainerTrainingSessionPage />,
          },
          {
            path: 'training-sessions/:id/student-progress',
            element: <TrainerStudentProgressPage />,
          },
          {
            path: 'reviews',
            element: <TrainerReviewsPage />,
          },
          {
            path: 'availability',
            element: <TrainerAvailabilityPage />,
          },
          {
            path: 'availability/create',
            element: <CreateAvailabilityPage />,
          },
          {
            path: 'availability/:id/edit',
            element: <EditAvailabilityPage />,
          },
          {
            path: 'profile',
            element: <TrainerProfilePage />,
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
            path: 'students',
            element: <AdminStudentsPage />,
          },
          {
            path: 'students/:id',
            element: <AdminStudentDetailPage />,
          },
          {
            path: 'trainers',
            element: <AdminTrainersPage />,
          },
          {
            path: 'trainers/create',
            element: <AdminCreateTrainerPage />,
          },
          {
            path: 'trainers/:id',
            element: <AdminTrainerDetailPage />,
          },
          {
            path: 'trainers/:id/edit',
            element: <AdminEditTrainerPage />,
          },
          {
            path: 'packages',
            element: <AdminPackagesPage />,
          },
          {
            path: 'curriculum',
            element: <AdminCurriculumPage />,
          },
          {
            path: 'availability',
            element: <AdminAvailabilityPage />,
          },
          {
            path: 'availability/:id',
            element: <AdminAvailabilityDetailPage />,
          },
          {
            path: 'training-sessions',
            element: <AdminTrainingSessionsPage />,
          },
          {
            path: 'training-sessions/:id',
            element: <AdminTrainingSessionDetailPage />,
          },
          {
            path: 'training-sessions/:id/reschedule',
            element: <AdminRescheduleSessionPage />,
          },
          {
            path: 'enrollments',
            element: <AdminEnrollmentsPage />,
          },
          {
            path: 'enrollments/:id',
            element: <AdminEnrollmentDetailPage />,
          },
          {
            path: 'payments',
            element: <AdminPaymentsPage />,
          },
          {
            path: 'payments/:id',
            element: <AdminPaymentDetailPage />,
          },
          {
            path: 'invoices',
            element: <AdminInvoicesPage />,
          },
          {
            path: 'invoices/:id',
            element: <AdminInvoiceDetailPage />,
          },
          {
            path: 'reviews',
            element: <AdminReviewsPage />,
          },
          {
            path: 'certificates',
            element: <AdminCertificatesPage />,
          },
          {
            path: 'certificates/:id',
            element: <AdminCertificateDetailPage />,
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

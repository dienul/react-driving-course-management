import type { UserRole } from '@/types/common'

export const publicRoutes = {
  home: '/',
  login: '/login',
  register: '/register',
  forbidden: '/403',
  notFound: '/404',
} as const

export const studentRoutes = {
  dashboard: '/student/dashboard',
  schedule: '/student/schedule',
  trainingSessions: '/student/training-sessions',
  course: '/student/course',
  progress: '/student/progress',
  progressHistory: '/student/progress/history',
  profile: '/student/profile',
  packages: '/student/packages',
  checkout: '/student/checkout',
  payments: '/student/payments',
  invoices: '/student/invoices',
  certificates: '/student/certificates',
} as const

export function getStudentPackageRoute(id: number) {
  return `${studentRoutes.packages}/${id}`
}

export function getStudentPaymentRoute(id: number) {
  return `${studentRoutes.payments}/${id}`
}

export function getStudentPaymentSuccessRoute(id: number) {
  return `${getStudentPaymentRoute(id)}/success`
}

export function getStudentInvoiceRoute(id: number) {
  return `${studentRoutes.invoices}/${id}`
}

export function getStudentCertificateRoute(id: number) {
  return `${studentRoutes.certificates}/${id}`
}

export function getStudentTrainingSessionRoute(id: number) {
  return `${studentRoutes.trainingSessions}/${id}`
}

export function getStudentTrainingSessionRescheduleRoute(id: number) {
  return `${getStudentTrainingSessionRoute(id)}/reschedule`
}

export const trainerRoutes = {
  dashboard: '/trainer/dashboard',
  schedule: '/trainer/schedule',
  trainingSessions: '/trainer/training-sessions',
  availability: '/trainer/availability',
  availabilityCreate: '/trainer/availability/create',
  reviews: '/trainer/reviews',
  profile: '/trainer/profile',
} as const

export function getTrainerAvailabilityEditRoute(id: number) {
  return `${trainerRoutes.availability}/${id}/edit`
}

export function getTrainerTrainingSessionRoute(id: number) {
  return `${trainerRoutes.trainingSessions}/${id}`
}

export function getTrainerStudentProgressRoute(id: number) {
  return `${getTrainerTrainingSessionRoute(id)}/student-progress`
}

export const adminRoutes = {
  dashboard: '/admin/dashboard',
  people: '/admin/people',
  operations: '/admin/operations',
  finance: '/admin/finance',
  more: '/admin/more',
  students: '/admin/students',
  trainers: '/admin/trainers',
  trainerCreate: '/admin/trainers/create',
  packages: '/admin/packages',
  curriculum: '/admin/curriculum',
  availability: '/admin/availability',
  trainingSessions: '/admin/training-sessions',
  enrollments: '/admin/enrollments',
  payments: '/admin/payments',
  invoices: '/admin/invoices',
  reviews: '/admin/reviews',
  certificates: '/admin/certificates',
  profile: '/admin/profile',
} as const

export function getAdminStudentRoute(id: number) {
  return `${adminRoutes.students}/${id}`
}

export function getAdminTrainerRoute(id: number) {
  return `${adminRoutes.trainers}/${id}`
}

export function getAdminTrainerEditRoute(id: number) {
  return `${getAdminTrainerRoute(id)}/edit`
}

export function getAdminAvailabilityRoute(id: number) {
  return `${adminRoutes.availability}/${id}`
}

export function getAdminTrainingSessionRoute(id: number) {
  return `${adminRoutes.trainingSessions}/${id}`
}

export function getAdminTrainingSessionRescheduleRoute(id: number) {
  return `${getAdminTrainingSessionRoute(id)}/reschedule`
}

export function getAdminEnrollmentRoute(id: number) {
  return `${adminRoutes.enrollments}/${id}`
}

export function getAdminPaymentRoute(id: number) {
  return `${adminRoutes.payments}/${id}`
}

export function getAdminInvoiceRoute(id: number) {
  return `${adminRoutes.invoices}/${id}`
}

export function getAdminCertificateRoute(id: number) {
  return `${adminRoutes.certificates}/${id}`
}

export const portalRoutes = {
  STUDENT: studentRoutes.dashboard,
  TRAINER: trainerRoutes.dashboard,
  ADMIN: adminRoutes.dashboard,
} as const satisfies Record<UserRole, string>

export function getDashboardRoute(role: UserRole) {
  return portalRoutes[role]
}

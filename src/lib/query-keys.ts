export const authKeys = {
  all: ['auth'] as const,
  currentUser: () => [...authKeys.all, 'current-user'] as const,
}

export const studentKeys = {
  all: ['student'] as const,
  packages: () => [...studentKeys.all, 'packages'] as const,
  enrollments: () => [...studentKeys.all, 'enrollments'] as const,
  schedules: () => [...studentKeys.all, 'schedules'] as const,
  sessions: () => [...studentKeys.all, 'sessions'] as const,
  skills: () => [...studentKeys.all, 'skills'] as const,
  invoices: () => [...studentKeys.all, 'invoices'] as const,
  certificates: () => [...studentKeys.all, 'certificates'] as const,
}

export const trainerKeys = {
  all: ['trainer'] as const,
  availabilities: () => [...trainerKeys.all, 'availabilities'] as const,
  sessions: () => [...trainerKeys.all, 'sessions'] as const,
  reviews: () => [...trainerKeys.all, 'reviews'] as const,
}

export const adminKeys = {
  all: ['admin'] as const,
  students: () => [...adminKeys.all, 'students'] as const,
  trainers: () => [...adminKeys.all, 'trainers'] as const,
  packages: () => [...adminKeys.all, 'packages'] as const,
  materials: () => [...adminKeys.all, 'materials'] as const,
  availabilities: () => [...adminKeys.all, 'availabilities'] as const,
  sessions: () => [...adminKeys.all, 'sessions'] as const,
  payments: () => [...adminKeys.all, 'payments'] as const,
  invoices: () => [...adminKeys.all, 'invoices'] as const,
  certificates: () => [...adminKeys.all, 'certificates'] as const,
}

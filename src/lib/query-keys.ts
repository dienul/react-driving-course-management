export const authKeys = {
  all: ['auth'] as const,
  currentUser: () => [...authKeys.all, 'current-user'] as const,
}

export const studentKeys = {
  all: ['student'] as const,
  packages: () => [...studentKeys.all, 'packages'] as const,
  package: (id: number) => [...studentKeys.packages(), id] as const,
  enrollments: () => [...studentKeys.all, 'enrollments'] as const,
  enrollment: (id: number) => [...studentKeys.enrollments(), id] as const,
  enrollmentPayment: (id: number) =>
    [...studentKeys.enrollment(id), 'payment'] as const,
  payments: () => [...studentKeys.all, 'payments'] as const,
  payment: (id: number) => [...studentKeys.payments(), id] as const,
  paymentResult: (id: number) =>
    [...studentKeys.payment(id), 'result'] as const,
  schedules: () => [...studentKeys.all, 'schedules'] as const,
  schedule: (date?: string) =>
    [...studentKeys.schedules(), date ?? 'all'] as const,
  sessions: () => [...studentKeys.all, 'sessions'] as const,
  session: (id: number) => [...studentKeys.sessions(), id] as const,
  review: (sessionId: number) =>
    [...studentKeys.session(sessionId), 'review'] as const,
  skills: () => [...studentKeys.all, 'skills'] as const,
  skillHistory: () => [...studentKeys.skills(), 'history'] as const,
  invoices: () => [...studentKeys.all, 'invoices'] as const,
  invoice: (id: number) => [...studentKeys.invoices(), id] as const,
  certificates: () => [...studentKeys.all, 'certificates'] as const,
  certificate: (id: number) => [...studentKeys.certificates(), id] as const,
}

export const trainerKeys = {
  all: ['trainer'] as const,
  availabilities: () => [...trainerKeys.all, 'availabilities'] as const,
  availability: (id: number) => [...trainerKeys.availabilities(), id] as const,
  sessions: () => [...trainerKeys.all, 'sessions'] as const,
  session: (id: number) => [...trainerKeys.sessions(), id] as const,
  assessments: (id: number) => [...trainerKeys.session(id), 'assessments'] as const,
  evaluation: (id: number) => [...trainerKeys.session(id), 'evaluation'] as const,
  studentProgress: (id: number) =>
    [...trainerKeys.session(id), 'student-progress'] as const,
  reviews: () => [...trainerKeys.all, 'reviews'] as const,
  reviewSummary: () => [...trainerKeys.reviews(), 'summary'] as const,
}

export const adminKeys = {
  all: ['admin'] as const,
  students: () => [...adminKeys.all, 'students'] as const,
  student: (id: number) => [...adminKeys.students(), id] as const,
  trainers: () => [...adminKeys.all, 'trainers'] as const,
  trainer: (id: number) => [...adminKeys.trainers(), id] as const,
  packages: () => [...adminKeys.all, 'packages'] as const,
  materials: () => [...adminKeys.all, 'materials'] as const,
  subMaterials: (materialId: number) =>
    [...adminKeys.materials(), materialId, 'sub-materials'] as const,
  availabilities: () => [...adminKeys.all, 'availabilities'] as const,
  availability: (id: number) => [...adminKeys.availabilities(), id] as const,
  sessions: () => [...adminKeys.all, 'sessions'] as const,
  session: (id: number) => [...adminKeys.sessions(), id] as const,
  enrollments: () => [...adminKeys.all, 'enrollments'] as const,
  enrollment: (id: number) => [...adminKeys.enrollments(), id] as const,
  payments: () => [...adminKeys.all, 'payments'] as const,
  payment: (id: number) => [...adminKeys.payments(), id] as const,
  invoices: () => [...adminKeys.all, 'invoices'] as const,
  invoice: (id: number) => [...adminKeys.invoices(), id] as const,
  reviews: (trainerId?: number) =>
    [...adminKeys.all, 'reviews', trainerId ?? 'all'] as const,
  certificates: () => [...adminKeys.all, 'certificates'] as const,
  certificate: (id: number) => [...adminKeys.certificates(), id] as const,
}

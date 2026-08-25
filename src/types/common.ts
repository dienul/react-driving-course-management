export type UserRole = 'ADMIN' | 'TRAINER' | 'STUDENT'

export type RecordStatus = 'ACTIVE' | 'INACTIVE'

export type PackageLevel = 'PEMULA' | 'DASAR'

export type EnrollmentStatus =
  | 'PENDING_PAYMENT'
  | 'ACTIVE'
  | 'COMPLETED'
  | 'CANCELLED'

export type PaymentMethod = 'BANK_TRANSFER' | 'CASH'

export type PaymentStatus = 'UNPAID' | 'PAID'

export type AvailabilityStatus = 'PENDING' | 'PUBLISHED' | 'CANCELLED'

export type TrainingSessionStatus =
  | 'SCHEDULED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'RESCHEDULED'

export type SkillStatus = 'NOT_STARTED' | 'PRACTICED' | 'MASTERED'

export type EvaluationPredicate = 'KURANG' | 'CUKUP' | 'BAIK' | 'SANGAT_BAIK'

export type SkillLevel = 'BEGINNER' | 'DEVELOPING' | 'CAPABLE' | 'PROFICIENT'

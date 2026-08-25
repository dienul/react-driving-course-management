import type {
  AvailabilityStatus,
  EnrollmentStatus,
  EvaluationPredicate,
  PaymentMethod,
  PaymentStatus,
  RecordStatus,
  SkillLevel,
  SkillStatus,
  TrainingSessionStatus,
} from '@/types/common'

export type StatusTone = 'primary' | 'success' | 'warning' | 'danger' | 'muted'

export const recordStatusLabels: Record<RecordStatus, string> = {
  ACTIVE: 'Aktif',
  INACTIVE: 'Tidak Aktif',
}

export const enrollmentStatusLabels: Record<EnrollmentStatus, string> = {
  PENDING_PAYMENT: 'Menunggu Pembayaran',
  ACTIVE: 'Aktif',
  COMPLETED: 'Selesai',
  CANCELLED: 'Dibatalkan',
}

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  BANK_TRANSFER: 'Transfer Bank',
  CASH: 'Tunai',
}

export const paymentStatusLabels: Record<PaymentStatus, string> = {
  UNPAID: 'Belum Dibayar',
  PAID: 'Lunas',
}

export const availabilityStatusLabels: Record<AvailabilityStatus, string> = {
  PENDING: 'Menunggu Persetujuan',
  PUBLISHED: 'Dipublikasikan',
  CANCELLED: 'Dibatalkan',
}

export const trainingSessionStatusLabels: Record<TrainingSessionStatus, string> =
  {
    SCHEDULED: 'Terjadwal',
    IN_PROGRESS: 'Sedang Berlangsung',
    COMPLETED: 'Selesai',
    CANCELLED: 'Dibatalkan',
    RESCHEDULED: 'Dijadwalkan Ulang',
  }

export const skillStatusLabels: Record<SkillStatus, string> = {
  NOT_STARTED: 'Belum Dilatih',
  PRACTICED: 'Sudah Dilatih',
  MASTERED: 'Dikuasai',
}

export const skillLevelLabels: Record<SkillLevel, string> = {
  BEGINNER: 'Pemula',
  DEVELOPING: 'Berkembang',
  CAPABLE: 'Mampu',
  PROFICIENT: 'Mahir',
}

export const evaluationPredicateLabels: Record<EvaluationPredicate, string> = {
  KURANG: 'Kurang',
  CUKUP: 'Cukup',
  BAIK: 'Baik',
  SANGAT_BAIK: 'Sangat Baik',
}

export const statusTones: Record<string, StatusTone> = {
  ACTIVE: 'success',
  PAID: 'success',
  COMPLETED: 'success',
  PUBLISHED: 'success',
  MASTERED: 'success',
  PENDING_PAYMENT: 'primary',
  PENDING: 'primary',
  SCHEDULED: 'primary',
  PRACTICED: 'primary',
  IN_PROGRESS: 'warning',
  UNPAID: 'warning',
  CANCELLED: 'danger',
  INACTIVE: 'muted',
  NOT_STARTED: 'muted',
  RESCHEDULED: 'muted',
}

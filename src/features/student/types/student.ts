import type { AuthenticatedUser } from '@/features/auth/types/auth'
import type {
  EnrollmentStatus,
  PackageLevel,
  PaymentMethod,
  PaymentStatus,
  RecordStatus,
  TrainingSessionStatus,
} from '@/types/common'

export interface CoursePackage {
  id: number
  name: string
  level: PackageLevel
  total_hours: number
  price: number
  description: string | null
  status: RecordStatus
  created_at: string
  updated_at: string
}

export interface StudentEnrollment {
  id: number
  student_id: number
  package_id: number
  package_name: string
  package_price: number
  total_hours: number
  status: EnrollmentStatus
  started_at: string | null
  completed_at: string | null
  created_at: string
  updated_at: string
}

export interface Payment {
  id: number
  enrollment_id: number
  payment_code: string
  amount: number
  payment_method: PaymentMethod | null
  status: PaymentStatus
  paid_at: string | null
  created_at: string
  updated_at: string
}

export interface Invoice {
  id: number
  payment_id: number
  invoice_number: string
  student: AuthenticatedUser
  enrollment: StudentEnrollment
  payment: Payment
  issued_at: string
  created_at: string
  updated_at: string
}

export interface TrainingSession {
  id: number
  enrollment_id: number
  trainer_id: number
  trainer_availability_id: number
  session_number: number
  scheduled_date: string
  start_time: string
  end_time: string
  status: TrainingSessionStatus
  actual_started_at: string | null
  actual_completed_at: string | null
  rescheduled_from_id: number | null
  cancelled_by: number | null
  cancellation_reason: string | null
  cancelled_at: string | null
  created_at: string
  updated_at: string
}

export interface EnrollmentCheckoutResult {
  enrollment: StudentEnrollment
  payment: Payment
}

export interface PaymentResult extends EnrollmentCheckoutResult {
  invoice: Invoice
}

export interface PaymentContext {
  enrollment: StudentEnrollment
  payment: Payment
}

export interface CreateEnrollmentRequest {
  package_id: number
}

export interface PayRequest {
  payment_method: PaymentMethod
}

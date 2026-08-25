import type { AvailabilityStatus, TrainingSessionStatus } from '@/types/common'

export interface TrainerAvailability {
  id: number
  trainer_id: number
  available_date: string
  start_time: string
  end_time: string
  status: AvailabilityStatus
  published_by: number | null
  published_at: string | null
  created_at: string
  updated_at: string
}

export interface UpsertTrainerAvailabilityRequest {
  available_date: string
  start_time: string
  end_time: string
}

export interface TrainerTrainingSession {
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

export interface TrainerReviewSummary {
  trainer_id: number
  total_reviews: number
  average_rating: number
}

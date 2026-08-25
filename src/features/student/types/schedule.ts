export interface ScheduleTrainer {
  id: number
  name: string
}

export interface ScheduleSlot {
  start_time: string
  end_time: string
}

export interface StudentSchedule {
  availability_id: number
  trainer: ScheduleTrainer
  available_date: string
  slots: ScheduleSlot[]
}

export interface TrainingSessionBookingRequest {
  trainer_availability_id: number
  start_time: string
}

export interface TrainingSessionCancellationRequest {
  cancellation_reason: string
}

export interface ScheduleSelection {
  availability_id: number
  trainer: ScheduleTrainer
  available_date: string
  slot: ScheduleSlot
}

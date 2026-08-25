export interface TrainerReceivedReview {
  id: number
  training_session_id: number
  trainer_id: number
  trainer_name: string
  student_id: number
  student_name: string
  rating: number
  feedback: string | null
  created_at: string
  updated_at: string
}

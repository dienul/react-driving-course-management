import type { AuthenticatedUser } from '@/features/auth/types/auth'
import type { StudentEnrollment } from '@/features/student/types/student'
import type { SkillLevel, SkillStatus } from '@/types/common'

export interface StudentSkill {
  material_id: number
  material_name: string
  sub_material_id: number
  sub_material_name: string
  skill_status: SkillStatus
  training_session_id: number | null
  assessed_at: string | null
}

export interface StudentSkills {
  student_id: number
  skill_score: number
  skill_level: SkillLevel
  total_sub_materials: number
  skills: StudentSkill[]
}

export interface StudentSkillHistory {
  id: number
  training_session_id: number
  session_number: number
  enrollment_id: number
  trainer_id: number
  material_id: number
  material_name: string
  sub_material_id: number
  sub_material_name: string
  skill_status: SkillStatus
  completed_at: string
  created_at: string
  updated_at: string
}

export interface TrainerReview {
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

export interface UpsertTrainerReviewRequest {
  rating: number
  feedback?: string | null
}

export interface StudentCertificate {
  id: number
  enrollment_id: number
  certificate_number: string
  student: AuthenticatedUser
  enrollment: StudentEnrollment
  skill_score: number
  skill_level: SkillLevel
  issued_at: string
  created_at: string
  updated_at: string
}

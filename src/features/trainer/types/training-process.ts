import type { TrainerTrainingSession } from '@/features/trainer/types/trainer'
import type { EvaluationPredicate, SkillStatus } from '@/types/common'

export interface TrainerSessionAssessment {
  id: number
  training_session_id: number
  material_id: number
  material_name: string
  sub_material_id: number
  sub_material_name: string
  skill_status: SkillStatus
  created_at: string
  updated_at: string
}

export interface TrainerSessionEvaluation {
  id: number
  training_session_id: number
  predicate: EvaluationPredicate
  notes: string
  recommendation: string
  created_at: string
  updated_at: string
}

export interface PreviousTrainerSession {
  session: TrainerTrainingSession
  assessments: TrainerSessionAssessment[]
  evaluation: TrainerSessionEvaluation | null
}

export interface TrainerStudentProgress {
  student_id: number
  training_session_id: number
  previous_sessions: PreviousTrainerSession[]
}

export interface UpsertTrainerAssessmentsRequest {
  assessments: Array<{
    sub_material_id: number
    skill_status: SkillStatus
  }>
}

export interface UpsertTrainerEvaluationRequest {
  predicate: EvaluationPredicate
  notes: string
  recommendation: string
}

export interface TrainerCurriculumSkill {
  material_id: number
  material_name: string
  sub_material_id: number
  sub_material_name: string
}

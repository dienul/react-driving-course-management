import { isAxiosError } from 'axios'

import type {
  TrainerSessionAssessment,
  TrainerSessionEvaluation,
  TrainerStudentProgress,
  UpsertTrainerAssessmentsRequest,
  UpsertTrainerEvaluationRequest,
} from '@/features/trainer/types/training-process'
import type { TrainerTrainingSession } from '@/features/trainer/types/trainer'
import { api } from '@/lib/api'
import type { ApiResponse } from '@/types/api'

function sessionPath(id: number) {
  return `/api/v1/trainer/training-sessions/${id}`
}

export const trainerTrainingApi = {
  async getSession(id: number) {
    const response = await api.get<ApiResponse<TrainerTrainingSession>>(
      sessionPath(id),
    )
    return response.data.data
  },

  async startSession(id: number) {
    const response = await api.post<ApiResponse<TrainerTrainingSession>>(
      `${sessionPath(id)}/start`,
    )
    return response.data.data
  },

  async getAssessments(id: number) {
    const response = await api.get<ApiResponse<TrainerSessionAssessment[]>>(
      `${sessionPath(id)}/assessments`,
    )
    return response.data.data
  },

  async saveAssessments(id: number, payload: UpsertTrainerAssessmentsRequest) {
    const response = await api.put<ApiResponse<TrainerSessionAssessment[]>>(
      `${sessionPath(id)}/assessments`,
      payload,
    )
    return response.data.data
  },

  async getEvaluation(id: number) {
    try {
      const response = await api.get<ApiResponse<TrainerSessionEvaluation>>(
        `${sessionPath(id)}/evaluation`,
      )
      return response.data.data
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 404) return null
      throw error
    }
  },

  async saveEvaluation(id: number, payload: UpsertTrainerEvaluationRequest) {
    const response = await api.put<ApiResponse<TrainerSessionEvaluation>>(
      `${sessionPath(id)}/evaluation`,
      payload,
    )
    return response.data.data
  },

  async getStudentProgress(id: number) {
    const response = await api.get<ApiResponse<TrainerStudentProgress>>(
      `${sessionPath(id)}/student-progress`,
    )
    return response.data.data
  },

  async completeSession(id: number) {
    const response = await api.post<ApiResponse<TrainerTrainingSession>>(
      `${sessionPath(id)}/complete`,
    )
    return response.data.data
  },
}

import { isAxiosError } from 'axios'

import type {
  StudentCertificate,
  StudentSkillHistory,
  StudentSkills,
  TrainerReview,
  UpsertTrainerReviewRequest,
} from '@/features/student/types/progress'
import { api } from '@/lib/api'
import type { ApiResponse } from '@/types/api'

export const studentProgressApi = {
  async getSkills() {
    const response = await api.get<ApiResponse<StudentSkills>>(
      '/api/v1/student/skills',
    )
    return response.data.data
  },

  async getSkillHistory() {
    const response = await api.get<ApiResponse<StudentSkillHistory[]>>(
      '/api/v1/student/skills/history',
    )
    return response.data.data
  },

  async getReview(sessionId: number) {
    try {
      const response = await api.get<ApiResponse<TrainerReview>>(
        `/api/v1/student/training-sessions/${sessionId}/review`,
      )
      return response.data.data
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 404) return null
      throw error
    }
  },

  async createReview(sessionId: number, payload: UpsertTrainerReviewRequest) {
    const response = await api.post<ApiResponse<TrainerReview>>(
      `/api/v1/student/training-sessions/${sessionId}/review`,
      payload,
    )
    return response.data.data
  },

  async updateReview(sessionId: number, payload: UpsertTrainerReviewRequest) {
    const response = await api.put<ApiResponse<TrainerReview>>(
      `/api/v1/student/training-sessions/${sessionId}/review`,
      payload,
    )
    return response.data.data
  },

  async getCertificates() {
    const response = await api.get<ApiResponse<StudentCertificate[]>>(
      '/api/v1/student/certificates',
    )
    return response.data.data
  },

  async getCertificate(id: number) {
    const response = await api.get<ApiResponse<StudentCertificate>>(
      `/api/v1/student/certificates/${id}`,
    )
    return response.data.data
  },
}

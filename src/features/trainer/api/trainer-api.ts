import type {
  TrainerAvailability,
  TrainerReviewSummary,
  TrainerTrainingSession,
  UpsertTrainerAvailabilityRequest,
} from '@/features/trainer/types/trainer'
import { api } from '@/lib/api'
import type { ApiResponse } from '@/types/api'

export const trainerApi = {
  async getAvailabilities() {
    const response = await api.get<ApiResponse<TrainerAvailability[]>>(
      '/api/v1/trainer/availabilities',
    )
    return response.data.data
  },

  async getAvailability(id: number) {
    const response = await api.get<ApiResponse<TrainerAvailability>>(
      `/api/v1/trainer/availabilities/${id}`,
    )
    return response.data.data
  },

  async createAvailability(payload: UpsertTrainerAvailabilityRequest) {
    const response = await api.post<ApiResponse<TrainerAvailability>>(
      '/api/v1/trainer/availabilities',
      payload,
    )
    return response.data.data
  },

  async updateAvailability(id: number, payload: UpsertTrainerAvailabilityRequest) {
    const response = await api.put<ApiResponse<TrainerAvailability>>(
      `/api/v1/trainer/availabilities/${id}`,
      payload,
    )
    return response.data.data
  },

  async cancelAvailability(id: number) {
    const response = await api.patch<ApiResponse<TrainerAvailability>>(
      `/api/v1/trainer/availabilities/${id}/cancel`,
    )
    return response.data.data
  },

  async getTrainingSessions() {
    const response = await api.get<ApiResponse<TrainerTrainingSession[]>>(
      '/api/v1/trainer/training-sessions',
    )
    return response.data.data
  },

  async getReviewSummary() {
    const response = await api.get<ApiResponse<TrainerReviewSummary>>(
      '/api/v1/trainer/reviews/summary',
    )
    return response.data.data
  },
}

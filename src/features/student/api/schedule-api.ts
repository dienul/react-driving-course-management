import type {
  StudentSchedule,
  TrainingSessionBookingRequest,
  TrainingSessionCancellationRequest,
} from '@/features/student/types/schedule'
import type { TrainingSession } from '@/features/student/types/student'
import { api } from '@/lib/api'
import type { ApiResponse } from '@/types/api'

export const studentScheduleApi = {
  async getSchedules(date?: string) {
    const response = await api.get<ApiResponse<StudentSchedule[]>>(
      '/api/v1/student/schedules',
      { params: date ? { date } : undefined },
    )
    return response.data.data
  },

  async getSession(id: number) {
    const response = await api.get<ApiResponse<TrainingSession>>(
      `/api/v1/student/training-sessions/${id}`,
    )
    return response.data.data
  },

  async book(payload: TrainingSessionBookingRequest) {
    const response = await api.post<ApiResponse<TrainingSession>>(
      '/api/v1/student/training-sessions',
      payload,
    )
    return response.data.data
  },

  async cancel(id: number, payload: TrainingSessionCancellationRequest) {
    const response = await api.patch<ApiResponse<TrainingSession>>(
      `/api/v1/student/training-sessions/${id}/cancel`,
      payload,
    )
    return response.data.data
  },

  async reschedule(id: number, payload: TrainingSessionBookingRequest) {
    const response = await api.post<ApiResponse<TrainingSession>>(
      `/api/v1/student/training-sessions/${id}/reschedule`,
      payload,
    )
    return response.data.data
  },
}

import type { TrainingSessionCancellationRequest } from '@/features/student/types/schedule'
import type { StudentEnrollment, TrainingSession } from '@/features/student/types/student'
import type { TrainerAvailability } from '@/features/trainer/types/trainer'
import { api } from '@/lib/api'
import type { ApiResponse } from '@/types/api'

const base = '/api/v1/admin'

async function data<T>(path: string) {
  const response = await api.get<ApiResponse<T>>(`${base}/${path}`)
  return response.data.data
}

export interface AdminRescheduleRequest {
  trainer_availability_id: number
  start_time: string
}

export const adminOperationsApi = {
  getAvailabilities: () =>
    data<TrainerAvailability[]>('trainer-availabilities'),
  getAvailability: (id: number) =>
    data<TrainerAvailability>(`trainer-availabilities/${id}`),
  async publishAvailability(id: number) {
    const response = await api.post<ApiResponse<TrainerAvailability>>(
      `${base}/trainer-availabilities/${id}/publish`,
    )
    return response.data.data
  },
  async cancelAvailability(id: number) {
    const response = await api.patch<ApiResponse<TrainerAvailability>>(
      `${base}/trainer-availabilities/${id}/cancel`,
    )
    return response.data.data
  },
  getSessions: () => data<TrainingSession[]>('training-sessions'),
  getSession: (id: number) =>
    data<TrainingSession>(`training-sessions/${id}`),
  async cancelSession(id: number, payload: TrainingSessionCancellationRequest) {
    const response = await api.patch<ApiResponse<TrainingSession>>(
      `${base}/training-sessions/${id}/cancel`,
      payload,
    )
    return response.data.data
  },
  async rescheduleSession(id: number, payload: AdminRescheduleRequest) {
    const response = await api.post<ApiResponse<TrainingSession>>(
      `${base}/training-sessions/${id}/reschedule`,
      payload,
    )
    return response.data.data
  },
  getEnrollments: () => data<StudentEnrollment[]>('enrollments'),
  getEnrollment: (id: number) =>
    data<StudentEnrollment>(`enrollments/${id}`),
}

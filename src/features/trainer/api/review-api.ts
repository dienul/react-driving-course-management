import type { TrainerReceivedReview } from '@/features/trainer/types/review'
import { api } from '@/lib/api'
import type { ApiResponse } from '@/types/api'

export const trainerReviewApi = {
  async getReviews() {
    const response = await api.get<ApiResponse<TrainerReceivedReview[]>>(
      '/api/v1/trainer/reviews',
    )
    return response.data.data
  },
}

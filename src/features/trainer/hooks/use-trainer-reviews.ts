import { useQuery } from '@tanstack/react-query'

import { trainerReviewApi } from '@/features/trainer/api/review-api'
import { trainerKeys } from '@/lib/query-keys'

export function useTrainerReviews() {
  return useQuery({
    queryKey: trainerKeys.reviews(),
    queryFn: trainerReviewApi.getReviews,
  })
}

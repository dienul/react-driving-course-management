import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { studentProgressApi } from '@/features/student/api/progress-api'
import type { UpsertTrainerReviewRequest } from '@/features/student/types/progress'
import { studentKeys } from '@/lib/query-keys'

export function useStudentSkills() {
  return useQuery({
    queryKey: studentKeys.skills(),
    queryFn: studentProgressApi.getSkills,
  })
}

export function useStudentSkillHistory() {
  return useQuery({
    queryKey: studentKeys.skillHistory(),
    queryFn: studentProgressApi.getSkillHistory,
  })
}

export function useStudentReview(sessionId: number | undefined, enabled = true) {
  return useQuery({
    queryKey: studentKeys.review(sessionId ?? 0),
    queryFn: () => studentProgressApi.getReview(sessionId!),
    enabled: Boolean(sessionId) && enabled,
  })
}

export function useUpsertStudentReview(sessionId: number, hasReview: boolean) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: UpsertTrainerReviewRequest) =>
      hasReview
        ? studentProgressApi.updateReview(sessionId, payload)
        : studentProgressApi.createReview(sessionId, payload),
    onSuccess: (review) => {
      queryClient.setQueryData(studentKeys.review(sessionId), review)
      void queryClient.invalidateQueries({ queryKey: studentKeys.sessions() })
    },
  })
}

export function useStudentCertificates() {
  return useQuery({
    queryKey: studentKeys.certificates(),
    queryFn: studentProgressApi.getCertificates,
  })
}

export function useStudentCertificate(id: number | undefined) {
  return useQuery({
    queryKey: studentKeys.certificate(id ?? 0),
    queryFn: () => studentProgressApi.getCertificate(id!),
    enabled: Boolean(id),
  })
}

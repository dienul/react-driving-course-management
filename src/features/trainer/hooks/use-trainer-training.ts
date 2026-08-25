import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { trainerTrainingApi } from '@/features/trainer/api/training-api'
import type {
  UpsertTrainerAssessmentsRequest,
  UpsertTrainerEvaluationRequest,
} from '@/features/trainer/types/training-process'
import { trainerKeys } from '@/lib/query-keys'

export function useTrainerSession(id: number | undefined) {
  return useQuery({
    queryKey: trainerKeys.session(id ?? 0),
    queryFn: () => trainerTrainingApi.getSession(id!),
    enabled: Boolean(id),
  })
}

export function useTrainerAssessments(id: number | undefined, enabled = true) {
  return useQuery({
    queryKey: trainerKeys.assessments(id ?? 0),
    queryFn: () => trainerTrainingApi.getAssessments(id!),
    enabled: Boolean(id) && enabled,
  })
}

export function useTrainerEvaluation(id: number | undefined, enabled = true) {
  return useQuery({
    queryKey: trainerKeys.evaluation(id ?? 0),
    queryFn: () => trainerTrainingApi.getEvaluation(id!),
    enabled: Boolean(id) && enabled,
  })
}

export function useTrainerStudentProgress(id: number | undefined) {
  return useQuery({
    queryKey: trainerKeys.studentProgress(id ?? 0),
    queryFn: () => trainerTrainingApi.getStudentProgress(id!),
    enabled: Boolean(id),
  })
}

export function useStartTrainerSession(id: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => trainerTrainingApi.startSession(id),
    onSuccess: (session) => {
      queryClient.setQueryData(trainerKeys.session(id), session)
      void queryClient.invalidateQueries({ queryKey: trainerKeys.sessions() })
    },
  })
}

export function useSaveTrainerAssessments(id: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: UpsertTrainerAssessmentsRequest) =>
      trainerTrainingApi.saveAssessments(id, payload),
    onSuccess: (assessments) => {
      queryClient.setQueryData(trainerKeys.assessments(id), assessments)
    },
  })
}

export function useSaveTrainerEvaluation(id: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: UpsertTrainerEvaluationRequest) =>
      trainerTrainingApi.saveEvaluation(id, payload),
    onSuccess: (evaluation) => {
      queryClient.setQueryData(trainerKeys.evaluation(id), evaluation)
    },
  })
}

export function useCompleteTrainerSession(id: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => trainerTrainingApi.completeSession(id),
    onSuccess: (session) => {
      queryClient.setQueryData(trainerKeys.session(id), session)
      void queryClient.invalidateQueries({ queryKey: trainerKeys.sessions() })
      void queryClient.invalidateQueries({
        queryKey: trainerKeys.studentProgress(id),
      })
    },
  })
}

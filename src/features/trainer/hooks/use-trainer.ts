import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'

import { trainerApi } from '@/features/trainer/api/trainer-api'
import type { UpsertTrainerAvailabilityRequest } from '@/features/trainer/types/trainer'
import { trainerKeys } from '@/lib/query-keys'

export function useTrainerAvailabilities() {
  return useQuery({
    queryKey: trainerKeys.availabilities(),
    queryFn: trainerApi.getAvailabilities,
  })
}

export function useTrainerAvailability(id: number | undefined) {
  return useQuery({
    queryKey: trainerKeys.availability(id ?? 0),
    queryFn: () => trainerApi.getAvailability(id!),
    enabled: Boolean(id),
  })
}

export function useTrainerSessions() {
  return useQuery({
    queryKey: trainerKeys.sessions(),
    queryFn: trainerApi.getTrainingSessions,
  })
}

export function useTrainerReviewSummary() {
  return useQuery({
    queryKey: trainerKeys.reviewSummary(),
    queryFn: trainerApi.getReviewSummary,
  })
}

export function useCreateTrainerAvailability() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: UpsertTrainerAvailabilityRequest) =>
      trainerApi.createAvailability(payload),
    onSuccess: (availability) => {
      queryClient.setQueryData(
        trainerKeys.availability(availability.id),
        availability,
      )
      void queryClient.invalidateQueries({
        queryKey: trainerKeys.availabilities(),
      })
    },
    onError: (error) => {
      if (isAxiosError(error) && error.response?.status === 409) {
        void queryClient.invalidateQueries({
          queryKey: trainerKeys.availabilities(),
        })
      }
    },
  })
}

export function useUpdateTrainerAvailability(id: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: UpsertTrainerAvailabilityRequest) =>
      trainerApi.updateAvailability(id, payload),
    onSuccess: (availability) => {
      queryClient.setQueryData(trainerKeys.availability(id), availability)
      void queryClient.invalidateQueries({
        queryKey: trainerKeys.availabilities(),
      })
    },
    onError: (error) => {
      if (isAxiosError(error) && error.response?.status === 409) {
        void queryClient.invalidateQueries({
          queryKey: trainerKeys.availabilities(),
        })
      }
    },
  })
}

export function useCancelTrainerAvailability(id: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => trainerApi.cancelAvailability(id),
    onSuccess: (availability) => {
      queryClient.setQueryData(trainerKeys.availability(id), availability)
      void queryClient.invalidateQueries({
        queryKey: trainerKeys.availabilities(),
      })
      void queryClient.invalidateQueries({ queryKey: trainerKeys.sessions() })
    },
    onError: (error) => {
      if (isAxiosError(error) && error.response?.status === 409) {
        void queryClient.invalidateQueries({
          queryKey: trainerKeys.availabilities(),
        })
        void queryClient.invalidateQueries({ queryKey: trainerKeys.sessions() })
      }
    },
  })
}

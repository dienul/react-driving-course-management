import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'

import { studentScheduleApi } from '@/features/student/api/schedule-api'
import type {
  TrainingSessionBookingRequest,
  TrainingSessionCancellationRequest,
} from '@/features/student/types/schedule'
import type { TrainingSession } from '@/features/student/types/student'
import { studentKeys } from '@/lib/query-keys'

export function useStudentSchedules(date?: string, enabled = true) {
  return useQuery({
    queryKey: studentKeys.schedule(date),
    queryFn: () => studentScheduleApi.getSchedules(date),
    enabled,
  })
}

export function useStudentSession(id: number | undefined) {
  return useQuery({
    queryKey: studentKeys.session(id ?? 0),
    queryFn: () => studentScheduleApi.getSession(id!),
    enabled: Boolean(id),
  })
}

export function useBookTrainingSession() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: TrainingSessionBookingRequest) =>
      studentScheduleApi.book(payload),
    onSuccess: (session) => {
      queryClient.setQueryData(studentKeys.session(session.id), session)
      void queryClient.invalidateQueries({ queryKey: studentKeys.sessions() })
      void queryClient.invalidateQueries({ queryKey: studentKeys.schedules() })
    },
    onError: (error) => {
      if (isAxiosError(error) && error.response?.status === 409) {
        void queryClient.invalidateQueries({ queryKey: studentKeys.schedules() })
        void queryClient.invalidateQueries({ queryKey: studentKeys.sessions() })
      }
    },
  })
}

export function useCancelTrainingSession(id: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: TrainingSessionCancellationRequest) =>
      studentScheduleApi.cancel(id, payload),
    onSuccess: (session) => {
      queryClient.setQueryData(studentKeys.session(id), session)
      void queryClient.invalidateQueries({ queryKey: studentKeys.sessions() })
      void queryClient.invalidateQueries({ queryKey: studentKeys.schedules() })
    },
  })
}

export function useRescheduleTrainingSession(id: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: TrainingSessionBookingRequest) =>
      studentScheduleApi.reschedule(id, payload),
    onSuccess: (replacement) => {
      queryClient.setQueryData<TrainingSession>(
        studentKeys.session(id),
        (previous) =>
          previous
            ? { ...previous, status: 'RESCHEDULED' }
            : undefined,
      )
      queryClient.setQueryData(studentKeys.session(replacement.id), replacement)
      void queryClient.invalidateQueries({ queryKey: studentKeys.sessions() })
      void queryClient.invalidateQueries({ queryKey: studentKeys.schedules() })
    },
    onError: (error) => {
      if (isAxiosError(error) && error.response?.status === 409) {
        void queryClient.invalidateQueries({ queryKey: studentKeys.schedules() })
        void queryClient.invalidateQueries({ queryKey: studentKeys.sessions() })
      }
    },
  })
}

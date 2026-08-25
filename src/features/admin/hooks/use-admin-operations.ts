import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  type AdminRescheduleRequest,
  adminOperationsApi,
} from '@/features/admin/api/admin-operations-api'
import type { TrainingSessionCancellationRequest } from '@/features/student/types/schedule'
import { adminKeys } from '@/lib/query-keys'

export function useAdminAvailabilities() {
  return useQuery({
    queryKey: adminKeys.availabilities(),
    queryFn: adminOperationsApi.getAvailabilities,
  })
}

export function useAdminAvailability(id: number | undefined) {
  return useQuery({
    queryKey: adminKeys.availability(id ?? 0),
    queryFn: () => adminOperationsApi.getAvailability(id!),
    enabled: Boolean(id),
  })
}

export function usePublishAdminAvailability(id: number) {
  const client = useQueryClient()

  return useMutation({
    mutationFn: () => adminOperationsApi.publishAvailability(id),
    onSuccess: (availability) => {
      client.setQueryData(adminKeys.availability(id), availability)
      void client.invalidateQueries({ queryKey: adminKeys.availabilities() })
    },
  })
}

export function useCancelAdminAvailability(id: number) {
  const client = useQueryClient()

  return useMutation({
    mutationFn: () => adminOperationsApi.cancelAvailability(id),
    onSuccess: (availability) => {
      client.setQueryData(adminKeys.availability(id), availability)
      void client.invalidateQueries({ queryKey: adminKeys.availabilities() })
    },
  })
}

export function useAdminTrainingSessions() {
  return useQuery({
    queryKey: adminKeys.sessions(),
    queryFn: adminOperationsApi.getSessions,
  })
}

export function useAdminTrainingSession(id: number | undefined) {
  return useQuery({
    queryKey: adminKeys.session(id ?? 0),
    queryFn: () => adminOperationsApi.getSession(id!),
    enabled: Boolean(id),
  })
}

export function useCancelAdminTrainingSession(id: number) {
  const client = useQueryClient()

  return useMutation({
    mutationFn: (payload: TrainingSessionCancellationRequest) =>
      adminOperationsApi.cancelSession(id, payload),
    onSuccess: (session) => {
      client.setQueryData(adminKeys.session(id), session)
      void client.invalidateQueries({ queryKey: adminKeys.sessions() })
      void client.invalidateQueries({ queryKey: adminKeys.availabilities() })
    },
  })
}

export function useRescheduleAdminTrainingSession(id: number) {
  const client = useQueryClient()

  return useMutation({
    mutationFn: (payload: AdminRescheduleRequest) =>
      adminOperationsApi.rescheduleSession(id, payload),
    onSuccess: (session) => {
      client.setQueryData(adminKeys.session(session.id), session)
      void client.invalidateQueries({ queryKey: adminKeys.sessions() })
      void client.invalidateQueries({ queryKey: adminKeys.availabilities() })
      void client.invalidateQueries({ queryKey: adminKeys.enrollments() })
    },
  })
}

export function useAdminEnrollments() {
  return useQuery({
    queryKey: adminKeys.enrollments(),
    queryFn: adminOperationsApi.getEnrollments,
  })
}

export function useAdminEnrollment(id: number | undefined) {
  return useQuery({
    queryKey: adminKeys.enrollment(id ?? 0),
    queryFn: () => adminOperationsApi.getEnrollment(id!),
    enabled: Boolean(id),
  })
}

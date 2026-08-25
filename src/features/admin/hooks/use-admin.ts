import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { adminApi } from '@/features/admin/api/admin-api'
import type {
  CreateAdminTrainerRequest,
  UpdateAdminTrainerRequest,
  UpsertAdminMaterialRequest,
  UpsertAdminPackageRequest,
} from '@/features/admin/types/admin'
import { adminKeys } from '@/lib/query-keys'
import type { RecordStatus } from '@/types/common'

export function useAdminStudents() {
  return useQuery({ queryKey: adminKeys.students(), queryFn: adminApi.getStudents })
}

export function useAdminStudent(id: number | undefined) {
  return useQuery({
    queryKey: adminKeys.student(id ?? 0),
    queryFn: () => adminApi.getStudent(id!),
    enabled: Boolean(id),
  })
}

export function useAdminTrainers() {
  return useQuery({ queryKey: adminKeys.trainers(), queryFn: adminApi.getTrainers })
}

export function useAdminTrainer(id: number | undefined) {
  return useQuery({
    queryKey: adminKeys.trainer(id ?? 0),
    queryFn: () => adminApi.getTrainer(id!),
    enabled: Boolean(id),
  })
}

export function useAdminPackages() {
  return useQuery({ queryKey: adminKeys.packages(), queryFn: adminApi.getPackages })
}

export function useAdminMaterials() {
  return useQuery({ queryKey: adminKeys.materials(), queryFn: adminApi.getMaterials })
}

export function useAdminSubMaterials(materialId: number) {
  return useQuery({
    queryKey: adminKeys.subMaterials(materialId),
    queryFn: () => adminApi.getSubMaterials(materialId),
  })
}

export function useAdminStudentStatus(id: number) {
  const client = useQueryClient()

  return useMutation({
    mutationFn: (status: RecordStatus) => adminApi.updateStudentStatus(id, { status }),
    onSuccess: (student) => {
      client.setQueryData(adminKeys.student(id), student)
      void client.invalidateQueries({ queryKey: adminKeys.students() })
    },
  })
}

export function useCreateAdminTrainer() {
  const client = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateAdminTrainerRequest) => adminApi.createTrainer(payload),
    onSuccess: (trainer) => {
      client.setQueryData(adminKeys.trainer(trainer.user.id), trainer)
      void client.invalidateQueries({ queryKey: adminKeys.trainers() })
    },
  })
}

export function useUpdateAdminTrainer(id: number) {
  const client = useQueryClient()

  return useMutation({
    mutationFn: (payload: UpdateAdminTrainerRequest) =>
      adminApi.updateTrainer(id, payload),
    onSuccess: (trainer) => {
      client.setQueryData(adminKeys.trainer(id), trainer)
      void client.invalidateQueries({ queryKey: adminKeys.trainers() })
    },
  })
}

export function useAdminTrainerStatus(id: number) {
  const client = useQueryClient()

  return useMutation({
    mutationFn: (status: RecordStatus) => adminApi.updateTrainerStatus(id, { status }),
    onSuccess: (trainer) => {
      client.setQueryData(adminKeys.trainer(id), trainer)
      void client.invalidateQueries({ queryKey: adminKeys.trainers() })
    },
  })
}

export function useSaveAdminPackage(id?: number) {
  const client = useQueryClient()

  return useMutation({
    mutationFn: (payload: UpsertAdminPackageRequest) =>
      id ? adminApi.updatePackage(id, payload) : adminApi.createPackage(payload),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: adminKeys.packages() })
    },
  })
}

export function useAdminPackageStatus(id: number) {
  const client = useQueryClient()

  return useMutation({
    mutationFn: (status: RecordStatus) => adminApi.updatePackageStatus(id, { status }),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: adminKeys.packages() })
    },
  })
}

export function useSaveAdminMaterial(id?: number) {
  const client = useQueryClient()

  return useMutation({
    mutationFn: (payload: UpsertAdminMaterialRequest) =>
      id ? adminApi.updateMaterial(id, payload) : adminApi.createMaterial(payload),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: adminKeys.materials() })
    },
  })
}

export function useAdminMaterialStatus(id: number) {
  const client = useQueryClient()

  return useMutation({
    mutationFn: (status: RecordStatus) => adminApi.updateMaterialStatus(id, { status }),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: adminKeys.materials() })
    },
  })
}

export function useSaveAdminSubMaterial(materialId: number, id?: number) {
  const client = useQueryClient()

  return useMutation({
    mutationFn: (payload: UpsertAdminMaterialRequest) =>
      id
        ? adminApi.updateSubMaterial(id, payload)
        : adminApi.createSubMaterial(materialId, payload),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: adminKeys.subMaterials(materialId) })
    },
  })
}

export function useAdminSubMaterialStatus(materialId: number, id: number) {
  const client = useQueryClient()

  return useMutation({
    mutationFn: (status: RecordStatus) =>
      adminApi.updateSubMaterialStatus(id, { status }),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: adminKeys.subMaterials(materialId) })
    },
  })
}

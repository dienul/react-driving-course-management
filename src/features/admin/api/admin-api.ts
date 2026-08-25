import type {
  AdminCoursePackage,
  AdminMaterial,
  AdminStudent,
  AdminSubMaterial,
  AdminTrainer,
  CreateAdminTrainerRequest,
  UpdateAdminStatusRequest,
  UpdateAdminTrainerRequest,
  UpsertAdminMaterialRequest,
  UpsertAdminPackageRequest,
} from '@/features/admin/types/admin'
import { api } from '@/lib/api'
import type { ApiResponse } from '@/types/api'

const adminBase = '/api/v1/admin'

async function getData<T>(path: string) {
  const response = await api.get<ApiResponse<T>>(`${adminBase}/${path}`)
  return response.data.data
}

async function updateStatus<T>(path: string, payload: UpdateAdminStatusRequest) {
  const response = await api.patch<ApiResponse<T>>(
    `${adminBase}/${path}/status`,
    payload,
  )
  return response.data.data
}

export const adminApi = {
  getStudents: () => getData<AdminStudent[]>('students'),
  getStudent: (id: number) => getData<AdminStudent>(`students/${id}`),
  updateStudentStatus: (id: number, payload: UpdateAdminStatusRequest) =>
    updateStatus<AdminStudent>(`students/${id}`, payload),

  getTrainers: () => getData<AdminTrainer[]>('trainers'),
  getTrainer: (id: number) => getData<AdminTrainer>(`trainers/${id}`),
  async createTrainer(payload: CreateAdminTrainerRequest) {
    const response = await api.post<ApiResponse<AdminTrainer>>(
      `${adminBase}/trainers`,
      payload,
    )
    return response.data.data
  },
  async updateTrainer(id: number, payload: UpdateAdminTrainerRequest) {
    const response = await api.put<ApiResponse<AdminTrainer>>(
      `${adminBase}/trainers/${id}`,
      payload,
    )
    return response.data.data
  },
  updateTrainerStatus: (id: number, payload: UpdateAdminStatusRequest) =>
    updateStatus<AdminTrainer>(`trainers/${id}`, payload),

  getPackages: () => getData<AdminCoursePackage[]>('packages'),
  async createPackage(payload: UpsertAdminPackageRequest) {
    const response = await api.post<ApiResponse<AdminCoursePackage>>(
      `${adminBase}/packages`,
      payload,
    )
    return response.data.data
  },
  async updatePackage(id: number, payload: UpsertAdminPackageRequest) {
    const response = await api.put<ApiResponse<AdminCoursePackage>>(
      `${adminBase}/packages/${id}`,
      payload,
    )
    return response.data.data
  },
  updatePackageStatus: (id: number, payload: UpdateAdminStatusRequest) =>
    updateStatus<AdminCoursePackage>(`packages/${id}`, payload),

  getMaterials: () => getData<AdminMaterial[]>('materials'),
  async createMaterial(payload: UpsertAdminMaterialRequest) {
    const response = await api.post<ApiResponse<AdminMaterial>>(
      `${adminBase}/materials`,
      payload,
    )
    return response.data.data
  },
  async updateMaterial(id: number, payload: UpsertAdminMaterialRequest) {
    const response = await api.put<ApiResponse<AdminMaterial>>(
      `${adminBase}/materials/${id}`,
      payload,
    )
    return response.data.data
  },
  updateMaterialStatus: (id: number, payload: UpdateAdminStatusRequest) =>
    updateStatus<AdminMaterial>(`materials/${id}`, payload),

  getSubMaterials: (materialId: number) =>
    getData<AdminSubMaterial[]>(`materials/${materialId}/sub-materials`),
  async createSubMaterial(
    materialId: number,
    payload: UpsertAdminMaterialRequest,
  ) {
    const response = await api.post<ApiResponse<AdminSubMaterial>>(
      `${adminBase}/materials/${materialId}/sub-materials`,
      payload,
    )
    return response.data.data
  },
  async updateSubMaterial(id: number, payload: UpsertAdminMaterialRequest) {
    const response = await api.put<ApiResponse<AdminSubMaterial>>(
      `${adminBase}/sub-materials/${id}`,
      payload,
    )
    return response.data.data
  },
  updateSubMaterialStatus: (id: number, payload: UpdateAdminStatusRequest) =>
    updateStatus<AdminSubMaterial>(`sub-materials/${id}`, payload),
}

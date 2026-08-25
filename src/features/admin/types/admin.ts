import type { AuthenticatedUser } from '@/features/auth/types/auth'
import type { PackageLevel, RecordStatus } from '@/types/common'

export interface AdminStudentProfile {
  id: number
  user_id: number
  phone: string | null
  address: string | null
  created_at: string
  updated_at: string
}

export interface AdminTrainerProfile extends AdminStudentProfile {
  bio: string | null
}

export interface AdminStudent {
  user: AuthenticatedUser
  profile: AdminStudentProfile
}

export interface AdminTrainer {
  user: AuthenticatedUser
  profile: AdminTrainerProfile
}

export interface AdminCoursePackage {
  id: number
  name: string
  level: PackageLevel
  total_hours: number
  price: number
  description: string | null
  status: RecordStatus
  created_at: string
  updated_at: string
}

export interface AdminMaterial {
  id: number
  name: string
  description: string | null
  sequence: number
  status: RecordStatus
  created_at: string
  updated_at: string
}

export interface AdminSubMaterial extends AdminMaterial {
  material_id: number
}

export interface CreateAdminTrainerRequest {
  name: string
  email: string
  password: string
  phone: string | null
  address: string | null
  bio: string | null
}

export type UpdateAdminTrainerRequest = Omit<
  CreateAdminTrainerRequest,
  'password'
>

export interface UpdateAdminStatusRequest {
  status: RecordStatus
}

export interface UpsertAdminPackageRequest {
  name: string
  level: PackageLevel
  total_hours: number
  price: number
  description: string | null
}

export interface UpsertAdminMaterialRequest {
  name: string
  description: string | null
  sequence: number
}

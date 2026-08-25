import type { RecordStatus, UserRole } from '@/types/common'

export interface AuthenticatedUser {
  id: number
  name: string
  email: string
  role: UserRole
  status: RecordStatus
  created_at: string
  updated_at: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  name: string
  email: string
  password: string
  phone?: string
  address?: string
}

export interface LoginData {
  user: AuthenticatedUser
  token: string
  token_type: string
  expires_at: string
}

export interface RegisterData {
  user: AuthenticatedUser
}

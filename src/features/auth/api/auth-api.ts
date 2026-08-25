import type {
  AuthenticatedUser,
  LoginData,
  LoginRequest,
  RegisterData,
  RegisterRequest,
} from '@/features/auth/types/auth'
import { api } from '@/lib/api'
import type { ApiResponse } from '@/types/api'

export const authApi = {
  async login(payload: LoginRequest) {
    const response = await api.post<ApiResponse<LoginData>>(
      '/api/users/login',
      payload,
    )

    return response.data.data
  },

  async register(payload: RegisterRequest) {
    const response = await api.post<ApiResponse<RegisterData>>(
      '/api/users/register',
      payload,
    )

    return response.data.data
  },

  async getCurrentUser() {
    const response =
      await api.get<ApiResponse<AuthenticatedUser>>('/api/v1/auth/me')

    return response.data.data
  },
}

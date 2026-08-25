import { createContext } from 'react'

import type {
  AuthenticatedUser,
  LoginRequest,
} from '@/features/auth/types/auth'

export interface AuthContextValue {
  user: AuthenticatedUser | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (credentials: LoginRequest) => Promise<AuthenticatedUser>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

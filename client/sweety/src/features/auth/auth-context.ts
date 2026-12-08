import { createContext } from 'react'

import type { AuthUser, LoginInput, RegisterInput } from './auth.types.js'

export interface AuthContextValue {
  user: AuthUser | null
  isLoading: boolean
  isSubmitting: boolean
  sessionError: boolean
  login(input: LoginInput): Promise<AuthUser>
  register(input: RegisterInput): Promise<AuthUser>
  logout(): Promise<void>
  refreshSession(): Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

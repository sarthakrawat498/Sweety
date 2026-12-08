import { apiRequest } from '../../api/http.js'
import type { AuthUser, LoginInput, RegisterInput } from './auth.types.js'

interface AuthResponse {
  user: AuthUser
}

export const authQueryKey = ['auth', 'me'] as const

export const authApi = {
  async currentUser() {
    const response = await apiRequest<AuthResponse>('/api/auth/me')
    return response.user
  },

  async login(input: LoginInput) {
    const response = await apiRequest<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(input),
    })
    return response.user
  },

  async register(input: RegisterInput) {
    const response = await apiRequest<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(input),
    })
    return response.user
  },

  logout() {
    return apiRequest<void>('/api/auth/logout', { method: 'POST' })
  },
}

import type { AuthUser } from './auth.types.js'

export const homeForUser = (user: AuthUser) =>
  user.role === 'DOCTOR' ? '/doctor/patients' : '/dashboard'

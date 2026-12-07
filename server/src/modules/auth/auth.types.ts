export const userRoles = ['PATIENT', 'DOCTOR'] as const

export type UserRole = (typeof userRoles)[number]

export interface PublicUser {
  id: string
  name: string
  email: string
  role: UserRole
  createdAt: Date
}

export interface AuthUserRecord extends PublicUser {
  passwordHash: string
}

export interface CreatePatientInput {
  name: string
  email: string
  passwordHash: string
}

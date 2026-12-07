import type { PrismaClient } from '../../generated/prisma/client.js'
import type { AuthUserRecord, CreatePatientInput } from './auth.types.js'

export interface AuthUserRepository {
  createPatient(input: CreatePatientInput): Promise<AuthUserRecord>
  findByEmail(email: string): Promise<AuthUserRecord | null>
  findById(id: string): Promise<AuthUserRecord | null>
}

export class PrismaAuthUserRepository implements AuthUserRepository {
  constructor(private readonly client: PrismaClient) {}

  createPatient(input: CreatePatientInput) {
    return this.client.user.create({
      data: {
        ...input,
        role: 'PATIENT',
      },
    })
  }

  findByEmail(email: string) {
    return this.client.user.findUnique({ where: { email } })
  }

  findById(id: string) {
    return this.client.user.findUnique({ where: { id } })
  }
}

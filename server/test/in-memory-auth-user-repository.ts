import { randomUUID } from 'node:crypto'

import type { AuthUserRepository } from '../src/modules/auth/auth.repository.js'
import type {
  AuthUserRecord,
  CreatePatientInput,
} from '../src/modules/auth/auth.types.js'

export class InMemoryAuthUserRepository implements AuthUserRepository {
  private readonly users = new Map<string, AuthUserRecord>()

  constructor(initialUsers: AuthUserRecord[] = []) {
    for (const user of initialUsers) {
      this.users.set(user.email, user)
    }
  }

  async createPatient(input: CreatePatientInput) {
    if (this.users.has(input.email)) {
      throw Object.assign(new Error('Unique constraint failed.'), {
        code: 'P2002',
      })
    }

    const user: AuthUserRecord = {
      ...input,
      id: randomUUID(),
      role: 'PATIENT',
      createdAt: new Date('2026-10-15T00:00:00.000Z'),
    }

    this.users.set(user.email, user)
    return user
  }

  async findByEmail(email: string) {
    return this.users.get(email) ?? null
  }

  async findById(id: string) {
    return (
      [...this.users.values()].find((candidate) => candidate.id === id) ?? null
    )
  }
}

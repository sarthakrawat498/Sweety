import bcrypt from 'bcrypt'

import { AppError } from '../../errors/app-error.js'
import type { AuthUserRepository } from './auth.repository.js'
import type { LoginInput, RegisterInput } from './auth.schemas.js'
import type { AuthUserRecord, PublicUser } from './auth.types.js'

const normalizeEmail = (email: string) => email.trim().toLowerCase()

const isUniqueConstraintError = (error: unknown) =>
  typeof error === 'object' &&
  error !== null &&
  'code' in error &&
  error.code === 'P2002'

const toPublicUser = (user: AuthUserRecord): PublicUser => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
})

export class AuthService {
  constructor(
    private readonly users: AuthUserRepository,
    private readonly bcryptCost = 12,
  ) {}

  async register(input: RegisterInput): Promise<PublicUser> {
    const email = normalizeEmail(input.email)
    const existingUser = await this.users.findByEmail(email)

    if (existingUser) {
      throw new AppError(
        409,
        'EMAIL_ALREADY_REGISTERED',
        'An account with this email already exists.',
        { email: 'An account with this email already exists.' },
      )
    }

    const passwordHash = await bcrypt.hash(input.password, this.bcryptCost)

    try {
      const user = await this.users.createPatient({
        name: input.name.trim(),
        email,
        passwordHash,
      })

      return toPublicUser(user)
    } catch (error: unknown) {
      if (isUniqueConstraintError(error)) {
        throw new AppError(
          409,
          'EMAIL_ALREADY_REGISTERED',
          'An account with this email already exists.',
          { email: 'An account with this email already exists.' },
        )
      }

      throw error
    }
  }

  async login(input: LoginInput): Promise<PublicUser> {
    const user = await this.users.findByEmail(normalizeEmail(input.email))
    const passwordMatches =
      user && (await bcrypt.compare(input.password, user.passwordHash))

    if (!user || !passwordMatches) {
      throw new AppError(
        401,
        'INVALID_CREDENTIALS',
        'Email or password is incorrect.',
      )
    }

    return toPublicUser(user)
  }

  async getUserById(id: string): Promise<PublicUser | null> {
    const user = await this.users.findById(id)
    return user ? toPublicUser(user) : null
  }
}

import { env } from '../../config/env.js'
import { prisma } from '../../db/prisma.js'
import { PrismaAuthUserRepository } from './auth.repository.js'
import { createAuthRouter } from './auth.routes.js'
import { AuthService } from './auth.service.js'
import { AuthTokenService } from './auth.tokens.js'

export const createProductionAuthModule = () => {
  const users = new PrismaAuthUserRepository(prisma)
  const authService = new AuthService(users)
  const tokens = new AuthTokenService(env.JWT_SECRET)

  return {
    authService,
    tokens,
    router: createAuthRouter({
      authService,
      tokens,
      secureCookies: env.NODE_ENV === 'production',
    }),
  }
}

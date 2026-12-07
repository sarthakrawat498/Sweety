import { Router, type CookieOptions, type Response } from 'express'

import { AppError } from '../../errors/app-error.js'
import { authCookieName, authenticate } from './auth.middleware.js'
import { loginSchema, registerSchema } from './auth.schemas.js'
import type { AuthService } from './auth.service.js'
import type { AuthTokenService } from './auth.tokens.js'
import type { PublicUser } from './auth.types.js'

interface AuthRouterOptions {
  authService: AuthService
  tokens: AuthTokenService
  secureCookies: boolean
}

const cookieMaxAge = 7 * 24 * 60 * 60 * 1000

export const createAuthRouter = ({
  authService,
  tokens,
  secureCookies,
}: AuthRouterOptions) => {
  const router = Router()
  const cookieOptions: CookieOptions = {
    httpOnly: true,
    maxAge: cookieMaxAge,
    path: '/',
    sameSite: 'lax',
    secure: secureCookies,
  }
  const requireAuthentication = authenticate(authService, tokens)

  const issueSession = (response: Response, user: PublicUser) => {
    const token = tokens.sign({ userId: user.id, role: user.role })
    response.cookie(authCookieName, token, cookieOptions)
  }

  router.post('/register', async (request, response) => {
    const input = registerSchema.parse(request.body)
    const user = await authService.register(input)
    issueSession(response, user)
    response.status(201).json({ user })
  })

  router.post('/login', async (request, response) => {
    const input = loginSchema.parse(request.body)
    const user = await authService.login(input)
    issueSession(response, user)
    response.status(200).json({ user })
  })

  router.post('/logout', (_request, response) => {
    response.clearCookie(authCookieName, {
      httpOnly: cookieOptions.httpOnly,
      path: cookieOptions.path,
      sameSite: cookieOptions.sameSite,
      secure: cookieOptions.secure,
    })
    response.status(204).send()
  })

  router.get('/me', requireAuthentication, (request, response) => {
    if (!request.authUser) {
      throw new AppError(401, 'UNAUTHORIZED', 'Please log in to continue.')
    }

    response.status(200).json({ user: request.authUser })
  })

  return router
}

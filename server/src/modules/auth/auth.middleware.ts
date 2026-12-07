import type { RequestHandler } from 'express'

import { AppError } from '../../errors/app-error.js'
import type { AuthService } from './auth.service.js'
import type { AuthTokenService } from './auth.tokens.js'
import type { UserRole } from './auth.types.js'

export const authCookieName = 'sweety_session'

export const authenticate = (
  authService: AuthService,
  tokens: AuthTokenService,
): RequestHandler => {
  return async (request, _response, next) => {
    const token = request.cookies?.[authCookieName] as unknown

    if (typeof token !== 'string') {
      next(new AppError(401, 'UNAUTHORIZED', 'Please log in to continue.'))
      return
    }

    try {
      const payload = tokens.verify(token)
      const user = await authService.getUserById(payload.userId)

      if (!user || user.role !== payload.role) {
        next(new AppError(401, 'UNAUTHORIZED', 'Please log in to continue.'))
        return
      }

      request.authUser = user
      next()
    } catch {
      next(new AppError(401, 'UNAUTHORIZED', 'Please log in to continue.'))
    }
  }
}

export const requireRole = (...roles: UserRole[]): RequestHandler => {
  return (request, _response, next) => {
    if (!request.authUser) {
      next(new AppError(401, 'UNAUTHORIZED', 'Please log in to continue.'))
      return
    }

    if (!roles.includes(request.authUser.role)) {
      next(
        new AppError(
          403,
          'FORBIDDEN',
          'You do not have permission to access this resource.',
        ),
      )
      return
    }

    next()
  }
}

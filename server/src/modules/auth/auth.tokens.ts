import jwt, { type JwtPayload } from 'jsonwebtoken'

import { userRoles, type UserRole } from './auth.types.js'

const issuer = 'sweety-api'
const audience = 'sweety-web'

export interface AuthTokenPayload {
  userId: string
  role: UserRole
}

const hasValidRole = (role: unknown): role is UserRole =>
  typeof role === 'string' && userRoles.some((candidate) => candidate === role)

export class AuthTokenService {
  constructor(private readonly secret: string) {}

  sign(payload: AuthTokenPayload) {
    return jwt.sign({ role: payload.role }, this.secret, {
      algorithm: 'HS256',
      audience,
      expiresIn: '7d',
      issuer,
      subject: payload.userId,
    })
  }

  verify(token: string): AuthTokenPayload {
    const decoded = jwt.verify(token, this.secret, {
      algorithms: ['HS256'],
      audience,
      issuer,
    }) as JwtPayload

    if (!decoded.sub || !hasValidRole(decoded.role)) {
      throw new Error('Invalid authentication token payload.')
    }

    return { userId: decoded.sub, role: decoded.role }
  }
}

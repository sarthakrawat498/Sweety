import cookieParser from 'cookie-parser'
import express from 'express'
import request from 'supertest'
import { describe, expect, it } from 'vitest'

import { errorHandler } from '../src/middleware/error-handler.js'
import {
  authenticate,
  authCookieName,
  requireRole,
} from '../src/modules/auth/auth.middleware.js'
import { AuthService } from '../src/modules/auth/auth.service.js'
import { AuthTokenService } from '../src/modules/auth/auth.tokens.js'
import type { AuthUserRecord } from '../src/modules/auth/auth.types.js'
import { InMemoryAuthUserRepository } from './in-memory-auth-user-repository.js'

const testSecret = 'test-jwt-secret-that-is-longer-than-32-characters'

const setup = (user: AuthUserRecord) => {
  const users = new InMemoryAuthUserRepository([user])
  const authService = new AuthService(users, 4)
  const tokens = new AuthTokenService(testSecret)
  const app = express()

  app.use(cookieParser())
  app.get(
    '/doctor-only',
    authenticate(authService, tokens),
    requireRole('DOCTOR'),
    (_request, response) => response.status(200).json({ allowed: true }),
  )
  app.use(errorHandler)

  const token = tokens.sign({ userId: user.id, role: user.role })

  return { app, token }
}

describe('role-aware authentication middleware', () => {
  it('allows a doctor through a doctor-only route', async () => {
    const doctor: AuthUserRecord = {
      id: '00000000-0000-4000-8000-000000000020',
      name: 'Dr. Maya Kapoor',
      email: 'doctor@example.com',
      passwordHash: 'unused',
      role: 'DOCTOR',
      createdAt: new Date('2026-10-15T00:00:00.000Z'),
    }
    const { app, token } = setup(doctor)

    const response = await request(app)
      .get('/doctor-only')
      .set('Cookie', `${authCookieName}=${token}`)

    expect(response.status).toBe(200)
    expect(response.body).toEqual({ allowed: true })
  })

  it('forbids a patient from a doctor-only route', async () => {
    const patient: AuthUserRecord = {
      id: '00000000-0000-4000-8000-000000000021',
      name: 'Aarav Sharma',
      email: 'patient@example.com',
      passwordHash: 'unused',
      role: 'PATIENT',
      createdAt: new Date('2026-10-15T00:00:00.000Z'),
    }
    const { app, token } = setup(patient)

    const response = await request(app)
      .get('/doctor-only')
      .set('Cookie', `${authCookieName}=${token}`)

    expect(response.status).toBe(403)
    expect(response.body.error.code).toBe('FORBIDDEN')
  })

  it('rejects a request without a session', async () => {
    const doctor: AuthUserRecord = {
      id: '00000000-0000-4000-8000-000000000022',
      name: 'Dr. Maya Kapoor',
      email: 'doctor@example.com',
      passwordHash: 'unused',
      role: 'DOCTOR',
      createdAt: new Date('2026-10-15T00:00:00.000Z'),
    }
    const { app } = setup(doctor)

    const response = await request(app).get('/doctor-only')

    expect(response.status).toBe(401)
    expect(response.body.error.code).toBe('UNAUTHORIZED')
  })
})

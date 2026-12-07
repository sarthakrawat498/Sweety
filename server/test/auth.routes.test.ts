import bcrypt from 'bcrypt'
import request from 'supertest'
import { describe, expect, it } from 'vitest'

import { createApp } from '../src/app.js'
import { createAuthRouter } from '../src/modules/auth/auth.routes.js'
import { AuthService } from '../src/modules/auth/auth.service.js'
import { AuthTokenService } from '../src/modules/auth/auth.tokens.js'
import type { AuthUserRecord } from '../src/modules/auth/auth.types.js'
import { InMemoryAuthUserRepository } from './in-memory-auth-user-repository.js'

const testSecret = 'test-jwt-secret-that-is-longer-than-32-characters'

const setup = (initialUsers: AuthUserRecord[] = []) => {
  const users = new InMemoryAuthUserRepository(initialUsers)
  const authService = new AuthService(users, 4)
  const tokens = new AuthTokenService(testSecret)
  const authRouter = createAuthRouter({
    authService,
    tokens,
    secureCookies: false,
  })

  return {
    app: createApp({ authRouter }),
    users,
  }
}

describe('authentication routes', () => {
  it('registers a patient, hashes the password, and starts a session', async () => {
    const { app, users } = setup()

    const response = await request(app).post('/api/auth/register').send({
      name: '  Aarav Sharma  ',
      email: '  AARAV@EXAMPLE.COM ',
      password: 'PatientPass123!',
    })

    expect(response.status).toBe(201)
    expect(response.body.user).toMatchObject({
      name: 'Aarav Sharma',
      email: 'aarav@example.com',
      role: 'PATIENT',
    })
    expect(response.body.user).not.toHaveProperty('passwordHash')
    expect(response.headers['set-cookie']?.[0]).toContain('sweety_session=')
    expect(response.headers['set-cookie']?.[0]).toContain('HttpOnly')
    expect(response.headers['set-cookie']?.[0]).toContain('SameSite=Lax')

    const storedUser = await users.findByEmail('aarav@example.com')
    expect(storedUser?.passwordHash).not.toBe('PatientPass123!')
    expect(
      await bcrypt.compare('PatientPass123!', storedUser?.passwordHash ?? ''),
    ).toBe(true)
  })

  it('rejects role injection during public registration', async () => {
    const { app, users } = setup()

    const response = await request(app).post('/api/auth/register').send({
      name: 'Fake Doctor',
      email: 'fake-doctor@example.com',
      password: 'PatientPass123!',
      role: 'DOCTOR',
    })

    expect(response.status).toBe(400)
    expect(response.body.error.code).toBe('VALIDATION_ERROR')
    expect(await users.findByEmail('fake-doctor@example.com')).toBeNull()
  })

  it('returns a clear conflict for an existing email', async () => {
    const passwordHash = await bcrypt.hash('ExistingPass123!', 4)
    const existingUser: AuthUserRecord = {
      id: '00000000-0000-4000-8000-000000000010',
      name: 'Existing Patient',
      email: 'existing@example.com',
      passwordHash,
      role: 'PATIENT',
      createdAt: new Date('2026-10-15T00:00:00.000Z'),
    }
    const { app } = setup([existingUser])

    const response = await request(app).post('/api/auth/register').send({
      name: 'Existing Patient',
      email: 'EXISTING@example.com',
      password: 'AnotherPass123!',
    })

    expect(response.status).toBe(409)
    expect(response.body.error).toMatchObject({
      code: 'EMAIL_ALREADY_REGISTERED',
      fields: { email: 'An account with this email already exists.' },
    })
  })

  it('logs in a doctor and returns the current user from the session cookie', async () => {
    const passwordHash = await bcrypt.hash('DoctorPass123!', 4)
    const doctor: AuthUserRecord = {
      id: '00000000-0000-4000-8000-000000000011',
      name: 'Dr. Maya Kapoor',
      email: 'doctor@example.com',
      passwordHash,
      role: 'DOCTOR',
      createdAt: new Date('2026-10-15T00:00:00.000Z'),
    }
    const { app } = setup([doctor])
    const agent = request.agent(app)

    const loginResponse = await agent.post('/api/auth/login').send({
      email: 'DOCTOR@example.com',
      password: 'DoctorPass123!',
    })
    const meResponse = await agent.get('/api/auth/me')

    expect(loginResponse.status).toBe(200)
    expect(loginResponse.body.user.role).toBe('DOCTOR')
    expect(meResponse.status).toBe(200)
    expect(meResponse.body.user).toMatchObject({
      id: doctor.id,
      email: doctor.email,
      role: 'DOCTOR',
    })
  })

  it('uses one generic error for an unknown email or wrong password', async () => {
    const { app } = setup()

    const response = await request(app).post('/api/auth/login').send({
      email: 'missing@example.com',
      password: 'WrongPass123!',
    })

    expect(response.status).toBe(401)
    expect(response.body.error).toEqual({
      code: 'INVALID_CREDENTIALS',
      message: 'Email or password is incorrect.',
    })
  })

  it('clears the session on logout', async () => {
    const { app } = setup()
    const agent = request.agent(app)

    await agent.post('/api/auth/register').send({
      name: 'Aarav Sharma',
      email: 'aarav@example.com',
      password: 'PatientPass123!',
    })

    const logoutResponse = await agent.post('/api/auth/logout')
    const meResponse = await agent.get('/api/auth/me')

    expect(logoutResponse.status).toBe(204)
    expect(logoutResponse.headers['set-cookie']?.[0]).toContain(
      'sweety_session=',
    )
    expect(meResponse.status).toBe(401)
    expect(meResponse.body.error.code).toBe('UNAUTHORIZED')
  })
})

import { Router } from 'express'
import request from 'supertest'
import { describe, expect, it } from 'vitest'

import { createApp } from '../src/app.js'
import { authCookieName } from '../src/modules/auth/auth.middleware.js'
import { AuthService } from '../src/modules/auth/auth.service.js'
import { AuthTokenService } from '../src/modules/auth/auth.tokens.js'
import type {
  AuthUserRecord,
  UserRole,
} from '../src/modules/auth/auth.types.js'
import { createReadingRouter } from '../src/modules/readings/reading.routes.js'
import { ReadingService } from '../src/modules/readings/reading.service.js'
import type {
  ReadingRecord,
  ReadingSlot,
} from '../src/modules/readings/reading.types.js'
import { InMemoryAuthUserRepository } from './in-memory-auth-user-repository.js'
import { InMemoryReadingRepository } from './in-memory-reading-repository.js'

const testSecret = 'test-jwt-secret-that-is-longer-than-32-characters'
const patientId = '00000000-0000-4000-8000-000000000100'
const otherPatientId = '00000000-0000-4000-8000-000000000101'

const makeUser = (id: string, role: UserRole): AuthUserRecord => ({
  id,
  name: role === 'DOCTOR' ? 'Dr. Maya Kapoor' : 'Aarav Sharma',
  email: `${id}@example.com`,
  passwordHash: 'unused',
  role,
  createdAt: new Date('2026-10-01T00:00:00.000Z'),
})

const makeReading = (
  id: string,
  userId: string,
  date: string,
  slot: ReadingSlot,
  value = 120,
): ReadingRecord => ({
  id,
  userId,
  date,
  slot,
  value,
  createdAt: new Date(`${date}T09:00:00.000Z`),
  updatedAt: new Date(`${date}T09:00:00.000Z`),
})

const setup = (
  initialReadings: ReadingRecord[] = [],
  role: UserRole = 'PATIENT',
) => {
  const user = makeUser(patientId, role)
  const users = new InMemoryAuthUserRepository([user])
  const readings = new InMemoryReadingRepository(initialReadings)
  const authService = new AuthService(users, 4)
  const tokens = new AuthTokenService(testSecret)
  const readingService = new ReadingService(readings, () => '2026-10-15')
  const readingRouter = createReadingRouter({
    authService,
    readingService,
    tokens,
  })
  const app = createApp({ authRouter: Router(), readingRouter })
  const token = tokens.sign({ userId: user.id, role: user.role })

  return {
    app,
    cookie: `${authCookieName}=${token}`,
    readings,
  }
}

describe('reading routes', () => {
  it('creates a reading for the authenticated patient', async () => {
    const { app, cookie, readings } = setup()

    const response = await request(app)
      .post('/api/readings')
      .set('Cookie', cookie)
      .send({ date: '2026-10-15', slot: 'AFTER_LUNCH', value: 148 })

    expect(response.status).toBe(201)
    expect(response.body.data).toMatchObject({
      userId: patientId,
      date: '2026-10-15',
      slot: 'AFTER_LUNCH',
      value: 148,
    })
    expect(await readings.countForDate(patientId, '2026-10-15')).toBe(1)
  })

  it.each([
    [
      { date: '2026-10-15', slot: 'AFTER_LUNCH' },
      'Please enter a glucose value.',
    ],
    [
      { date: '2026-10-15', slot: 'AFTER_LUNCH', value: 39 },
      'Value must be between 40 and 600 mg/dl.',
    ],
    [
      { date: '2026-10-15', slot: 'AFTER_LUNCH', value: 140.5 },
      'Value must be between 40 and 600 mg/dl.',
    ],
  ])('rejects an invalid glucose value', async (body, message) => {
    const { app, cookie } = setup()

    const response = await request(app)
      .post('/api/readings')
      .set('Cookie', cookie)
      .send(body)

    expect(response.status).toBe(400)
    expect(response.body.error.fields.value).toBe(message)
  })

  it('rejects a future date', async () => {
    const { app, cookie } = setup()

    const response = await request(app)
      .post('/api/readings')
      .set('Cookie', cookie)
      .send({ date: '2026-10-16', slot: 'AFTER_LUNCH', value: 148 })

    expect(response.status).toBe(400)
    expect(response.body.error).toMatchObject({
      code: 'FUTURE_DATE',
      message: 'Date cannot be in the future.',
    })
  })

  it('returns the slot-specific duplicate error', async () => {
    const existing = makeReading(
      '00000000-0000-4000-8000-000000000200',
      patientId,
      '2026-10-15',
      'AFTER_LUNCH',
    )
    const { app, cookie } = setup([existing])

    const response = await request(app)
      .post('/api/readings')
      .set('Cookie', cookie)
      .send({ date: '2026-10-15', slot: 'AFTER_LUNCH', value: 155 })

    expect(response.status).toBe(409)
    expect(response.body.error.message).toBe(
      'You already have an After lunch reading for this date.',
    )
  })

  it('enforces the four-reading daily limit', async () => {
    const readings = [
      makeReading(
        '00000000-0000-4000-8000-000000000201',
        patientId,
        '2026-10-15',
        'MORNING_FASTING',
      ),
      makeReading(
        '00000000-0000-4000-8000-000000000202',
        patientId,
        '2026-10-15',
        'AFTER_BREAKFAST',
      ),
      makeReading(
        '00000000-0000-4000-8000-000000000203',
        patientId,
        '2026-10-15',
        'AFTER_LUNCH',
      ),
      makeReading(
        '00000000-0000-4000-8000-000000000204',
        patientId,
        '2026-10-15',
        'AFTER_DINNER',
      ),
    ]
    const { app, cookie } = setup(readings)

    const response = await request(app)
      .post('/api/readings')
      .set('Cookie', cookie)
      .send({ date: '2026-10-15', slot: 'AFTER_DINNER', value: 160 })

    expect(response.status).toBe(409)
    expect(response.body.error.message).toBe(
      'You can add only 4 readings per day.',
    )
  })

  it('paginates only the authenticated patient readings', async () => {
    const initial = [
      makeReading(
        '00000000-0000-4000-8000-000000000210',
        patientId,
        '2026-10-15',
        'MORNING_FASTING',
      ),
      makeReading(
        '00000000-0000-4000-8000-000000000211',
        patientId,
        '2026-10-14',
        'MORNING_FASTING',
      ),
      makeReading(
        '00000000-0000-4000-8000-000000000212',
        patientId,
        '2026-10-13',
        'MORNING_FASTING',
      ),
      makeReading(
        '00000000-0000-4000-8000-000000000213',
        otherPatientId,
        '2026-10-15',
        'MORNING_FASTING',
      ),
    ]
    const { app, cookie } = setup(initial)

    const response = await request(app)
      .get('/api/readings?page=2&limit=2')
      .set('Cookie', cookie)

    expect(response.status).toBe(200)
    expect(response.body.data).toHaveLength(1)
    expect(response.body.data[0].userId).toBe(patientId)
    expect(response.body.pagination).toEqual({
      page: 2,
      limit: 2,
      total: 3,
      totalPages: 2,
    })
  })

  it('edits an owned reading', async () => {
    const existing = makeReading(
      '00000000-0000-4000-8000-000000000220',
      patientId,
      '2026-10-14',
      'AFTER_LUNCH',
      145,
    )
    const { app, cookie } = setup([existing])

    const response = await request(app)
      .patch(`/api/readings/${existing.id}`)
      .set('Cookie', cookie)
      .send({ slot: 'AFTER_DINNER', value: 162 })

    expect(response.status).toBe(200)
    expect(response.body.data).toMatchObject({
      date: '2026-10-14',
      slot: 'AFTER_DINNER',
      value: 162,
    })
  })

  it('does not reveal or delete another patient reading', async () => {
    const otherReading = makeReading(
      '00000000-0000-4000-8000-000000000230',
      otherPatientId,
      '2026-10-14',
      'AFTER_LUNCH',
    )
    const { app, cookie } = setup([otherReading])

    const editResponse = await request(app)
      .patch(`/api/readings/${otherReading.id}`)
      .set('Cookie', cookie)
      .send({ value: 155 })
    const deleteResponse = await request(app)
      .delete(`/api/readings/${otherReading.id}`)
      .set('Cookie', cookie)

    expect(editResponse.status).toBe(404)
    expect(deleteResponse.status).toBe(404)
  })

  it('allows an owner to delete a reading', async () => {
    const existing = makeReading(
      '00000000-0000-4000-8000-000000000240',
      patientId,
      '2026-10-14',
      'AFTER_LUNCH',
    )
    const { app, cookie, readings } = setup([existing])

    const response = await request(app)
      .delete(`/api/readings/${existing.id}`)
      .set('Cookie', cookie)

    expect(response.status).toBe(204)
    expect(await readings.findOwnedById(existing.id, patientId)).toBeNull()
  })

  it('forbids doctor accounts from patient reading routes', async () => {
    const { app, cookie } = setup([], 'DOCTOR')

    const response = await request(app)
      .get('/api/readings')
      .set('Cookie', cookie)

    expect(response.status).toBe(403)
    expect(response.body.error.code).toBe('FORBIDDEN')
  })
})

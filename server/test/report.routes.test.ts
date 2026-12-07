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
import type {
  ReadingRecord,
  ReadingSlot,
} from '../src/modules/readings/reading.types.js'
import { createReportRouter } from '../src/modules/reports/report.routes.js'
import { ReportService } from '../src/modules/reports/report.service.js'
import { InMemoryAuthUserRepository } from './in-memory-auth-user-repository.js'
import { InMemoryReadingRepository } from './in-memory-reading-repository.js'

const testSecret = 'test-jwt-secret-that-is-longer-than-32-characters'
const patientId = '00000000-0000-4000-8000-000000000300'
const otherPatientId = '00000000-0000-4000-8000-000000000301'

const makeUser = (role: UserRole): AuthUserRecord => ({
  id: patientId,
  name: role === 'DOCTOR' ? 'Dr. Maya Kapoor' : 'Aarav Sharma',
  email: `${role.toLowerCase()}@example.com`,
  passwordHash: 'unused',
  role,
  createdAt: new Date('2026-10-01T00:00:00.000Z'),
})

let readingSequence = 400

const makeReading = (
  userId: string,
  date: string,
  slot: ReadingSlot,
  value: number,
): ReadingRecord => {
  readingSequence += 1
  return {
    id: `00000000-0000-4000-8000-${String(readingSequence).padStart(12, '0')}`,
    userId,
    date,
    slot,
    value,
    createdAt: new Date(`${date}T09:00:00.000Z`),
    updatedAt: new Date(`${date}T09:00:00.000Z`),
  }
}

const setup = (
  initialReadings: ReadingRecord[] = [],
  role: UserRole = 'PATIENT',
) => {
  const user = makeUser(role)
  const users = new InMemoryAuthUserRepository([user])
  const readings = new InMemoryReadingRepository(initialReadings)
  const authService = new AuthService(users, 4)
  const tokens = new AuthTokenService(testSecret)
  const reportService = new ReportService(readings, () => '2026-10-15')
  const reportRouter = createReportRouter({
    authService,
    reportService,
    tokens,
  })
  const app = createApp({ authRouter: Router(), reportRouter })
  const token = tokens.sign({ userId: user.id, role: user.role })

  return { app, cookie: `${authCookieName}=${token}` }
}

describe('report routes', () => {
  it('returns a rounded daily summary and readings in clinical slot order', async () => {
    const readings = [
      makeReading(patientId, '2026-10-15', 'AFTER_DINNER', 164),
      makeReading(patientId, '2026-10-15', 'AFTER_LUNCH', 151),
      makeReading(patientId, '2026-10-15', 'MORNING_FASTING', 88),
      makeReading(patientId, '2026-10-15', 'AFTER_BREAKFAST', 142),
      makeReading(otherPatientId, '2026-10-15', 'MORNING_FASTING', 600),
    ]
    const { app, cookie } = setup(readings)

    const response = await request(app)
      .get('/api/reports/daily?date=2026-10-15')
      .set('Cookie', cookie)

    expect(response.status).toBe(200)
    expect(response.body.range).toEqual({
      from: '2026-10-15',
      to: '2026-10-15',
    })
    expect(response.body.summary).toEqual({
      highest: 164,
      lowest: 88,
      average: 136.3,
      count: 4,
    })
    expect(
      response.body.readings.map((reading: { slot: string }) => reading.slot),
    ).toEqual([
      'MORNING_FASTING',
      'AFTER_BREAKFAST',
      'AFTER_LUNCH',
      'AFTER_DINNER',
    ])
  })

  it('returns nullable summary values for an empty report', async () => {
    const { app, cookie } = setup()

    const response = await request(app)
      .get('/api/reports/daily?date=2026-10-15')
      .set('Cookie', cookie)

    expect(response.status).toBe(200)
    expect(response.body.summary).toEqual({
      highest: null,
      lowest: null,
      average: null,
      count: 0,
    })
    expect(response.body.readings).toEqual([])
  })

  it('uses the first of the month through the selected date for month-to-date', async () => {
    const readings = [
      makeReading(patientId, '2026-09-30', 'MORNING_FASTING', 200),
      makeReading(patientId, '2026-10-01', 'MORNING_FASTING', 100),
      makeReading(patientId, '2026-10-15', 'AFTER_LUNCH', 150),
      makeReading(patientId, '2026-10-16', 'MORNING_FASTING', 300),
    ]
    const { app, cookie } = setup(readings)

    const response = await request(app)
      .get('/api/reports/month-to-date?date=2026-10-15')
      .set('Cookie', cookie)

    expect(response.status).toBe(200)
    expect(response.body.range).toEqual({
      from: '2026-10-01',
      to: '2026-10-15',
    })
    expect(response.body.summary).toEqual({
      highest: 150,
      lowest: 100,
      average: 125,
      count: 2,
    })
  })

  it('reports the complete previous calendar month', async () => {
    const readings = [
      makeReading(patientId, '2026-08-31', 'MORNING_FASTING', 500),
      makeReading(patientId, '2026-09-01', 'MORNING_FASTING', 90),
      makeReading(patientId, '2026-09-30', 'AFTER_DINNER', 110),
      makeReading(patientId, '2026-10-01', 'MORNING_FASTING', 400),
    ]
    const { app, cookie } = setup(readings)

    const response = await request(app)
      .get('/api/reports/monthly?date=2026-10-15')
      .set('Cookie', cookie)

    expect(response.status).toBe(200)
    expect(response.body.range).toEqual({
      from: '2026-09-01',
      to: '2026-09-30',
    })
    expect(response.body.summary).toEqual({
      highest: 110,
      lowest: 90,
      average: 100,
      count: 2,
    })
  })

  it('rolls the previous month into the prior year for January', async () => {
    const readings = [
      makeReading(patientId, '2025-12-01', 'MORNING_FASTING', 90),
      makeReading(patientId, '2025-12-31', 'AFTER_DINNER', 150),
      makeReading(patientId, '2026-01-01', 'MORNING_FASTING', 300),
    ]
    const { app, cookie } = setup(readings)

    const response = await request(app)
      .get('/api/reports/monthly?date=2026-01-15')
      .set('Cookie', cookie)

    expect(response.status).toBe(200)
    expect(response.body.range).toEqual({
      from: '2025-12-01',
      to: '2025-12-31',
    })
    expect(response.body.summary.count).toBe(2)
  })

  it('returns all selected-month chart points in chronological slot order', async () => {
    const readings = [
      makeReading(patientId, '2026-10-02', 'MORNING_FASTING', 95),
      makeReading(patientId, '2026-10-01', 'AFTER_DINNER', 160),
      makeReading(patientId, '2026-10-01', 'MORNING_FASTING', 90),
      makeReading(patientId, '2026-09-30', 'AFTER_DINNER', 500),
    ]
    const { app, cookie } = setup(readings)

    const response = await request(app)
      .get('/api/reports/chart?month=2026-10')
      .set('Cookie', cookie)

    expect(response.status).toBe(200)
    expect(response.body.range).toEqual({
      from: '2026-10-01',
      to: '2026-10-31',
    })
    expect(
      response.body.data.map(
        (reading: { date: string; slot: string }) =>
          `${reading.date}:${reading.slot}`,
      ),
    ).toEqual([
      '2026-10-01:MORNING_FASTING',
      '2026-10-01:AFTER_DINNER',
      '2026-10-02:MORNING_FASTING',
    ])
  })

  it('rejects future report dates and months', async () => {
    const { app, cookie } = setup()

    const dateResponse = await request(app)
      .get('/api/reports/daily?date=2026-10-16')
      .set('Cookie', cookie)
    const monthResponse = await request(app)
      .get('/api/reports/chart?month=2026-11')
      .set('Cookie', cookie)

    expect(dateResponse.status).toBe(400)
    expect(dateResponse.body.error.code).toBe('FUTURE_DATE')
    expect(monthResponse.status).toBe(400)
    expect(monthResponse.body.error.code).toBe('FUTURE_MONTH')
  })

  it('forbids doctor accounts from patient report routes', async () => {
    const { app, cookie } = setup([], 'DOCTOR')

    const response = await request(app)
      .get('/api/reports/daily?date=2026-10-15')
      .set('Cookie', cookie)

    expect(response.status).toBe(403)
    expect(response.body.error.code).toBe('FORBIDDEN')
  })
})

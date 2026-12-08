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
import { createDoctorRouter } from '../src/modules/doctors/doctor.routes.js'
import { DoctorService } from '../src/modules/doctors/doctor.service.js'
import type { AssignedPatient } from '../src/modules/doctors/doctor.types.js'
import type {
  ReadingRecord,
  ReadingSlot,
} from '../src/modules/readings/reading.types.js'
import { ReportService } from '../src/modules/reports/report.service.js'
import { InMemoryAuthUserRepository } from './in-memory-auth-user-repository.js'
import { InMemoryDoctorPatientRepository } from './in-memory-doctor-patient-repository.js'
import { InMemoryReadingRepository } from './in-memory-reading-repository.js'

const testSecret = 'test-jwt-secret-that-is-longer-than-32-characters'
const doctorId = '00000000-0000-4000-8000-000000000500'
const patientId = '00000000-0000-4000-8000-000000000501'
const unassignedPatientId = '00000000-0000-4000-8000-000000000502'

const makeAuthUser = (role: UserRole): AuthUserRecord => ({
  id: doctorId,
  name: role === 'DOCTOR' ? 'Dr. Maya Kapoor' : 'Aarav Sharma',
  email: `${role.toLowerCase()}@example.com`,
  passwordHash: 'unused',
  role,
  createdAt: new Date('2026-10-01T00:00:00.000Z'),
})

const assignedPatient: AssignedPatient = {
  id: patientId,
  name: 'Aarav Sharma',
  email: 'patient@example.com',
  createdAt: new Date('2026-10-01T00:00:00.000Z'),
}

let readingSequence = 600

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

interface SetupOptions {
  role?: UserRole
  patients?: AssignedPatient[]
  readings?: ReadingRecord[]
}

const setup = ({
  role = 'DOCTOR',
  patients = [assignedPatient],
  readings = [],
}: SetupOptions = {}) => {
  const user = makeAuthUser(role)
  const users = new InMemoryAuthUserRepository([user])
  const assignments = new InMemoryDoctorPatientRepository(
    patients.map((patient) => ({ doctorId, patient })),
  )
  const readingRepository = new InMemoryReadingRepository(readings)
  const authService = new AuthService(users, 4)
  const tokens = new AuthTokenService(testSecret)
  const reports = new ReportService(readingRepository, () => '2026-10-15')
  const doctorService = new DoctorService(
    assignments,
    readingRepository,
    reports,
  )
  const doctorRouter = createDoctorRouter({
    authService,
    doctorService,
    tokens,
  })
  const app = createApp({ authRouter: Router(), doctorRouter })
  const token = tokens.sign({ userId: user.id, role: user.role })

  return { app, cookie: `${authCookieName}=${token}`, readingRepository }
}

describe('doctor routes', () => {
  it('lists only assigned patients with pagination', async () => {
    const patients = [
      assignedPatient,
      {
        id: '00000000-0000-4000-8000-000000000503',
        name: 'Meera Iyer',
        email: 'meera@example.com',
        createdAt: new Date('2026-10-02T00:00:00.000Z'),
      },
      {
        id: '00000000-0000-4000-8000-000000000504',
        name: 'Kabir Singh',
        email: 'kabir@example.com',
        createdAt: new Date('2026-10-03T00:00:00.000Z'),
      },
    ]
    const { app, cookie } = setup({ patients })

    const response = await request(app)
      .get('/api/doctor/patients?page=2&limit=2')
      .set('Cookie', cookie)

    expect(response.status).toBe(200)
    expect(response.body.data).toHaveLength(1)
    expect(response.body.data[0].id).toBe(patients[2]!.id)
    expect(response.body.data[0]).not.toHaveProperty('passwordHash')
    expect(response.body.pagination).toEqual({
      page: 2,
      limit: 2,
      total: 3,
      totalPages: 2,
    })
  })

  it('lists readings for an assigned patient only', async () => {
    const readings = [
      makeReading(patientId, '2026-10-15', 'MORNING_FASTING', 90),
      makeReading(patientId, '2026-10-14', 'AFTER_DINNER', 160),
      makeReading(unassignedPatientId, '2026-10-15', 'MORNING_FASTING', 500),
    ]
    const { app, cookie } = setup({ readings })

    const response = await request(app)
      .get(`/api/doctor/patients/${patientId}/readings?page=1&limit=20`)
      .set('Cookie', cookie)

    expect(response.status).toBe(200)
    expect(response.body.data).toHaveLength(2)
    expect(
      response.body.data.every(
        (reading: { userId: string }) => reading.userId === patientId,
      ),
    ).toBe(true)
  })

  it.each([
    [
      `/api/doctor/patients/${patientId}/reports/daily?date=2026-10-15`,
      '2026-10-15',
    ],
    [
      `/api/doctor/patients/${patientId}/reports/month-to-date?date=2026-10-15`,
      '2026-10-01',
    ],
    [
      `/api/doctor/patients/${patientId}/reports/monthly?date=2026-10-15`,
      '2026-09-01',
    ],
    [
      `/api/doctor/patients/${patientId}/reports/chart?month=2026-10`,
      '2026-10-01',
    ],
  ])('returns assigned patient report data', async (path, expectedFrom) => {
    const readings = [
      makeReading(patientId, '2026-09-15', 'MORNING_FASTING', 100),
      makeReading(patientId, '2026-10-15', 'AFTER_LUNCH', 150),
    ]
    const { app, cookie } = setup({ readings })

    const response = await request(app).get(path).set('Cookie', cookie)

    expect(response.status).toBe(200)
    expect(response.body.range.from).toBe(expectedFrom)
  })

  it.each([
    `/api/doctor/patients/${unassignedPatientId}/readings`,
    `/api/doctor/patients/${unassignedPatientId}/reports/daily?date=2026-10-15`,
  ])('conceals unassigned patients with a not-found response', async (path) => {
    const { app, cookie } = setup({
      readings: [
        makeReading(unassignedPatientId, '2026-10-15', 'MORNING_FASTING', 500),
      ],
    })

    const response = await request(app).get(path).set('Cookie', cookie)

    expect(response.status).toBe(404)
    expect(response.body.error).toEqual({
      code: 'PATIENT_NOT_FOUND',
      message: 'Patient not found.',
    })
  })

  it('does not expose mutation routes to doctors', async () => {
    const reading = makeReading(patientId, '2026-10-15', 'MORNING_FASTING', 90)
    const { app, cookie, readingRepository } = setup({ readings: [reading] })

    const response = await request(app)
      .delete(`/api/doctor/patients/${patientId}/readings/${reading.id}`)
      .set('Cookie', cookie)

    expect(response.status).toBe(404)
    expect(
      await readingRepository.findOwnedById(reading.id, patientId),
    ).not.toBeNull()
  })

  it('forbids patient accounts from doctor routes', async () => {
    const { app, cookie } = setup({ role: 'PATIENT' })

    const response = await request(app)
      .get('/api/doctor/patients')
      .set('Cookie', cookie)

    expect(response.status).toBe(403)
    expect(response.body.error.code).toBe('FORBIDDEN')
  })
})

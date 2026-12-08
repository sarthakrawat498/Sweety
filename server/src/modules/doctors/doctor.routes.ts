import { Router } from 'express'

import { authenticate, requireRole } from '../auth/auth.middleware.js'
import type { AuthService } from '../auth/auth.service.js'
import type { AuthTokenService } from '../auth/auth.tokens.js'
import { readingListQuerySchema } from '../readings/reading.schemas.js'
import {
  reportDateQuerySchema,
  reportMonthQuerySchema,
} from '../reports/report.schemas.js'
import type { DoctorService } from './doctor.service.js'
import { patientIdSchema, patientListQuerySchema } from './doctor.schemas.js'

interface DoctorRouterOptions {
  authService: AuthService
  doctorService: DoctorService
  tokens: AuthTokenService
}

export const createDoctorRouter = ({
  authService,
  doctorService,
  tokens,
}: DoctorRouterOptions) => {
  const router = Router()

  router.use(authenticate(authService, tokens), requireRole('DOCTOR'))

  router.get('/patients', async (request, response) => {
    const query = patientListQuerySchema.parse(request.query)
    response
      .status(200)
      .json(await doctorService.listPatients(request.authUser!.id, query))
  })

  router.get('/patients/:patientId/readings', async (request, response) => {
    const patientId = patientIdSchema.parse(request.params.patientId)
    const query = readingListQuerySchema.parse(request.query)
    response
      .status(200)
      .json(
        await doctorService.listReadings(
          request.authUser!.id,
          patientId,
          query,
        ),
      )
  })

  router.get(
    '/patients/:patientId/reports/daily',
    async (request, response) => {
      const patientId = patientIdSchema.parse(request.params.patientId)
      const { date } = reportDateQuerySchema.parse(request.query)
      response
        .status(200)
        .json(
          await doctorService.dailyReport(
            request.authUser!.id,
            patientId,
            date,
          ),
        )
    },
  )

  router.get(
    '/patients/:patientId/reports/month-to-date',
    async (request, response) => {
      const patientId = patientIdSchema.parse(request.params.patientId)
      const { date } = reportDateQuerySchema.parse(request.query)
      response
        .status(200)
        .json(
          await doctorService.monthToDateReport(
            request.authUser!.id,
            patientId,
            date,
          ),
        )
    },
  )

  router.get(
    '/patients/:patientId/reports/monthly',
    async (request, response) => {
      const patientId = patientIdSchema.parse(request.params.patientId)
      const { date } = reportDateQuerySchema.parse(request.query)
      response
        .status(200)
        .json(
          await doctorService.previousMonthReport(
            request.authUser!.id,
            patientId,
            date,
          ),
        )
    },
  )

  router.get(
    '/patients/:patientId/reports/chart',
    async (request, response) => {
      const patientId = patientIdSchema.parse(request.params.patientId)
      const { month } = reportMonthQuerySchema.parse(request.query)
      response
        .status(200)
        .json(await doctorService.chart(request.authUser!.id, patientId, month))
    },
  )

  return router
}

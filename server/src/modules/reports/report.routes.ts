import { Router } from 'express'

import { authenticate, requireRole } from '../auth/auth.middleware.js'
import type { AuthService } from '../auth/auth.service.js'
import type { AuthTokenService } from '../auth/auth.tokens.js'
import {
  reportDateQuerySchema,
  reportMonthQuerySchema,
} from './report.schemas.js'
import type { ReportService } from './report.service.js'

interface ReportRouterOptions {
  authService: AuthService
  reportService: ReportService
  tokens: AuthTokenService
}

export const createReportRouter = ({
  authService,
  reportService,
  tokens,
}: ReportRouterOptions) => {
  const router = Router()

  router.use(authenticate(authService, tokens), requireRole('PATIENT'))

  router.get('/daily', async (request, response) => {
    const { date } = reportDateQuerySchema.parse(request.query)
    response
      .status(200)
      .json(await reportService.daily(request.authUser!.id, date))
  })

  router.get('/month-to-date', async (request, response) => {
    const { date } = reportDateQuerySchema.parse(request.query)
    response
      .status(200)
      .json(await reportService.monthToDate(request.authUser!.id, date))
  })

  router.get('/monthly', async (request, response) => {
    const { date } = reportDateQuerySchema.parse(request.query)
    response
      .status(200)
      .json(await reportService.previousMonth(request.authUser!.id, date))
  })

  router.get('/chart', async (request, response) => {
    const { month } = reportMonthQuerySchema.parse(request.query)
    response
      .status(200)
      .json(await reportService.chart(request.authUser!.id, month))
  })

  return router
}

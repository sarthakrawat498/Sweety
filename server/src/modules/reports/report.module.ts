import { env } from '../../config/env.js'
import { prisma } from '../../db/prisma.js'
import { currentDateInTimeZone } from '../../utils/calendar-date.js'
import type { AuthService } from '../auth/auth.service.js'
import type { AuthTokenService } from '../auth/auth.tokens.js'
import { PrismaReadingRepository } from '../readings/reading.repository.js'
import { createReportRouter } from './report.routes.js'
import { ReportService } from './report.service.js'

interface ReportModuleOptions {
  authService: AuthService
  tokens: AuthTokenService
}

export const createProductionReportRouter = ({
  authService,
  tokens,
}: ReportModuleOptions) => {
  const readings = new PrismaReadingRepository(prisma)
  const reportService = new ReportService(readings, () =>
    currentDateInTimeZone(env.APP_TIMEZONE),
  )

  return createReportRouter({ authService, reportService, tokens })
}

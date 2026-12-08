import { env } from '../../config/env.js'
import { prisma } from '../../db/prisma.js'
import { currentDateInTimeZone } from '../../utils/calendar-date.js'
import type { AuthService } from '../auth/auth.service.js'
import type { AuthTokenService } from '../auth/auth.tokens.js'
import { PrismaReadingRepository } from '../readings/reading.repository.js'
import { ReportService } from '../reports/report.service.js'
import { PrismaDoctorPatientRepository } from './doctor.repository.js'
import { createDoctorRouter } from './doctor.routes.js'
import { DoctorService } from './doctor.service.js'

interface DoctorModuleOptions {
  authService: AuthService
  tokens: AuthTokenService
}

export const createProductionDoctorRouter = ({
  authService,
  tokens,
}: DoctorModuleOptions) => {
  const assignments = new PrismaDoctorPatientRepository(prisma)
  const readings = new PrismaReadingRepository(prisma)
  const reports = new ReportService(readings, () =>
    currentDateInTimeZone(env.APP_TIMEZONE),
  )
  const doctorService = new DoctorService(assignments, readings, reports)

  return createDoctorRouter({ authService, doctorService, tokens })
}

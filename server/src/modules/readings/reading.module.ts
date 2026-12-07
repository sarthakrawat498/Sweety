import { env } from '../../config/env.js'
import { prisma } from '../../db/prisma.js'
import { currentDateInTimeZone } from '../../utils/calendar-date.js'
import type { AuthService } from '../auth/auth.service.js'
import type { AuthTokenService } from '../auth/auth.tokens.js'
import { PrismaReadingRepository } from './reading.repository.js'
import { createReadingRouter } from './reading.routes.js'
import { ReadingService } from './reading.service.js'

interface ReadingModuleOptions {
  authService: AuthService
  tokens: AuthTokenService
}

export const createProductionReadingRouter = ({
  authService,
  tokens,
}: ReadingModuleOptions) => {
  const readings = new PrismaReadingRepository(prisma)
  const readingService = new ReadingService(readings, () =>
    currentDateInTimeZone(env.APP_TIMEZONE),
  )

  return createReadingRouter({ authService, readingService, tokens })
}

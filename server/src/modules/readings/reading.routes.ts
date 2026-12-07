import { Router } from 'express'

import { authenticate, requireRole } from '../auth/auth.middleware.js'
import type { AuthService } from '../auth/auth.service.js'
import type { AuthTokenService } from '../auth/auth.tokens.js'
import {
  createReadingSchema,
  readingIdSchema,
  readingListQuerySchema,
  updateReadingSchema,
} from './reading.schemas.js'
import type { ReadingService } from './reading.service.js'

interface ReadingRouterOptions {
  authService: AuthService
  readingService: ReadingService
  tokens: AuthTokenService
}

export const createReadingRouter = ({
  authService,
  readingService,
  tokens,
}: ReadingRouterOptions) => {
  const router = Router()

  router.use(authenticate(authService, tokens), requireRole('PATIENT'))

  router.get('/', async (request, response) => {
    const query = readingListQuerySchema.parse(request.query)
    const result = await readingService.list(request.authUser!.id, query)
    response.status(200).json(result)
  })

  router.post('/', async (request, response) => {
    const input = createReadingSchema.parse(request.body)
    const reading = await readingService.create(request.authUser!.id, input)
    response.status(201).json({ data: reading })
  })

  router.patch('/:id', async (request, response) => {
    const id = readingIdSchema.parse(request.params.id)
    const input = updateReadingSchema.parse(request.body)
    const reading = await readingService.update(request.authUser!.id, id, input)
    response.status(200).json({ data: reading })
  })

  router.delete('/:id', async (request, response) => {
    const id = readingIdSchema.parse(request.params.id)
    await readingService.delete(request.authUser!.id, id)
    response.status(204).send()
  })

  return router
}

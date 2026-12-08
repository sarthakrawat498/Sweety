import { z } from 'zod'

export const patientIdSchema = z.string().uuid('Invalid patient ID.')

export const patientListQuerySchema = z.strictObject({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

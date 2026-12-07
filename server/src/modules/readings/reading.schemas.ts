import { z } from 'zod'

import { isCalendarDate } from '../../utils/calendar-date.js'
import { readingSlots } from './reading.types.js'

const valueError = 'Value must be between 40 and 600 mg/dl.'

const glucoseValueSchema = z
  .number({
    error: (issue) =>
      issue.input === undefined ? 'Please enter a glucose value.' : valueError,
  })
  .int(valueError)
  .min(40, valueError)
  .max(600, valueError)

const readingDateSchema = z
  .string({ error: 'Please select a date.' })
  .refine(isCalendarDate, 'Please enter a valid date.')

const readingSlotSchema = z.enum(readingSlots, {
  error: 'Please select a valid time slot.',
})

export const createReadingSchema = z.strictObject({
  date: readingDateSchema,
  slot: readingSlotSchema,
  value: glucoseValueSchema,
})

export const updateReadingSchema = createReadingSchema
  .partial()
  .refine((input) => Object.keys(input).length > 0, {
    message: 'Provide at least one field to update.',
  })

export const readingIdSchema = z.string().uuid('Invalid reading ID.')

export const readingListQuerySchema = z.strictObject({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

export type CreateReadingInput = z.infer<typeof createReadingSchema>
export type UpdateReadingInput = z.infer<typeof updateReadingSchema>
export type ReadingListQuery = z.infer<typeof readingListQuerySchema>

import { z } from 'zod'

import { readingSlots } from './reading.types.js'

const datePattern = /^(\d{4})-(\d{2})-(\d{2})$/
const valueError = 'Value must be between 40 and 600 mg/dl.'

const isCalendarDate = (value: string) => {
  const match = datePattern.exec(value)
  if (!match) return false
  const [, year, month, day] = match
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)))
  return (
    date.getUTCFullYear() === Number(year) &&
    date.getUTCMonth() === Number(month) - 1 &&
    date.getUTCDate() === Number(day)
  )
}

export const createReadingFormSchema = (today: string) =>
  z.object({
    date: z
      .string()
      .min(1, 'Please select a date.')
      .refine(isCalendarDate, 'Please enter a valid date.')
      .refine((date) => date <= today, 'Date cannot be in the future.'),
    slot: z.enum(readingSlots, {
      error: 'Please select a valid time slot.',
    }),
    value: z
      .number({
        error: (issue) =>
          issue.input === undefined
            ? 'Please enter a glucose value.'
            : valueError,
      })
      .int(valueError)
      .min(40, valueError)
      .max(600, valueError),
  })

export type ReadingFormInput = z.infer<
  ReturnType<typeof createReadingFormSchema>
>

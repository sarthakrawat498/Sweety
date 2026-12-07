import { z } from 'zod'

import { isCalendarDate, isCalendarMonth } from '../../utils/calendar-date.js'

const reportDateSchema = z
  .string({ error: 'Please select a date.' })
  .refine(isCalendarDate, 'Please enter a valid date.')

const reportMonthSchema = z
  .string({ error: 'Please select a month.' })
  .refine(isCalendarMonth, 'Please enter a valid month.')

export const reportDateQuerySchema = z.strictObject({
  date: reportDateSchema,
})

export const reportMonthQuerySchema = z.strictObject({
  month: reportMonthSchema,
})

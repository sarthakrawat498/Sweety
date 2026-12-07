import { AppError } from '../../errors/app-error.js'
import {
  monthToDateRange,
  previousMonthRange,
  rangeForMonth,
} from '../../utils/calendar-date.js'
import type { ReadingRepository } from '../readings/reading.repository.js'
import type { ReadingRecord, ReadingSlot } from '../readings/reading.types.js'
import type { DateRange, ReportReading, ReportSummary } from './report.types.js'

const slotOrder: Record<ReadingSlot, number> = {
  MORNING_FASTING: 0,
  AFTER_BREAKFAST: 1,
  AFTER_LUNCH: 2,
  AFTER_DINNER: 3,
}

const toReportReading = (reading: ReadingRecord): ReportReading => ({
  id: reading.id,
  date: reading.date,
  slot: reading.slot,
  value: reading.value,
})

const sortReadings = (readings: ReadingRecord[]) =>
  [...readings].sort(
    (left, right) =>
      left.date.localeCompare(right.date) ||
      slotOrder[left.slot] - slotOrder[right.slot],
  )

const summarize = (readings: ReadingRecord[]): ReportSummary => {
  if (readings.length === 0) {
    return { highest: null, lowest: null, average: null, count: 0 }
  }

  const values = readings.map((reading) => reading.value)
  const total = values.reduce((sum, value) => sum + value, 0)

  return {
    highest: Math.max(...values),
    lowest: Math.min(...values),
    average: Math.round((total / values.length) * 10) / 10,
    count: values.length,
  }
}

export class ReportService {
  constructor(
    private readonly readings: ReadingRepository,
    private readonly today: () => string,
  ) {}

  async daily(userId: string, date: string) {
    this.ensureDateIsNotFuture(date)
    const range = { from: date, to: date }
    const readings = await this.getReadings(userId, range)

    return {
      range,
      summary: summarize(readings),
      readings: readings.map(toReportReading),
    }
  }

  async monthToDate(userId: string, date: string) {
    this.ensureDateIsNotFuture(date)
    return this.summaryReport(userId, monthToDateRange(date))
  }

  async previousMonth(userId: string, date: string) {
    this.ensureDateIsNotFuture(date)
    return this.summaryReport(userId, previousMonthRange(date))
  }

  async chart(userId: string, month: string) {
    this.ensureMonthIsNotFuture(month)
    const range = rangeForMonth(month)
    const readings = await this.getReadings(userId, range)

    return {
      range,
      data: readings.map(toReportReading),
    }
  }

  private async summaryReport(userId: string, range: DateRange) {
    const readings = await this.getReadings(userId, range)
    return { range, summary: summarize(readings) }
  }

  private async getReadings(userId: string, range: DateRange) {
    const readings = await this.readings.findByDateRange(
      userId,
      range.from,
      range.to,
    )
    return sortReadings(readings)
  }

  private ensureDateIsNotFuture(date: string) {
    if (date > this.today()) {
      throw new AppError(400, 'FUTURE_DATE', 'Date cannot be in the future.', {
        date: 'Date cannot be in the future.',
      })
    }
  }

  private ensureMonthIsNotFuture(month: string) {
    if (month > this.today().slice(0, 7)) {
      throw new AppError(
        400,
        'FUTURE_MONTH',
        'Month cannot be in the future.',
        {
          month: 'Month cannot be in the future.',
        },
      )
    }
  }
}

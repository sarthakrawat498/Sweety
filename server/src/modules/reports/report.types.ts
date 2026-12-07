import type { ReadingSlot } from '../readings/reading.types.js'

export interface DateRange {
  from: string
  to: string
}

export interface ReportSummary {
  highest: number | null
  lowest: number | null
  average: number | null
  count: number
}

export interface ReportReading {
  id: string
  date: string
  slot: ReadingSlot
  value: number
}

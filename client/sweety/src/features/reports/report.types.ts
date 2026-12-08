import type { ReadingItem } from '../readings/reading.types.js'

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

export interface SummaryReportResponse {
  range: DateRange
  summary: ReportSummary
}

export interface DailyReportResponse extends SummaryReportResponse {
  readings: ReadingItem[]
}

export interface ChartReportResponse {
  range: DateRange
  data: ReadingItem[]
}

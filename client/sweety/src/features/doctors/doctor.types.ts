import type { ReadingPageResponse } from '../readings/reading.types.js'
import type {
  ChartReportResponse,
  DailyReportResponse,
  SummaryReportResponse,
} from '../reports/report.types.js'

export interface AssignedPatient {
  id: string
  name: string
  email: string
  createdAt: string
}

export interface PatientPageResponse {
  data: AssignedPatient[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export type DoctorReadingPageResponse = ReadingPageResponse
export type DoctorDailyReportResponse = DailyReportResponse
export type DoctorSummaryReportResponse = SummaryReportResponse
export type DoctorChartReportResponse = ChartReportResponse

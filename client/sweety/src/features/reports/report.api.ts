import { apiRequest } from '../../api/http.js'
import type {
  ChartReportResponse,
  DailyReportResponse,
  SummaryReportResponse,
} from './report.types.js'

export const reportKeys = {
  all: ['reports'] as const,
  daily: (date: string) => ['reports', 'daily', date] as const,
  monthToDate: (date: string) => ['reports', 'month-to-date', date] as const,
  previousMonth: (date: string) => ['reports', 'monthly', date] as const,
  chart: (month: string) => ['reports', 'chart', month] as const,
}

const dateQuery = (date: string) => `date=${encodeURIComponent(date)}`

export const reportApi = {
  daily(date: string) {
    return apiRequest<DailyReportResponse>(
      `/api/reports/daily?${dateQuery(date)}`,
    )
  },

  monthToDate(date: string) {
    return apiRequest<SummaryReportResponse>(
      `/api/reports/month-to-date?${dateQuery(date)}`,
    )
  },

  previousMonth(date: string) {
    return apiRequest<SummaryReportResponse>(
      `/api/reports/monthly?${dateQuery(date)}`,
    )
  },

  chart(month: string) {
    return apiRequest<ChartReportResponse>(
      `/api/reports/chart?month=${encodeURIComponent(month)}`,
    )
  },
}

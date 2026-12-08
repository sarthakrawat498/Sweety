import { apiRequest } from '../../api/http.js'
import type {
  DoctorChartReportResponse,
  DoctorDailyReportResponse,
  DoctorReadingPageResponse,
  DoctorSummaryReportResponse,
  PatientPageResponse,
} from './doctor.types.js'

const patientPath = (patientId: string) =>
  `/api/doctor/patients/${encodeURIComponent(patientId)}`

export const doctorKeys = {
  all: ['doctor'] as const,
  patients: (page: number, limit: number) =>
    ['doctor', 'patients', page, limit] as const,
  readings: (patientId: string, page: number, limit: number) =>
    ['doctor', 'patient', patientId, 'readings', page, limit] as const,
  daily: (patientId: string, date: string) =>
    ['doctor', 'patient', patientId, 'reports', 'daily', date] as const,
  monthToDate: (patientId: string, date: string) =>
    ['doctor', 'patient', patientId, 'reports', 'month-to-date', date] as const,
  previousMonth: (patientId: string, date: string) =>
    ['doctor', 'patient', patientId, 'reports', 'monthly', date] as const,
  chart: (patientId: string, month: string) =>
    ['doctor', 'patient', patientId, 'reports', 'chart', month] as const,
}

const dateQuery = (date: string) => `date=${encodeURIComponent(date)}`

export const doctorApi = {
  patients(page: number, limit = 8) {
    return apiRequest<PatientPageResponse>(
      `/api/doctor/patients?page=${page}&limit=${limit}`,
    )
  },

  readings(patientId: string, page: number, limit = 10) {
    return apiRequest<DoctorReadingPageResponse>(
      `${patientPath(patientId)}/readings?page=${page}&limit=${limit}`,
    )
  },

  daily(patientId: string, date: string) {
    return apiRequest<DoctorDailyReportResponse>(
      `${patientPath(patientId)}/reports/daily?${dateQuery(date)}`,
    )
  },

  monthToDate(patientId: string, date: string) {
    return apiRequest<DoctorSummaryReportResponse>(
      `${patientPath(patientId)}/reports/month-to-date?${dateQuery(date)}`,
    )
  },

  previousMonth(patientId: string, date: string) {
    return apiRequest<DoctorSummaryReportResponse>(
      `${patientPath(patientId)}/reports/monthly?${dateQuery(date)}`,
    )
  },

  chart(patientId: string, month: string) {
    return apiRequest<DoctorChartReportResponse>(
      `${patientPath(patientId)}/reports/chart?month=${encodeURIComponent(month)}`,
    )
  },
}

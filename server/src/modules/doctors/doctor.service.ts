import { AppError } from '../../errors/app-error.js'
import type { ReadingRepository } from '../readings/reading.repository.js'
import type { ReportService } from '../reports/report.service.js'
import type { DoctorPatientRepository } from './doctor.repository.js'

interface PageQuery {
  page: number
  limit: number
}

export class DoctorService {
  constructor(
    private readonly assignments: DoctorPatientRepository,
    private readonly readings: ReadingRepository,
    private readonly reports: ReportService,
  ) {}

  async listPatients(doctorId: string, query: PageQuery) {
    const result = await this.assignments.listAssigned(
      doctorId,
      query.page,
      query.limit,
    )

    return {
      data: result.items,
      pagination: {
        page: query.page,
        limit: query.limit,
        total: result.total,
        totalPages: Math.ceil(result.total / query.limit),
      },
    }
  }

  async listReadings(doctorId: string, patientId: string, query: PageQuery) {
    await this.assertAssigned(doctorId, patientId)
    const result = await this.readings.listByUser(
      patientId,
      query.page,
      query.limit,
    )

    return {
      data: result.items,
      pagination: {
        page: query.page,
        limit: query.limit,
        total: result.total,
        totalPages: Math.ceil(result.total / query.limit),
      },
    }
  }

  async dailyReport(doctorId: string, patientId: string, date: string) {
    await this.assertAssigned(doctorId, patientId)
    return this.reports.daily(patientId, date)
  }

  async monthToDateReport(doctorId: string, patientId: string, date: string) {
    await this.assertAssigned(doctorId, patientId)
    return this.reports.monthToDate(patientId, date)
  }

  async previousMonthReport(doctorId: string, patientId: string, date: string) {
    await this.assertAssigned(doctorId, patientId)
    return this.reports.previousMonth(patientId, date)
  }

  async chart(doctorId: string, patientId: string, month: string) {
    await this.assertAssigned(doctorId, patientId)
    return this.reports.chart(patientId, month)
  }

  private async assertAssigned(doctorId: string, patientId: string) {
    const isAssigned = await this.assignments.isAssigned(doctorId, patientId)

    if (!isAssigned) {
      throw new AppError(404, 'PATIENT_NOT_FOUND', 'Patient not found.')
    }
  }
}

import type { PrismaClient } from '../../generated/prisma/client.js'
import type { AssignedPatientPage } from './doctor.types.js'

export interface DoctorPatientRepository {
  isAssigned(doctorId: string, patientId: string): Promise<boolean>
  listAssigned(
    doctorId: string,
    page: number,
    limit: number,
  ): Promise<AssignedPatientPage>
}

export class PrismaDoctorPatientRepository implements DoctorPatientRepository {
  constructor(private readonly client: PrismaClient) {}

  async isAssigned(doctorId: string, patientId: string) {
    const assignment = await this.client.doctorPatientAssignment.findUnique({
      where: { doctorId_patientId: { doctorId, patientId } },
      select: { id: true },
    })

    return Boolean(assignment)
  }

  async listAssigned(doctorId: string, page: number, limit: number) {
    const [assignments, total] = await Promise.all([
      this.client.doctorPatientAssignment.findMany({
        where: { doctorId },
        select: {
          patient: {
            select: {
              id: true,
              name: true,
              email: true,
              createdAt: true,
            },
          },
        },
        orderBy: { createdAt: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.client.doctorPatientAssignment.count({ where: { doctorId } }),
    ])

    return {
      items: assignments.map((assignment) => assignment.patient),
      total,
    }
  }
}

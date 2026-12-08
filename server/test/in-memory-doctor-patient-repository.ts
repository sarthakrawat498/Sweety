import type { DoctorPatientRepository } from '../src/modules/doctors/doctor.repository.js'
import type { AssignedPatient } from '../src/modules/doctors/doctor.types.js'

interface AssignmentFixture {
  doctorId: string
  patient: AssignedPatient
}

export class InMemoryDoctorPatientRepository implements DoctorPatientRepository {
  constructor(private readonly assignments: AssignmentFixture[] = []) {}

  async isAssigned(doctorId: string, patientId: string) {
    return this.assignments.some(
      (assignment) =>
        assignment.doctorId === doctorId && assignment.patient.id === patientId,
    )
  }

  async listAssigned(doctorId: string, page: number, limit: number) {
    const patients = this.assignments
      .filter((assignment) => assignment.doctorId === doctorId)
      .map((assignment) => assignment.patient)

    return {
      items: patients.slice((page - 1) * limit, page * limit),
      total: patients.length,
    }
  }
}

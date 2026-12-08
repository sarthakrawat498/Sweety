import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { useAuth } from '../features/auth/use-auth.js'
import { AssignedPatientList } from '../features/doctors/assigned-patient-list.js'
import { doctorApi, doctorKeys } from '../features/doctors/doctor.api.js'
import { DoctorPatientReport } from '../features/doctors/doctor-patient-report.js'

const patientPageSize = 8

export function DoctorPatientsPage() {
  const { user } = useAuth()
  const [patientPage, setPatientPage] = useState(1)
  const [selectedPatientId, setSelectedPatientId] = useState<string>()
  const patients = useQuery({
    queryKey: doctorKeys.patients(patientPage, patientPageSize),
    queryFn: () => doctorApi.patients(patientPage, patientPageSize),
  })
  const selectedPatient =
    patients.data?.data.find(({ id }) => id === selectedPatientId) ??
    patients.data?.data[0]

  return (
    <main className="workspace doctor-workspace">
      <section className="workspace-heading">
        <div>
          <p className="eyebrow">Doctor workspace</p>
          <h1>Welcome, {user?.name}.</h1>
          <p>Review glucose history for patients assigned to your care.</p>
        </div>
        <span className="role-badge role-badge-doctor">Doctor access</span>
      </section>

      <div className="doctor-directory-layout">
        <AssignedPatientList
          result={patients.data}
          selectedPatientId={selectedPatient?.id}
          isLoading={patients.isPending}
          isError={patients.isError}
          onSelect={(patient) => setSelectedPatientId(patient.id)}
          onPageChange={(page) => {
            setPatientPage(page)
            setSelectedPatientId(undefined)
          }}
        />

        {selectedPatient ? (
          <DoctorPatientReport
            key={selectedPatient.id}
            patient={selectedPatient}
          />
        ) : (
          <section className="panel doctor-report-placeholder">
            <span aria-hidden="true">+</span>
            <h2>Select a patient</h2>
            <p>A patient's read-only reports will appear here.</p>
          </section>
        )}
      </div>
    </main>
  )
}

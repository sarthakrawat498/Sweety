import type { AssignedPatient, PatientPageResponse } from './doctor.types.js'

interface AssignedPatientListProps {
  result?: PatientPageResponse
  selectedPatientId?: string
  isLoading: boolean
  isError: boolean
  onSelect(patient: AssignedPatient): void
  onPageChange(page: number): void
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')

export function AssignedPatientList({
  result,
  selectedPatientId,
  isLoading,
  isError,
  onSelect,
  onPageChange,
}: AssignedPatientListProps) {
  return (
    <aside className="panel patient-directory" aria-label="Assigned patients">
      <div className="section-heading compact-heading">
        <div>
          <p className="eyebrow">Your patients</p>
          <h2>Assigned care</h2>
        </div>
        {result ? (
          <span className="result-count">{result.pagination.total}</span>
        ) : null}
      </div>

      {isLoading ? <p className="panel-message">Loading patients…</p> : null}
      {isError ? (
        <p className="panel-message panel-message-error" role="alert">
          Unable to load assigned patients.
        </p>
      ) : null}
      {!isLoading && !isError && result?.data.length === 0 ? (
        <div className="directory-empty">
          <strong>No assigned patients</strong>
          <span>Patients assigned to you will appear here.</span>
        </div>
      ) : null}

      {result?.data.length ? (
        <div className="patient-list">
          {result.data.map((patient) => (
            <button
              className="patient-list-item"
              data-selected={patient.id === selectedPatientId}
              type="button"
              key={patient.id}
              onClick={() => onSelect(patient)}
            >
              <span className="patient-avatar" aria-hidden="true">
                {initials(patient.name)}
              </span>
              <span>
                <strong>{patient.name}</strong>
                <small>{patient.email}</small>
              </span>
            </button>
          ))}
        </div>
      ) : null}

      {result && result.pagination.totalPages > 1 ? (
        <nav className="directory-pagination" aria-label="Patient pages">
          <button
            className="text-button"
            type="button"
            disabled={result.pagination.page === 1}
            onClick={() => onPageChange(result.pagination.page - 1)}
          >
            Previous
          </button>
          <span>
            {result.pagination.page} / {result.pagination.totalPages}
          </span>
          <button
            className="text-button"
            type="button"
            disabled={result.pagination.page === result.pagination.totalPages}
            onClick={() => onPageChange(result.pagination.page + 1)}
          >
            Next
          </button>
        </nav>
      ) : null}
    </aside>
  )
}

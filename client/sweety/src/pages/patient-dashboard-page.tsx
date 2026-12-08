import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

import { ApiError } from '../api/http.js'
import { DailyReadings } from '../features/readings/daily-readings.js'
import { readingApi, readingKeys } from '../features/readings/reading.api.js'
import { ReadingForm } from '../features/readings/reading-form.js'
import { ReadingHistory } from '../features/readings/reading-history.js'
import type { ReadingFormInput } from '../features/readings/reading.schemas.js'
import type { ReadingItem } from '../features/readings/reading.types.js'
import { useAuth } from '../features/auth/use-auth.js'
import { PatientReports } from '../features/reports/patient-reports.js'
import { reportApi, reportKeys } from '../features/reports/report.api.js'

const localToday = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const historyPageSize = 10

export function PatientDashboardPage() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const today = localToday()
  const [selectedDate, setSelectedDate] = useState(today)
  const [editing, setEditing] = useState<ReadingItem | null>(null)
  const [historyPage, setHistoryPage] = useState(1)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const daily = useQuery({
    queryKey: reportKeys.daily(selectedDate),
    queryFn: () => reportApi.daily(selectedDate),
  })
  const history = useQuery({
    queryKey: readingKeys.page(historyPage, historyPageSize),
    queryFn: () => readingApi.list(historyPage, historyPageSize),
  })

  const refreshReadingData = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: readingKeys.all }),
      queryClient.invalidateQueries({ queryKey: reportKeys.all }),
    ])
  }

  const saveReading = useMutation({
    mutationFn: async (input: ReadingFormInput) =>
      editing ? readingApi.update(editing.id, input) : readingApi.create(input),
    onSuccess: async () => {
      setEditing(null)
      await refreshReadingData()
    },
  })

  const deleteReading = useMutation({
    mutationFn: readingApi.delete,
    onMutate: () => setDeleteError(null),
    onSuccess: refreshReadingData,
    onError: (error: unknown) => {
      setDeleteError(
        error instanceof ApiError
          ? error.message
          : 'Unable to delete this reading. Please try again.',
      )
    },
  })

  const handleDateChange = (date: string) => {
    setSelectedDate(date)
    setEditing(null)
  }

  return (
    <main className="workspace patient-workspace">
      <section className="workspace-heading">
        <div>
          <p className="eyebrow">Patient dashboard</p>
          <h1>Good to see you, {user?.name.split(' ')[0]}.</h1>
          <p>Record today's glucose values and keep your history accurate.</p>
        </div>
        <label className="date-control" htmlFor="dashboard-date">
          <span>Selected date</span>
          <input
            id="dashboard-date"
            type="date"
            max={today}
            value={selectedDate}
            onChange={(event) => handleDateChange(event.target.value)}
          />
        </label>
      </section>

      <div className="reading-dashboard-grid">
        <section className="panel form-panel">
          <ReadingForm
            key={`${selectedDate}:${editing?.id ?? 'new'}`}
            defaultDate={selectedDate}
            today={today}
            reading={editing}
            onCancel={() => setEditing(null)}
            onSubmit={(input) =>
              saveReading.mutateAsync(input).then(() => undefined)
            }
          />
        </section>

        <section className="panel daily-panel">
          <div className="section-heading compact-heading">
            <div>
              <p className="eyebrow">Selected day</p>
              <h2>Daily readings</h2>
            </div>
            <span className="reading-count">
              {daily.data?.summary.count ?? 0} / 4
            </span>
          </div>

          {deleteError ? (
            <div className="form-alert" role="alert">
              {deleteError}
            </div>
          ) : null}

          <DailyReadings
            readings={daily.data?.readings ?? []}
            isLoading={daily.isPending}
            isError={daily.isError}
            deletingId={
              deleteReading.isPending ? (deleteReading.variables ?? null) : null
            }
            onEdit={setEditing}
            onDelete={(id) => deleteReading.mutateAsync(id)}
          />
        </section>
      </div>

      <PatientReports selectedDate={selectedDate} />

      <ReadingHistory
        result={history.data}
        isLoading={history.isPending}
        isError={history.isError}
        onPageChange={setHistoryPage}
      />
    </main>
  )
}

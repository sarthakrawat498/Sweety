import { useQuery } from '@tanstack/react-query'
import { lazy, Suspense, useState } from 'react'

import { ReadingHistory } from '../readings/reading-history.js'
import { ReportSummaryCard } from '../reports/report-summary-card.js'
import { doctorApi, doctorKeys } from './doctor.api.js'
import { DoctorDailyReadings } from './doctor-daily-readings.js'
import type { AssignedPatient } from './doctor.types.js'

const MonthlyTrendChart = lazy(
  () => import('../reports/monthly-trend-chart.js'),
)

const localToday = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const readingPageSize = 10

interface DoctorPatientReportProps {
  patient: AssignedPatient
}

export function DoctorPatientReport({ patient }: DoctorPatientReportProps) {
  const today = localToday()
  const [selectedDate, setSelectedDate] = useState(today)
  const [readingPage, setReadingPage] = useState(1)
  const month = selectedDate.slice(0, 7)

  const daily = useQuery({
    queryKey: doctorKeys.daily(patient.id, selectedDate),
    queryFn: () => doctorApi.daily(patient.id, selectedDate),
  })
  const monthToDate = useQuery({
    queryKey: doctorKeys.monthToDate(patient.id, selectedDate),
    queryFn: () => doctorApi.monthToDate(patient.id, selectedDate),
  })
  const previousMonth = useQuery({
    queryKey: doctorKeys.previousMonth(patient.id, selectedDate),
    queryFn: () => doctorApi.previousMonth(patient.id, selectedDate),
  })
  const chart = useQuery({
    queryKey: doctorKeys.chart(patient.id, month),
    queryFn: () => doctorApi.chart(patient.id, month),
  })
  const readings = useQuery({
    queryKey: doctorKeys.readings(patient.id, readingPage, readingPageSize),
    queryFn: () => doctorApi.readings(patient.id, readingPage, readingPageSize),
  })

  return (
    <div className="doctor-report-view">
      <section className="selected-patient-heading">
        <div>
          <p className="eyebrow">Viewing patient</p>
          <h2>{patient.name}</h2>
          <p>{patient.email}</p>
        </div>
        <label className="date-control" htmlFor="doctor-report-date">
          <span>Report date</span>
          <input
            id="doctor-report-date"
            type="date"
            max={today}
            value={selectedDate}
            onChange={(event) => setSelectedDate(event.target.value)}
          />
        </label>
      </section>

      <div className="report-card-grid doctor-report-cards">
        <ReportSummaryCard
          title="Daily"
          report={daily.data}
          isLoading={daily.isPending}
          isError={daily.isError}
        />
        <ReportSummaryCard
          title="Month to date"
          report={monthToDate.data}
          isLoading={monthToDate.isPending}
          isError={monthToDate.isError}
        />
        <ReportSummaryCard
          title="Previous month"
          report={previousMonth.data}
          isLoading={previousMonth.isPending}
          isError={previousMonth.isError}
        />
      </div>

      <section className="panel doctor-daily-panel">
        <div className="section-heading compact-heading">
          <div>
            <p className="eyebrow">Selected day</p>
            <h2>Daily readings</h2>
          </div>
          <span className="reading-count">
            {daily.data?.summary.count ?? 0} / 4
          </span>
        </div>
        <DoctorDailyReadings
          readings={daily.data?.readings ?? []}
          isLoading={daily.isPending}
          isError={daily.isError}
        />
      </section>

      <Suspense
        fallback={
          <section className="panel chart-panel">
            <p className="panel-message">Loading trend…</p>
          </section>
        }
      >
        <MonthlyTrendChart
          report={chart.data}
          isLoading={chart.isPending}
          isError={chart.isError}
        />
      </Suspense>

      <ReadingHistory
        result={readings.data}
        isLoading={readings.isPending}
        isError={readings.isError}
        onPageChange={setReadingPage}
      />
    </div>
  )
}

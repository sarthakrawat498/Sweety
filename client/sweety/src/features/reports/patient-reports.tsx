import { useQuery } from '@tanstack/react-query'
import { lazy, Suspense } from 'react'

import { reportApi, reportKeys } from './report.api.js'
import { ReportSummaryCard } from './report-summary-card.js'

const MonthlyTrendChart = lazy(() => import('./monthly-trend-chart.js'))

interface PatientReportsProps {
  selectedDate: string
}

export function PatientReports({ selectedDate }: PatientReportsProps) {
  const month = selectedDate.slice(0, 7)
  const daily = useQuery({
    queryKey: reportKeys.daily(selectedDate),
    queryFn: () => reportApi.daily(selectedDate),
  })
  const monthToDate = useQuery({
    queryKey: reportKeys.monthToDate(selectedDate),
    queryFn: () => reportApi.monthToDate(selectedDate),
  })
  const previousMonth = useQuery({
    queryKey: reportKeys.previousMonth(selectedDate),
    queryFn: () => reportApi.previousMonth(selectedDate),
  })
  const chart = useQuery({
    queryKey: reportKeys.chart(month),
    queryFn: () => reportApi.chart(month),
  })

  return (
    <section className="reports-section" aria-labelledby="reports-heading">
      <div className="section-heading reports-heading">
        <div>
          <p className="eyebrow">Reports</p>
          <h2 id="reports-heading">Understand your glucose</h2>
        </div>
        <p>Statistics update with the selected dashboard date.</p>
      </div>

      <div className="report-card-grid">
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
    </section>
  )
}

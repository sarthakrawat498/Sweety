import { formatReportRange } from './report-date.js'
import type { SummaryReportResponse } from './report.types.js'

interface ReportSummaryCardProps {
  title: string
  report?: SummaryReportResponse
  isLoading: boolean
  isError: boolean
}

export function ReportSummaryCard({
  title,
  report,
  isLoading,
  isError,
}: ReportSummaryCardProps) {
  return (
    <article className="report-card">
      <div className="report-card-heading">
        <h3>{title}</h3>
        {report ? (
          <span>{formatReportRange(report.range.from, report.range.to)}</span>
        ) : null}
      </div>

      {isLoading ? <p className="report-state">Calculating report…</p> : null}
      {isError ? (
        <p className="report-state report-state-error" role="alert">
          This report could not be loaded.
        </p>
      ) : null}
      {!isLoading && !isError && report?.summary.count === 0 ? (
        <div className="report-empty">
          <strong>No readings</strong>
          <span>There are no glucose readings in this period yet.</span>
        </div>
      ) : null}

      {report && report.summary.count > 0 ? (
        <dl className="report-metrics">
          <div>
            <dt>Average</dt>
            <dd>{report.summary.average}</dd>
            <span>mg/dl</span>
          </div>
          <div>
            <dt>Lowest</dt>
            <dd>{report.summary.lowest}</dd>
            <span>mg/dl</span>
          </div>
          <div>
            <dt>Highest</dt>
            <dd>{report.summary.highest}</dd>
            <span>mg/dl</span>
          </div>
          <div>
            <dt>Readings</dt>
            <dd>{report.summary.count}</dd>
            <span>total</span>
          </div>
        </dl>
      ) : null}
    </article>
  )
}

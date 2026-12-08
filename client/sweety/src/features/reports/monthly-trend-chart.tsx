import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { readingSlotLabels } from '../readings/reading.types.js'
import { formatReportDate, formatReportRange } from './report-date.js'
import type { ChartReportResponse } from './report.types.js'

interface MonthlyTrendChartProps {
  report?: ChartReportResponse
  isLoading: boolean
  isError: boolean
}

export default function MonthlyTrendChart({
  report,
  isLoading,
  isError,
}: MonthlyTrendChartProps) {
  const points =
    report?.data.map((reading, sequence) => ({ ...reading, sequence })) ?? []

  return (
    <section className="panel chart-panel">
      <div className="section-heading compact-heading">
        <div>
          <p className="eyebrow">Monthly trend</p>
          <h2>Glucose over time</h2>
        </div>
        {report ? (
          <span className="chart-range">
            {formatReportRange(report.range.from, report.range.to)}
          </span>
        ) : null}
      </div>

      {isLoading ? <p className="panel-message">Loading trend…</p> : null}
      {isError ? (
        <p className="panel-message panel-message-error" role="alert">
          Unable to load the monthly trend.
        </p>
      ) : null}
      {!isLoading && !isError && report?.data.length === 0 ? (
        <div className="chart-empty">
          <span aria-hidden="true">↗</span>
          <div>
            <h3>No trend to show yet</h3>
            <p>Add readings in this month to build your glucose trend.</p>
          </div>
        </div>
      ) : null}

      {points.length > 0 ? (
        <div
          className="chart-canvas"
          role="img"
          aria-label={`Line chart of ${points.length} glucose readings`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={points}
              margin={{ top: 8, right: 12, bottom: 8, left: -12 }}
            >
              <CartesianGrid stroke="#eadfe3" strokeDasharray="4 4" />
              <XAxis
                dataKey="sequence"
                tickFormatter={(sequence: number) =>
                  formatReportDate(points[sequence]?.date ?? '', false)
                }
                tick={{ fill: '#755f68', fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                minTickGap={28}
              />
              <YAxis
                domain={['dataMin - 10', 'dataMax + 10']}
                tick={{ fill: '#755f68', fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                unit=""
                width={52}
              />
              <Tooltip
                labelFormatter={(_, payload) => {
                  const reading = payload[0]?.payload as
                    (typeof points)[number] | undefined
                  return reading
                    ? `${formatReportDate(reading.date)} · ${readingSlotLabels[reading.slot]}`
                    : ''
                }}
                formatter={(value) => [`${String(value)} mg/dl`, 'Glucose']}
                contentStyle={{
                  border: '1px solid #eadfe3',
                  borderRadius: '10px',
                  boxShadow: '0 12px 30px rgb(67 31 48 / 10%)',
                }}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#b4235a"
                strokeWidth={3}
                dot={{ r: 4, fill: '#fff', strokeWidth: 3 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : null}
    </section>
  )
}

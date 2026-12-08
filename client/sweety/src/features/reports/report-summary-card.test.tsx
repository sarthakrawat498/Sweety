import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ReportSummaryCard } from './report-summary-card.js'

describe('ReportSummaryCard', () => {
  it('shows the report range and calculated statistics', () => {
    render(
      <ReportSummaryCard
        title="Month to date"
        report={{
          range: { from: '2026-10-01', to: '2026-10-15' },
          summary: { average: 142.5, lowest: 88, highest: 221, count: 12 },
        }}
        isLoading={false}
        isError={false}
      />,
    )

    expect(
      screen.getByRole('heading', { name: 'Month to date' }),
    ).toBeInTheDocument()
    expect(screen.getByText('1–15 Oct 2026')).toBeInTheDocument()
    expect(screen.getByText('142.5')).toBeInTheDocument()
    expect(screen.getByText('88')).toBeInTheDocument()
    expect(screen.getByText('221')).toBeInTheDocument()
    expect(screen.getByText('12')).toBeInTheDocument()
  })

  it('shows a friendly empty state when there are no readings', () => {
    render(
      <ReportSummaryCard
        title="Previous month"
        report={{
          range: { from: '2026-09-01', to: '2026-09-30' },
          summary: { average: null, lowest: null, highest: null, count: 0 },
        }}
        isLoading={false}
        isError={false}
      />,
    )

    expect(screen.getByText('No readings')).toBeInTheDocument()
    expect(
      screen.getByText('There are no glucose readings in this period yet.'),
    ).toBeInTheDocument()
  })

  it('announces a load failure', () => {
    render(<ReportSummaryCard title="Daily" isLoading={false} isError />)

    expect(screen.getByRole('alert')).toHaveTextContent(
      'This report could not be loaded.',
    )
  })
})

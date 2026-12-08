import { readingSlotLabels, type ReadingPageResponse } from './reading.types.js'

interface ReadingHistoryProps {
  result?: ReadingPageResponse
  isLoading: boolean
  isError: boolean
  onPageChange(page: number): void
}

export function ReadingHistory({
  result,
  isLoading,
  isError,
  onPageChange,
}: ReadingHistoryProps) {
  return (
    <section className="panel history-panel">
      <div className="section-heading compact-heading">
        <div>
          <p className="eyebrow">History</p>
          <h2>Recent readings</h2>
        </div>
        {result ? (
          <span className="result-count">{result.pagination.total} total</span>
        ) : null}
      </div>

      {isLoading ? (
        <p className="panel-message">Loading reading history…</p>
      ) : null}
      {isError ? (
        <p className="panel-message panel-message-error" role="alert">
          Unable to load reading history.
        </p>
      ) : null}
      {!isLoading && !isError && result?.data.length === 0 ? (
        <p className="panel-message">Your reading history will appear here.</p>
      ) : null}

      {result?.data.length ? (
        <div className="table-scroll">
          <table className="reading-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Time slot</th>
                <th>Value</th>
              </tr>
            </thead>
            <tbody>
              {result.data.map((reading) => (
                <tr key={reading.id}>
                  <td>{reading.date}</td>
                  <td>{readingSlotLabels[reading.slot]}</td>
                  <td>
                    <strong>{reading.value}</strong> mg/dl
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {result && result.pagination.totalPages > 1 ? (
        <nav className="pagination" aria-label="Reading history pages">
          <button
            className="button button-quiet"
            type="button"
            disabled={result.pagination.page === 1}
            onClick={() => onPageChange(result.pagination.page - 1)}
          >
            Previous
          </button>
          <span>
            Page {result.pagination.page} of {result.pagination.totalPages}
          </span>
          <button
            className="button button-quiet"
            type="button"
            disabled={result.pagination.page === result.pagination.totalPages}
            onClick={() => onPageChange(result.pagination.page + 1)}
          >
            Next
          </button>
        </nav>
      ) : null}
    </section>
  )
}

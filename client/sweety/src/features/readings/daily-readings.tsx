import { useState } from 'react'

import { readingSlotLabels, type ReadingItem } from './reading.types.js'

interface DailyReadingsProps {
  readings: ReadingItem[]
  isLoading: boolean
  isError: boolean
  deletingId: string | null
  onEdit(reading: ReadingItem): void
  onDelete(id: string): Promise<void>
}

export function DailyReadings({
  readings,
  isLoading,
  isError,
  deletingId,
  onEdit,
  onDelete,
}: DailyReadingsProps) {
  const [confirmingId, setConfirmingId] = useState<string | null>(null)

  if (isLoading) {
    return <p className="panel-message">Loading this day's readings…</p>
  }

  if (isError) {
    return (
      <p className="panel-message panel-message-error" role="alert">
        Unable to load readings for this date.
      </p>
    )
  }

  if (readings.length === 0) {
    return (
      <div className="daily-empty">
        <span aria-hidden="true">+</span>
        <div>
          <h3>No readings yet</h3>
          <p>Add the first glucose reading for this date.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="daily-reading-list">
      {readings.map((reading) => (
        <article className="reading-row" key={reading.id}>
          <div>
            <span className="slot-dot" aria-hidden="true" />
            <div>
              <h3>{readingSlotLabels[reading.slot]}</h3>
              <p>{reading.date}</p>
            </div>
          </div>
          <strong>
            {reading.value} <small>mg/dl</small>
          </strong>
          <div className="row-actions">
            {confirmingId === reading.id ? (
              <>
                <button
                  className="text-button danger-text"
                  type="button"
                  disabled={deletingId === reading.id}
                  onClick={() => void onDelete(reading.id)}
                >
                  {deletingId === reading.id ? 'Deleting…' : 'Confirm'}
                </button>
                <button
                  className="text-button"
                  type="button"
                  onClick={() => setConfirmingId(null)}
                >
                  Keep
                </button>
              </>
            ) : (
              <>
                <button
                  className="text-button"
                  type="button"
                  onClick={() => onEdit(reading)}
                >
                  Edit
                </button>
                <button
                  className="text-button danger-text"
                  type="button"
                  onClick={() => setConfirmingId(reading.id)}
                >
                  Delete
                </button>
              </>
            )}
          </div>
        </article>
      ))}
    </div>
  )
}

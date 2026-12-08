import {
  readingSlotLabels,
  type ReadingItem,
} from '../readings/reading.types.js'

interface DoctorDailyReadingsProps {
  readings: ReadingItem[]
  isLoading: boolean
  isError: boolean
}

export function DoctorDailyReadings({
  readings,
  isLoading,
  isError,
}: DoctorDailyReadingsProps) {
  if (isLoading) {
    return <p className="panel-message">Loading daily readings…</p>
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
        <span aria-hidden="true">–</span>
        <div>
          <h3>No readings recorded</h3>
          <p>This patient has no readings for the selected date.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="daily-reading-list">
      {readings.map((reading) => (
        <article className="reading-row doctor-reading-row" key={reading.id}>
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
        </article>
      ))}
    </div>
  )
}

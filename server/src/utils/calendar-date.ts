const datePattern = /^(\d{4})-(\d{2})-(\d{2})$/

export const isCalendarDate = (value: string) => {
  const match = datePattern.exec(value)

  if (!match) {
    return false
  }

  const [, year, month, day] = match
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)))

  return (
    date.getUTCFullYear() === Number(year) &&
    date.getUTCMonth() === Number(month) - 1 &&
    date.getUTCDate() === Number(day)
  )
}

export const toDatabaseDate = (value: string) =>
  new Date(`${value}T00:00:00.000Z`)

export const fromDatabaseDate = (value: Date) =>
  value.toISOString().slice(0, 10)

export const currentDateInTimeZone = (timeZone: string, now = new Date()) => {
  const parts = new Intl.DateTimeFormat('en', {
    day: '2-digit',
    month: '2-digit',
    timeZone,
    year: 'numeric',
  }).formatToParts(now)

  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((candidate) => candidate.type === type)?.value

  return `${part('year')}-${part('month')}-${part('day')}`
}

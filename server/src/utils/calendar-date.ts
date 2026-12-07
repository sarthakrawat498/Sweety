const datePattern = /^(\d{4})-(\d{2})-(\d{2})$/
const monthPattern = /^(\d{4})-(\d{2})$/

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

export const isCalendarMonth = (value: string) => {
  const match = monthPattern.exec(value)
  return Boolean(match && Number(match[2]) >= 1 && Number(match[2]) <= 12)
}

const padded = (value: number) => String(value).padStart(2, '0')

export const rangeForMonth = (month: string) => {
  const [year, monthNumber] = month.split('-').map(Number)
  const lastDay = new Date(Date.UTC(year!, monthNumber!, 0)).getUTCDate()

  return {
    from: `${month}-01`,
    to: `${month}-${padded(lastDay)}`,
  }
}

export const monthToDateRange = (date: string) => ({
  from: `${date.slice(0, 7)}-01`,
  to: date,
})

export const previousMonthRange = (date: string) => {
  const year = Number(date.slice(0, 4))
  const month = Number(date.slice(5, 7))
  const previousYear = month === 1 ? year - 1 : year
  const previousMonth = month === 1 ? 12 : month - 1

  return rangeForMonth(`${previousYear}-${padded(previousMonth)}`)
}

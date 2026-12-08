const parseCalendarDate = (value: string) => {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export const formatReportDate = (value: string, includeYear = true) =>
  new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    ...(includeYear ? { year: 'numeric' as const } : {}),
  }).format(parseCalendarDate(value))

export const formatReportRange = (from: string, to: string) => {
  if (from === to) return formatReportDate(from)

  const sameYear = from.slice(0, 4) === to.slice(0, 4)
  const sameMonth = from.slice(0, 7) === to.slice(0, 7)

  if (sameMonth) {
    return `${Number(from.slice(8))}–${formatReportDate(to)}`
  }

  return `${formatReportDate(from, !sameYear)} – ${formatReportDate(to)}`
}

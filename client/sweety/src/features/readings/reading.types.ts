export const readingSlots = [
  'MORNING_FASTING',
  'AFTER_BREAKFAST',
  'AFTER_LUNCH',
  'AFTER_DINNER',
] as const

export type ReadingSlot = (typeof readingSlots)[number]

export const readingSlotLabels: Record<ReadingSlot, string> = {
  MORNING_FASTING: 'Morning (fasting)',
  AFTER_BREAKFAST: 'After breakfast',
  AFTER_LUNCH: 'After lunch',
  AFTER_DINNER: 'After dinner',
}

export interface ReadingItem {
  id: string
  date: string
  slot: ReadingSlot
  value: number
}

export interface Reading extends ReadingItem {
  userId: string
  createdAt: string
  updatedAt: string
}

export interface ReadingInput {
  date: string
  slot: ReadingSlot
  value: number
}

export interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface ReadingPageResponse {
  data: Reading[]
  pagination: Pagination
}

export interface DailyReadingResponse {
  range: { from: string; to: string }
  summary: {
    highest: number | null
    lowest: number | null
    average: number | null
    count: number
  }
  readings: ReadingItem[]
}

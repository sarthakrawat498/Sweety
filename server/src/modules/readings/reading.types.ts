export const readingSlots = [
  'MORNING_FASTING',
  'AFTER_BREAKFAST',
  'AFTER_LUNCH',
  'AFTER_DINNER',
] as const

export type ReadingSlot = (typeof readingSlots)[number]

export interface ReadingRecord {
  id: string
  userId: string
  date: string
  slot: ReadingSlot
  value: number
  createdAt: Date
  updatedAt: Date
}

export interface CreateReadingData {
  userId: string
  date: string
  slot: ReadingSlot
  value: number
}

export interface UpdateReadingData {
  date: string
  slot: ReadingSlot
  value: number
}

export interface ReadingPage {
  items: ReadingRecord[]
  total: number
}

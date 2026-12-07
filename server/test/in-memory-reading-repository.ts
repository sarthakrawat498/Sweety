import { randomUUID } from 'node:crypto'

import type { ReadingRepository } from '../src/modules/readings/reading.repository.js'
import type {
  CreateReadingData,
  ReadingRecord,
  ReadingSlot,
  UpdateReadingData,
} from '../src/modules/readings/reading.types.js'

export class InMemoryReadingRepository implements ReadingRepository {
  private readonly readings: ReadingRecord[]

  constructor(initialReadings: ReadingRecord[] = []) {
    this.readings = [...initialReadings]
  }

  async countForDate(userId: string, date: string) {
    return this.readings.filter(
      (reading) => reading.userId === userId && reading.date === date,
    ).length
  }

  async create(data: CreateReadingData) {
    const reading: ReadingRecord = {
      ...data,
      id: randomUUID(),
      createdAt: new Date('2026-10-15T09:00:00.000Z'),
      updatedAt: new Date('2026-10-15T09:00:00.000Z'),
    }

    this.readings.push(reading)
    return reading
  }

  async deleteOwned(id: string, userId: string) {
    const index = this.readings.findIndex(
      (reading) => reading.id === id && reading.userId === userId,
    )

    if (index === -1) {
      return false
    }

    this.readings.splice(index, 1)
    return true
  }

  async findDuplicate(
    userId: string,
    date: string,
    slot: ReadingSlot,
    excludeId?: string,
  ) {
    return (
      this.readings.find(
        (reading) =>
          reading.userId === userId &&
          reading.date === date &&
          reading.slot === slot &&
          reading.id !== excludeId,
      ) ?? null
    )
  }

  async findByDateRange(userId: string, from: string, to: string) {
    return this.readings
      .filter(
        (reading) =>
          reading.userId === userId &&
          reading.date >= from &&
          reading.date <= to,
      )
      .sort((left, right) => left.date.localeCompare(right.date))
  }

  async findOwnedById(id: string, userId: string) {
    return (
      this.readings.find(
        (reading) => reading.id === id && reading.userId === userId,
      ) ?? null
    )
  }

  async listByUser(userId: string, page: number, limit: number) {
    const owned = this.readings
      .filter((reading) => reading.userId === userId)
      .sort((left, right) => right.date.localeCompare(left.date))

    return {
      items: owned.slice((page - 1) * limit, page * limit),
      total: owned.length,
    }
  }

  async updateOwned(id: string, userId: string, data: UpdateReadingData) {
    const reading = await this.findOwnedById(id, userId)

    if (!reading) {
      return null
    }

    Object.assign(reading, data, {
      updatedAt: new Date('2026-10-15T10:00:00.000Z'),
    })
    return reading
  }
}

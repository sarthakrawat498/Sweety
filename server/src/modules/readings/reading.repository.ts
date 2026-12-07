import type { PrismaClient } from '../../generated/prisma/client.js'
import { fromDatabaseDate, toDatabaseDate } from '../../utils/calendar-date.js'
import type {
  CreateReadingData,
  ReadingPage,
  ReadingRecord,
  ReadingSlot,
  UpdateReadingData,
} from './reading.types.js'

interface DatabaseReading {
  id: string
  userId: string
  date: Date
  slot: ReadingSlot
  value: number
  createdAt: Date
  updatedAt: Date
}

const toReadingRecord = (reading: DatabaseReading): ReadingRecord => ({
  ...reading,
  date: fromDatabaseDate(reading.date),
})

export interface ReadingRepository {
  countForDate(userId: string, date: string): Promise<number>
  create(data: CreateReadingData): Promise<ReadingRecord>
  deleteOwned(id: string, userId: string): Promise<boolean>
  findDuplicate(
    userId: string,
    date: string,
    slot: ReadingSlot,
    excludeId?: string,
  ): Promise<ReadingRecord | null>
  findByDateRange(
    userId: string,
    from: string,
    to: string,
  ): Promise<ReadingRecord[]>
  findOwnedById(id: string, userId: string): Promise<ReadingRecord | null>
  listByUser(userId: string, page: number, limit: number): Promise<ReadingPage>
  updateOwned(
    id: string,
    userId: string,
    data: UpdateReadingData,
  ): Promise<ReadingRecord | null>
}

export class PrismaReadingRepository implements ReadingRepository {
  constructor(private readonly client: PrismaClient) {}

  countForDate(userId: string, date: string) {
    return this.client.reading.count({
      where: { userId, date: toDatabaseDate(date) },
    })
  }

  async create(data: CreateReadingData) {
    const reading = await this.client.reading.create({
      data: {
        ...data,
        date: toDatabaseDate(data.date),
      },
    })

    return toReadingRecord(reading)
  }

  async deleteOwned(id: string, userId: string) {
    const result = await this.client.reading.deleteMany({
      where: { id, userId },
    })

    return result.count === 1
  }

  async findDuplicate(
    userId: string,
    date: string,
    slot: ReadingSlot,
    excludeId?: string,
  ) {
    const reading = await this.client.reading.findFirst({
      where: {
        userId,
        date: toDatabaseDate(date),
        slot,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    })

    return reading ? toReadingRecord(reading) : null
  }

  async findByDateRange(userId: string, from: string, to: string) {
    const readings = await this.client.reading.findMany({
      where: {
        userId,
        date: {
          gte: toDatabaseDate(from),
          lte: toDatabaseDate(to),
        },
      },
      orderBy: [{ date: 'asc' }, { createdAt: 'asc' }],
    })

    return readings.map(toReadingRecord)
  }

  async findOwnedById(id: string, userId: string) {
    const reading = await this.client.reading.findFirst({
      where: { id, userId },
    })

    return reading ? toReadingRecord(reading) : null
  }

  async listByUser(userId: string, page: number, limit: number) {
    const [items, total] = await Promise.all([
      this.client.reading.findMany({
        where: { userId },
        orderBy: [{ date: 'desc' }, { createdAt: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.client.reading.count({ where: { userId } }),
    ])

    return {
      items: items.map(toReadingRecord),
      total,
    }
  }

  async updateOwned(id: string, userId: string, data: UpdateReadingData) {
    const result = await this.client.reading.updateMany({
      where: { id, userId },
      data: {
        ...data,
        date: toDatabaseDate(data.date),
      },
    })

    return result.count === 1 ? this.findOwnedById(id, userId) : null
  }
}

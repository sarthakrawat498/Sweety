import { AppError } from '../../errors/app-error.js'
import type { ReadingRepository } from './reading.repository.js'
import type {
  CreateReadingInput,
  ReadingListQuery,
  UpdateReadingInput,
} from './reading.schemas.js'
import type { ReadingRecord, ReadingSlot } from './reading.types.js'

const slotLabels: Record<ReadingSlot, string> = {
  MORNING_FASTING: 'a Morning (fasting)',
  AFTER_BREAKFAST: 'an After breakfast',
  AFTER_LUNCH: 'an After lunch',
  AFTER_DINNER: 'an After dinner',
}

const isUniqueConstraintError = (error: unknown) =>
  typeof error === 'object' &&
  error !== null &&
  'code' in error &&
  error.code === 'P2002'

export class ReadingService {
  constructor(
    private readonly readings: ReadingRepository,
    private readonly today: () => string,
  ) {}

  async list(userId: string, query: ReadingListQuery) {
    const result = await this.readings.listByUser(
      userId,
      query.page,
      query.limit,
    )

    return {
      data: result.items,
      pagination: {
        page: query.page,
        limit: query.limit,
        total: result.total,
        totalPages: Math.ceil(result.total / query.limit),
      },
    }
  }

  async create(userId: string, input: CreateReadingInput) {
    this.ensureDateIsNotFuture(input.date)
    const count = await this.readings.countForDate(userId, input.date)
    if (count >= 4) {
      throw this.dailyLimitError()
    }
    await this.ensureSlotAvailable(userId, input.date, input.slot)

    try {
      return await this.readings.create({ userId, ...input })
    } catch (error: unknown) {
      if (isUniqueConstraintError(error)) {
        throw this.duplicateSlotError(input.slot)
      }

      throw error
    }
  }

  async update(userId: string, id: string, input: UpdateReadingInput) {
    const existing = await this.getOwned(userId, id)
    const next: ReadingRecord = {
      ...existing,
      date: input.date ?? existing.date,
      slot: input.slot ?? existing.slot,
      value: input.value ?? existing.value,
    }

    this.ensureDateIsNotFuture(next.date)
    await this.ensureSlotAvailable(userId, next.date, next.slot, id)

    if (next.date !== existing.date) {
      const count = await this.readings.countForDate(userId, next.date)
      if (count >= 4) {
        throw this.dailyLimitError()
      }
    }

    try {
      const updated = await this.readings.updateOwned(id, userId, {
        date: next.date,
        slot: next.slot,
        value: next.value,
      })

      if (!updated) {
        throw this.notFoundError()
      }

      return updated
    } catch (error: unknown) {
      if (isUniqueConstraintError(error)) {
        throw this.duplicateSlotError(next.slot)
      }

      throw error
    }
  }

  async delete(userId: string, id: string) {
    const deleted = await this.readings.deleteOwned(id, userId)

    if (!deleted) {
      throw this.notFoundError()
    }
  }

  private async getOwned(userId: string, id: string) {
    const reading = await this.readings.findOwnedById(id, userId)

    if (!reading) {
      throw this.notFoundError()
    }

    return reading
  }

  private ensureDateIsNotFuture(date: string) {
    if (date > this.today()) {
      throw new AppError(400, 'FUTURE_DATE', 'Date cannot be in the future.', {
        date: 'Date cannot be in the future.',
      })
    }
  }

  private async ensureSlotAvailable(
    userId: string,
    date: string,
    slot: ReadingSlot,
    excludeId?: string,
  ) {
    const duplicate = await this.readings.findDuplicate(
      userId,
      date,
      slot,
      excludeId,
    )

    if (duplicate) {
      throw this.duplicateSlotError(slot)
    }
  }

  private duplicateSlotError(slot: ReadingSlot) {
    const message = `You already have ${slotLabels[slot]} reading for this date.`
    return new AppError(409, 'DUPLICATE_SLOT', message, { slot: message })
  }

  private dailyLimitError() {
    return new AppError(
      409,
      'DAILY_LIMIT_REACHED',
      'You can add only 4 readings per day.',
    )
  }

  private notFoundError() {
    return new AppError(404, 'READING_NOT_FOUND', 'Reading not found.')
  }
}

import { apiRequest } from '../../api/http.js'
import type {
  DailyReadingResponse,
  Reading,
  ReadingInput,
  ReadingPageResponse,
} from './reading.types.js'

interface ReadingResponse {
  data: Reading
}

export const readingKeys = {
  all: ['readings'] as const,
  page: (page: number, limit: number) =>
    ['readings', 'page', page, limit] as const,
  daily: (date: string) => ['reports', 'daily', date] as const,
}

export const readingApi = {
  list(page: number, limit = 10) {
    return apiRequest<ReadingPageResponse>(
      `/api/readings?page=${page}&limit=${limit}`,
    )
  },

  daily(date: string) {
    return apiRequest<DailyReadingResponse>(
      `/api/reports/daily?date=${encodeURIComponent(date)}`,
    )
  },

  async create(input: ReadingInput) {
    const response = await apiRequest<ReadingResponse>('/api/readings', {
      method: 'POST',
      body: JSON.stringify(input),
    })
    return response.data
  },

  async update(id: string, input: ReadingInput) {
    const response = await apiRequest<ReadingResponse>(`/api/readings/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    })
    return response.data
  },

  delete(id: string) {
    return apiRequest<void>(`/api/readings/${id}`, { method: 'DELETE' })
  },
}

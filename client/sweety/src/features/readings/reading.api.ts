import { apiRequest } from '../../api/http.js'
import type {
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
}

export const readingApi = {
  list(page: number, limit = 10) {
    return apiRequest<ReadingPageResponse>(
      `/api/readings?page=${page}&limit=${limit}`,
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

export interface ApiErrorBody {
  error?: {
    code?: string
    message?: string
    fields?: Record<string, string>
  }
}

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly fields: Record<string, string>

  constructor(
    status: number,
    code: string,
    message: string,
    fields: Record<string, string> = {},
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.fields = fields
  }
}

export async function apiRequest<T>(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers)

  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  let response: Response

  try {
    response = await fetch(path, {
      ...init,
      credentials: 'include',
      headers,
    })
  } catch {
    throw new ApiError(
      0,
      'API_UNAVAILABLE',
      'Cannot reach the Sweety API. Make sure the server and database are running.',
    )
  }

  if (response.status === 204) {
    return undefined as T
  }

  let body: T & ApiErrorBody

  try {
    body = (await response.json()) as T & ApiErrorBody
  } catch {
    throw new ApiError(
      response.status,
      'INVALID_RESPONSE',
      'The Sweety API returned an invalid response. Check the server logs and try again.',
    )
  }

  if (!response.ok) {
    throw new ApiError(
      response.status,
      body.error?.code ?? 'REQUEST_FAILED',
      body.error?.message ?? 'Something went wrong. Please try again.',
      body.error?.fields,
    )
  }

  return body
}

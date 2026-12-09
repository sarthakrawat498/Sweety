import { afterEach, describe, expect, it, vi } from 'vitest'

import { apiRequest } from './http.js'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('apiRequest', () => {
  it('explains when the API cannot be reached', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')))

    await expect(apiRequest('/api/auth/register')).rejects.toMatchObject({
      code: 'API_UNAVAILABLE',
      message:
        'Cannot reach the Sweety API. Make sure the server and database are running.',
    })
  })

  it('explains when a proxy returns a non-JSON error', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response('Proxy error', {
          status: 500,
          headers: { 'Content-Type': 'text/plain' },
        }),
      ),
    )

    await expect(apiRequest('/api/auth/register')).rejects.toMatchObject({
      status: 500,
      code: 'INVALID_RESPONSE',
      message:
        'The Sweety API returned an invalid response. Check the server logs and try again.',
    })
  })
})

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryStorage, setTokenStorage, writeToken } from '@/lib/auth/token-storage'
import { ApiError, buildUrl, errorMessage, request, toFieldErrors } from './client'

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function lastCall(): [string, RequestInit] {
  return fetchMock.mock.calls[fetchMock.mock.calls.length - 1] as [string, RequestInit]
}

const fetchMock = vi.fn()

describe('buildUrl', () => {
  it('склеивает относительную базу и путь', () => {
    expect(buildUrl('/api/v1', '/orders')).toBe('/api/v1/orders')
    expect(buildUrl('/api/v1/', 'orders/5')).toBe('/api/v1/orders/5')
  })

  it('оставляет абсолютную базу полным URL', () => {
    expect(buildUrl('https://api.example.com/api/v1', 'orders')).toBe('https://api.example.com/api/v1/orders')
  })

  it('добавляет параметры и пропускает пустые', () => {
    const url = buildUrl('/api/v1', '/orders', {
      city: 'Lisbon',
      page: 2,
      category: '',
      status: undefined,
      all: null,
    })
    expect(url).toBe('/api/v1/orders?city=Lisbon&page=2')
  })

  it('кодирует значения параметров', () => {
    expect(buildUrl('/api/v1', '/orders', { city: 'New York' })).toBe('/api/v1/orders?city=New+York')
  })
})

describe('request', () => {
  let storage = createMemoryStorage()

  beforeEach(() => {
    fetchMock.mockReset()
    vi.stubGlobal('fetch', fetchMock)
    storage = createMemoryStorage()
    setTokenStorage(storage)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    setTokenStorage(null)
  })

  it('отправляет JSON-заголовки и тело', async () => {
    fetchMock.mockResolvedValue(jsonResponse(201, { data: { id: 1 } }))

    const result = await request<{ data: { id: number } }>('/orders', {
      method: 'POST',
      body: { title: 'Fix a tap' },
    })

    const [url, init] = lastCall()
    const headers = new Headers(init.headers)
    expect(url).toBe('/api/v1/orders')
    expect(init.method).toBe('POST')
    expect(init.body).toBe(JSON.stringify({ title: 'Fix a tap' }))
    expect(headers.get('Accept')).toBe('application/json')
    expect(headers.get('Content-Type')).toBe('application/json')
    expect(result).toEqual({ data: { id: 1 } })
  })

  it('не ставит Content-Type без тела и Authorization без токена', async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: [] }))

    await request('/categories')

    const headers = new Headers(lastCall()[1].headers)
    expect(headers.has('Content-Type')).toBe(false)
    expect(headers.has('Authorization')).toBe(false)
  })

  it('добавляет Bearer-токен из хранилища', async () => {
    writeToken('secret-token')
    fetchMock.mockResolvedValue(jsonResponse(200, { data: { id: 1 } }))

    await request('/me')

    expect(new Headers(lastCall()[1].headers).get('Authorization')).toBe('Bearer secret-token')
  })

  it('возвращает undefined для 204', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }))

    await expect(request('/services/1', { method: 'DELETE' })).resolves.toBeUndefined()
  })

  it('разбирает ошибки валидации по полям', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(422, {
        message: 'The title field is required.',
        errors: { title: ['The title field is required.'], budget: ['bad'] },
      }),
    )

    const error = await request('/orders', { method: 'POST', body: {} }).catch((reason: unknown) => reason)

    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).status).toBe(422)
    expect((error as ApiError).message).toBe('The title field is required.')
    expect(toFieldErrors(error)).toEqual({ title: 'The title field is required.', budget: 'bad' })
  })

  it('заменяет текст ошибок сервера на общую формулировку', async () => {
    fetchMock.mockResolvedValue(jsonResponse(500, { message: 'Server Error' }))

    const error = await request('/orders').catch((reason: unknown) => reason)

    expect((error as ApiError).status).toBe(500)
    expect((error as ApiError).message).toBe('Something went wrong on our side. Please try again later.')
  })

  it('подставляет запасное сообщение, если сервер прислал не JSON', async () => {
    fetchMock.mockResolvedValue(new Response('<html>503</html>', { status: 503 }))

    const error = await request('/orders').catch((reason: unknown) => reason)

    expect(errorMessage(error)).toBe('Something went wrong on our side. Please try again later.')
  })

  it('сообщает о недоступном сервере', async () => {
    fetchMock.mockRejectedValue(new TypeError('fetch failed'))

    const error = await request('/orders').catch((reason: unknown) => reason)

    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).status).toBe(0)
    expect((error as ApiError).message).toBe('Cannot reach the server. Check your connection and try again.')
  })
})

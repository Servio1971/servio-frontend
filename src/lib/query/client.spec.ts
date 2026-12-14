import { describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/lib/api/client'
import { createQueryClient, dropPrivateQueries, shouldRetryQuery } from './client'

describe('createQueryClient', () => {
  it('вызывает onUnauthorized только для ответа 401', async () => {
    const onUnauthorized = vi.fn()
    const client = createQueryClient({ onUnauthorized })

    await client
      .fetchQuery({
        queryKey: ['orders'],
        queryFn: () => Promise.reject(new ApiError(404, 'Not found')),
        retry: false,
      })
      .catch(() => undefined)
    await client
      .fetchQuery({
        queryKey: ['me'],
        queryFn: () => Promise.reject(new ApiError(401, 'Unauthenticated')),
        retry: false,
      })
      .catch(() => undefined)

    expect(onUnauthorized).toHaveBeenCalledTimes(1)
    expect(onUnauthorized).toHaveBeenCalledWith(expect.objectContaining({ status: 401 }))
  })
})

describe('shouldRetryQuery', () => {
  it('повторяет сетевые ошибки и ошибки 5xx', () => {
    expect(shouldRetryQuery(0, new ApiError(0, 'offline'))).toBe(true)
    expect(shouldRetryQuery(1, new ApiError(503, 'down'))).toBe(true)
  })

  it('не повторяет ошибки 4xx и останавливается после двух неудач', () => {
    expect(shouldRetryQuery(0, new ApiError(404, 'missing'))).toBe(false)
    expect(shouldRetryQuery(0, new ApiError(422, 'invalid'))).toBe(false)
    expect(shouldRetryQuery(2, new ApiError(503, 'down'))).toBe(false)
  })
})

describe('dropPrivateQueries', () => {
  it('удаляет только данные сессии', () => {
    const client = createQueryClient({ onUnauthorized: () => undefined })
    client.setQueryData(['me'], { id: 1 })
    client.setQueryData(['me', 'orders', { page: 1 }], [])
    client.setQueryData(['orders', 'detail', 5, 'responses'], [])
    client.setQueryData(['orders', 'detail', 5], { id: 5 })
    client.setQueryData(['orders', 'list', { page: 1 }], [])
    client.setQueryData(['categories'], [])

    dropPrivateQueries(client)

    expect(client.getQueryData(['me'])).toBeUndefined()
    expect(client.getQueryData(['me', 'orders', { page: 1 }])).toBeUndefined()
    expect(client.getQueryData(['orders', 'detail', 5, 'responses'])).toBeUndefined()
    expect(client.getQueryData(['orders', 'detail', 5])).toEqual({ id: 5 })
    expect(client.getQueryData(['orders', 'list', { page: 1 }])).toEqual([])
    expect(client.getQueryData(['categories'])).toEqual([])
  })
})

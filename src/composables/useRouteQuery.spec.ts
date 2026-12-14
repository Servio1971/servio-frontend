import { describe, expect, it } from 'vitest'
import { mergeQuery, queryInt, queryString } from './useRouteQuery'

describe('queryString', () => {
  it('достаёт первый параметр', () => {
    expect(queryString('open')).toBe('open')
    expect(queryString(['a', 'b'])).toBe('a')
    expect(queryString(null)).toBe('')
    expect(queryString(undefined)).toBe('')
  })
})

describe('queryInt', () => {
  it('возвращает положительное целое или запасное значение', () => {
    expect(queryInt('3', 1)).toBe(3)
    expect(queryInt('0', 1)).toBe(1)
    expect(queryInt('-2', 1)).toBe(1)
    expect(queryInt('abc', 7)).toBe(7)
    expect(queryInt(undefined, 2)).toBe(2)
  })
})

describe('mergeQuery', () => {
  it('заменяет перечисленные ключи и сохраняет остальные', () => {
    expect(mergeQuery({ status: 'open', city: 'Lisbon', page: '2' }, { city: 'Porto' })).toEqual({
      status: 'open',
      city: 'Porto',
      page: '2',
    })
  })

  it('удаляет ключи с null, undefined и пустой строкой', () => {
    // Упомянутый в правке ключ всегда заменяется; пустое значение его стирает.
    expect(mergeQuery({ status: 'open', city: 'Lisbon' }, { city: null, extra: '' })).toEqual({ status: 'open' })
    expect(mergeQuery({ status: 'open' }, { status: undefined })).toEqual({})
  })
})

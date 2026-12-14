import { afterEach, describe, expect, it, vi } from 'vitest'
import { createMemoryStorage, readToken, setTokenStorage, writeToken } from './token-storage'

describe('token storage', () => {
  afterEach(() => {
    setTokenStorage(null)
    vi.unstubAllGlobals()
  })

  it('сохраняет, читает и удаляет токен', () => {
    setTokenStorage(createMemoryStorage())

    expect(readToken()).toBeNull()

    writeToken('first-token')
    expect(readToken()).toBe('first-token')

    writeToken('second-token')
    expect(readToken()).toBe('second-token')

    writeToken(null)
    expect(readToken()).toBeNull()
  })

  it('продолжает работать в памяти, когда localStorage недоступен', () => {
    vi.stubGlobal('localStorage', undefined)

    writeToken('in-memory')
    expect(readToken()).toBe('in-memory')
  })

  it('не падает, когда доступ к localStorage запрещён', () => {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('Access is denied')
      },
    })

    try {
      writeToken('still-works')
      expect(readToken()).toBe('still-works')
    } finally {
      Reflect.deleteProperty(globalThis, 'localStorage')
    }
  })
})

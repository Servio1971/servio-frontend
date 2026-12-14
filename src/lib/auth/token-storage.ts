// Хранилище Bearer-токена Sanctum. В браузере — localStorage,
// при запрете доступа (приватный режим, тесты) — память процесса.

const TOKEN_KEY = 'servio.token'

export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export function createMemoryStorage(): StorageLike {
  const entries = new Map<string, string>()
  return {
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => void entries.set(key, value),
    removeItem: (key) => void entries.delete(key),
  }
}

let override: StorageLike | null = null

// Создаётся один раз: иначе при недоступном localStorage токен запишется в одно
// хранилище, а прочитается из другого.
const memoryStorage = createMemoryStorage()

/** Подменяет хранилище (используется в тестах); `null` возвращает стандартное. */
export function setTokenStorage(storage: StorageLike | null): void {
  override = storage
}

function getStorage(): StorageLike {
  if (override) return override
  try {
    if (typeof globalThis.localStorage !== 'undefined') return globalThis.localStorage
  } catch {
    // Доступ к localStorage запрещён — работаем в памяти.
  }
  return memoryStorage
}

export function readToken(): string | null {
  try {
    const token = getStorage().getItem(TOKEN_KEY)
    return token ? token : null
  } catch {
    return null
  }
}

export function writeToken(token: string | null): void {
  const storage = getStorage()
  if (token === null) {
    storage.removeItem(TOKEN_KEY)
  } else {
    storage.setItem(TOKEN_KEY, token)
  }
}

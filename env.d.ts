/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Базовый URL API. По умолчанию `/api/v1`: в разработке его проксирует Vite. */
  readonly VITE_API_BASE_URL?: string
}

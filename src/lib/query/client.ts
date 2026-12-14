// Настройка TanStack Query: повторы, единая обработка ошибок, чистка закрытых данных.

import { MutationCache, QueryCache, QueryClient } from '@tanstack/vue-query'
import { ApiError } from '@/lib/api/client'

export interface QueryClientHooks {
  /** Вызывается при ответе 401 от API. */
  onUnauthorized: (error: ApiError) => void
}

/** Повторяем сетевые сбои и 5xx; повтор ошибки 4xx ничего не изменит. */
export function shouldRetryQuery(failureCount: number, error: Error): boolean {
  const isClientError = error instanceof ApiError && error.status > 0 && error.status < 500
  return !isClientError && failureCount < 2
}

export function createQueryClient(hooks: QueryClientHooks): QueryClient {
  const onError = (error: Error) => {
    if (error instanceof ApiError && error.status === 401) hooks.onUnauthorized(error)
  }

  return new QueryClient({
    queryCache: new QueryCache({ onError }),
    mutationCache: new MutationCache({ onError }),
    defaultOptions: {
      queries: {
        retry: shouldRetryQuery,
        refetchOnWindowFocus: false,
        staleTime: 30_000,
      },
      mutations: {
        retry: false,
      },
    },
  })
}

/**
 * Ключи данных, которые доступны только авторизованному пользователю:
 * всё под `me` и список откликов на заказ (`['orders', 'detail', id, 'responses']`).
 */
function isPrivateQueryKey(key: readonly unknown[]): boolean {
  if (key[0] === 'me') return true
  return key[0] === 'orders' && key[key.length - 1] === 'responses'
}

/** Удаляет из кэша всё, что связано с текущей сессией (выход, протухший токен). */
export function dropPrivateQueries(queryClient: QueryClient): void {
  queryClient.removeQueries({ predicate: (query) => isPrivateQueryKey(query.queryKey) })
}

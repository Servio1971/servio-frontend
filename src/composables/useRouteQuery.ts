// Фильтры списков живут в URL, чтобы ссылкой можно было поделиться и вернуться назад.

import { useRouter } from 'vue-router'
import type { LocationQuery, LocationQueryRaw, LocationQueryValue } from 'vue-router'

export type QueryPatch = Record<string, string | number | null | undefined>

/** Первый параметр без распаковки → либо `'page=2'`, либо `['a', 'b']`. */
export function queryString(value: LocationQueryValue | LocationQueryValue[] | undefined): string {
  const first = Array.isArray(value) ? value[0] : value
  return first ?? ''
}

/** Положительное целое из параметра, иначе `fallback`. */
export function queryInt(value: LocationQueryValue | LocationQueryValue[] | undefined, fallback: number): number {
  const parsed = Number.parseInt(queryString(value), 10)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
}

/** Новый набор параметров: перечисленные ключи заменяются, `null`/`''` удаляются. */
export function mergeQuery(current: LocationQuery, patch: QueryPatch): LocationQueryRaw {
  const next: LocationQueryRaw = {}

  for (const [key, value] of Object.entries(current)) {
    if (!(key in patch)) next[key] = value
  }

  for (const [key, value] of Object.entries(patch)) {
    if (value !== null && value !== undefined && value !== '') next[key] = String(value)
  }

  return next
}

export function useRouteQuery() {
  const router = useRouter()

  /** Заменяет параметры без добавления записи в историю. */
  function patch(values: QueryPatch): Promise<unknown> {
    return router.replace({ query: mergeQuery(router.currentRoute.value.query, values) })
  }

  return { router, patch }
}

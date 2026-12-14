import { useQuery } from '@tanstack/vue-query'
import { categoriesApi } from '@/lib/api/categories'
import { queryKeys } from '@/lib/api/keys'

/** Справочник категорий меняется редко — держим в кэше подольше. */
export function useCategories() {
  return useQuery(() => ({
    queryKey: queryKeys.categories,
    queryFn: () => categoriesApi.list(),
    staleTime: 5 * 60_000,
  }))
}

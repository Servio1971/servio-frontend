import { keepPreviousData, useQuery } from '@tanstack/vue-query'
import type { Ref } from 'vue'
import { queryKeys } from '@/lib/api/keys'
import { usersApi } from '@/lib/api/users'

export function useUser(id: Ref<number>, enabled: () => boolean = () => true) {
  return useQuery(() => ({
    queryKey: queryKeys.user(id.value),
    queryFn: () => usersApi.show(id.value),
    enabled,
  }))
}

export function useUserReviews(id: Ref<number>, page: Ref<number>) {
  return useQuery(() => ({
    queryKey: queryKeys.userReviews(id.value, page.value),
    queryFn: () => usersApi.reviews(id.value, page.value),
    placeholderData: keepPreviousData,
  }))
}

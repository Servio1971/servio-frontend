import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { authApi, type UpdateProfileInput } from '@/lib/api/auth'
import { queryKeys } from '@/lib/api/keys'

/** Сохраняет профиль и сразу кладёт ответ в кэш `me`, чтобы шапка обновилась без перезагрузки. */
export function useUpdateProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: UpdateProfileInput) => authApi.updateProfile(input),
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.me, user)
    },
  })
}

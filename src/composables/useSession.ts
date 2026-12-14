import { computed } from 'vue'
import { useQuery, useQueryClient } from '@tanstack/vue-query'
import { authApi, type LoginInput, type RegisterInput } from '@/lib/api/auth'
import { queryKeys } from '@/lib/api/keys'
import type { MeUser } from '@/lib/api/types'
import { dropPrivateQueries } from '@/lib/query/client'
import { useAuthStore } from '@/stores/auth'

/** Профиль текущего пользователя и вход/выход. Может вызываться в любом компоненте. */
export function useSession() {
  const auth = useAuthStore()
  const queryClient = useQueryClient()

  const meQuery = useQuery(() => ({
    queryKey: queryKeys.me,
    queryFn: () => authApi.me(),
    enabled: () => auth.isAuthenticated,
    staleTime: Infinity,
    retry: false,
  }))

  function applyAuth(user: MeUser, token: string): void {
    auth.setToken(token)
    queryClient.setQueryData(queryKeys.me, user)
  }

  async function login(input: LoginInput): Promise<void> {
    const { user, token } = await authApi.login(input)
    applyAuth(user, token)
  }

  async function register(input: RegisterInput): Promise<void> {
    const { user, token } = await authApi.register(input)
    applyAuth(user, token)
  }

  async function logout(): Promise<void> {
    try {
      await authApi.logout()
    } catch {
      // Токен мог быть отозван ранее — локально выходим в любом случае.
    }
    auth.setToken(null)
    dropPrivateQueries(queryClient)
  }

  return {
    /** Профиль; `undefined`, пока пользователь не вошёл или профиль не загружен. */
    user: computed<MeUser | undefined>(() => (auth.isAuthenticated ? meQuery.data.value : undefined)),
    /** Идёт первичная загрузка профиля при наличии токена. */
    isLoading: meQuery.isLoading,
    login,
    register,
    logout,
  }
}

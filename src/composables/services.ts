import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import type { QueryClient } from '@tanstack/vue-query'
import type { Ref } from 'vue'
import { queryKeys } from '@/lib/api/keys'
import { servicesApi, type ServiceInput, type ServiceListFilters, type ServiceUpdateInput } from '@/lib/api/services'
import type { MeUser } from '@/lib/api/types'

export type { ServiceListFilters }

/** id вошедшего пользователя из кэша профиля (профиль ещё мог не загрузиться). */
function currentUserId(queryClient: QueryClient): number | undefined {
  return queryClient.getQueryData<MeUser>(queryKeys.me)?.id
}

/** Каталог, «мои услуги» и публичный профиль владельца, где тоже показан список услуг. */
function invalidateServiceLists(queryClient: QueryClient): Promise<unknown> {
  const ownerId = currentUserId(queryClient)

  return Promise.all([
    queryClient.invalidateQueries({ queryKey: ['services'] }),
    queryClient.invalidateQueries({ queryKey: queryKeys.myServices }),
    ...(ownerId ? [queryClient.invalidateQueries({ queryKey: queryKeys.user(ownerId) })] : []),
  ])
}

export function useServices(filters: Ref<ServiceListFilters>) {
  return useQuery(() => ({
    queryKey: queryKeys.services(filters.value),
    queryFn: () => servicesApi.list(filters.value),
    placeholderData: keepPreviousData,
  }))
}

export function useService(id: Ref<number>, enabled: () => boolean = () => true) {
  return useQuery(() => ({
    queryKey: queryKeys.service(id.value),
    queryFn: () => servicesApi.show(id.value),
    enabled,
  }))
}

export function useMyServices(enabled: () => boolean) {
  return useQuery(() => ({
    queryKey: queryKeys.myServices,
    queryFn: () => servicesApi.mine(),
    enabled,
  }))
}

export function useCreateService() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: ServiceInput) => servicesApi.create(input),
    onSuccess: () => invalidateServiceLists(queryClient),
  })
}

/** id передаётся в переменных: одна мутация обслуживает и страницу услуги, и список «моих услуг». */
export function useUpdateService() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: ServiceUpdateInput }) => servicesApi.update(id, input),
    onSuccess: (service) => {
      queryClient.setQueryData(queryKeys.service(service.id), service)
      return invalidateServiceLists(queryClient)
    },
  })
}

export function useDeleteService() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => servicesApi.remove(id),
    onSuccess: (_result, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.service(id) })
      return invalidateServiceLists(queryClient)
    },
  })
}

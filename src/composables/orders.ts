import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import type { QueryClient } from '@tanstack/vue-query'
import type { Ref } from 'vue'
import { queryKeys } from '@/lib/api/keys'
import {
  ordersApi,
  type OrderInput,
  type OrderListFilters,
  type MyOrderFilters,
  type OrderUpdateInput,
} from '@/lib/api/orders'
import { responsesApi, type OfferInput } from '@/lib/api/responses'
import { type ReviewInput, usersApi } from '@/lib/api/users'

export type { MyOrderFilters, OrderListFilters }

/** Обновляет доску, карточки заказов, «мои заказы» и «мои отклики». */
function invalidateOrderLists(queryClient: QueryClient): Promise<unknown> {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: ['orders', 'list'] }),
    queryClient.invalidateQueries({ queryKey: ['me'] }),
  ])
}

export function useOrders(filters: Ref<OrderListFilters>) {
  return useQuery(() => ({
    queryKey: queryKeys.orders(filters.value),
    queryFn: () => ordersApi.list(filters.value),
    placeholderData: keepPreviousData,
  }))
}

export function useMyOrders(filters: Ref<MyOrderFilters>) {
  return useQuery(() => ({
    queryKey: queryKeys.myOrders(filters.value),
    queryFn: () => ordersApi.mine(filters.value),
    placeholderData: keepPreviousData,
  }))
}

/** «Мои отклики»: сервер отдаёт фиксированными страницами по 15. */
export function useMyOffers(page: Ref<number>) {
  return useQuery(() => ({
    queryKey: queryKeys.myResponses(page.value),
    queryFn: () => responsesApi.mine(page.value),
    placeholderData: keepPreviousData,
  }))
}

export function useOrder(id: Ref<number>, enabled: () => boolean = () => true) {
  return useQuery(() => ({
    queryKey: queryKeys.order(id.value),
    queryFn: () => ordersApi.show(id.value),
    enabled,
  }))
}

/** Отклики на заказ: заказчик видит все, остальные — только свой. */
export function useOrderResponses(orderId: Ref<number>, enabled: () => boolean) {
  return useQuery(() => ({
    queryKey: queryKeys.orderResponses(orderId.value),
    queryFn: () => responsesApi.listForOrder(orderId.value),
    enabled,
  }))
}

export function useCreateOrder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: OrderInput) => ordersApi.create(input),
    onSuccess: () => invalidateOrderLists(queryClient),
  })
}

/** Редактирование заказа заказчиком (сервер разрешает только в статусе `open`). */
export function useUpdateOrder(id: Ref<number>) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: OrderUpdateInput) => ordersApi.update(id.value, input),
    onSuccess: (order) => {
      queryClient.setQueryData(queryKeys.order(order.id), order)
      return invalidateOrderLists(queryClient)
    },
  })
}

export function useCancelOrder(id: Ref<number>) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => ordersApi.cancel(id.value),
    onSuccess: (order) => {
      queryClient.setQueryData(queryKeys.order(order.id), order)
      return invalidateOrderLists(queryClient)
    },
  })
}

export function useCompleteOrder(id: Ref<number>) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => ordersApi.complete(id.value),
    onSuccess: (order) => {
      queryClient.setQueryData(queryKeys.order(order.id), order)
      return invalidateOrderLists(queryClient)
    },
  })
}

export function useCreateOffer(orderId: Ref<number>) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: OfferInput) => responsesApi.create(orderId.value, input),
    onSuccess: () =>
      Promise.all([
        // Префикс карточки обновляет и сам заказ (счётчик откликов), и их список.
        queryClient.invalidateQueries({ queryKey: queryKeys.order(orderId.value) }),
        queryClient.invalidateQueries({ queryKey: ['me'] }),
      ]),
  })
}

export function useAcceptOffer(orderId: Ref<number>) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (responseId: number) => responsesApi.accept(orderId.value, responseId),
    onSuccess: () =>
      Promise.all([
        // Заказ переходит в «в работе»: обновляем карточку, список откликов и доску.
        queryClient.invalidateQueries({ queryKey: queryKeys.order(orderId.value) }),
        queryClient.invalidateQueries({ queryKey: ['orders', 'list'] }),
        queryClient.invalidateQueries({ queryKey: ['me'] }),
      ]),
  })
}

export function useCreateReview(orderId: Ref<number>) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: ReviewInput & { executorId: number }) => {
      const { executorId: _executorId, ...review } = input
      return usersApi.createReview(orderId.value, review)
    },
    onSuccess: (_review, input) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.order(orderId.value) }),
        // Рейтинг исполнителя и список отзывов в его профиле изменились.
        queryClient.invalidateQueries({ queryKey: queryKeys.user(input.executorId) }),
      ]),
  })
}

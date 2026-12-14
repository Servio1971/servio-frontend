import { request } from './client'
import type { Collection, OrderResponse, Paginated, Single } from './types'

export interface OfferInput {
  message: string
  /** Евроценты или `null`, если цена не названа. */
  price: number | null
}

export const responsesApi = {
  /** Заказчик получает все отклики на свой заказ, остальные — только свой. */
  async listForOrder(orderId: number): Promise<OrderResponse[]> {
    return (await request<Collection<OrderResponse>>(`/orders/${orderId}/responses`)).data
  },

  async create(orderId: number, input: OfferInput): Promise<OrderResponse> {
    return (await request<Single<OrderResponse>>(`/orders/${orderId}/responses`, { method: 'POST', body: input }))
      .data
  },

  async accept(orderId: number, responseId: number): Promise<OrderResponse> {
    return (await request<Single<OrderResponse>>(`/orders/${orderId}/responses/${responseId}/accept`, { method: 'POST' }))
      .data
  },

  mine(page: number): Promise<Paginated<OrderResponse>> {
    return request('/me/responses', { params: { page } })
  },
}

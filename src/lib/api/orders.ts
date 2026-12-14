import { request, type QueryValue } from './client'
import type { Order, OrderStatus, Paginated, Single } from './types'

export interface OrderListFilters {
  /** Slug или id категории; пустая строка — все категории. */
  category: string
  /** Точное название города (совпадение без учёта регистра). */
  city: string
  status: OrderStatus
  page: number
}

export interface MyOrderFilters {
  /** Пустая строка — все статусы. */
  status: OrderStatus | ''
  page: number
}

export interface OrderInput {
  category_id: number
  title: string
  description: string
  city: string
  /** Евроценты или `null`, если бюджет не задан. */
  budget: number | null
}

export type OrderUpdateInput = Partial<OrderInput>

function pageParams(page: number): Record<string, QueryValue> {
  return { page, per_page: 12 }
}

export const ordersApi = {
  list(filters: OrderListFilters): Promise<Paginated<Order>> {
    return request('/orders', {
      params: {
        category: filters.category,
        city: filters.city,
        status: filters.status,
        ...pageParams(filters.page),
      },
    })
  },

  mine(filters: MyOrderFilters): Promise<Paginated<Order>> {
    return request('/me/orders', { params: { status: filters.status, ...pageParams(filters.page) } })
  },

  async show(id: number): Promise<Order> {
    return (await request<Single<Order>>(`/orders/${id}`)).data
  },

  async create(input: OrderInput): Promise<Order> {
    return (await request<Single<Order>>('/orders', { method: 'POST', body: input })).data
  },

  async update(id: number, input: OrderUpdateInput): Promise<Order> {
    return (await request<Single<Order>>(`/orders/${id}`, { method: 'PATCH', body: input })).data
  },

  async cancel(id: number): Promise<Order> {
    return (await request<Single<Order>>(`/orders/${id}/cancel`, { method: 'POST' })).data
  },

  async complete(id: number): Promise<Order> {
    return (await request<Single<Order>>(`/orders/${id}/complete`, { method: 'POST' })).data
  },
}

import { request, type QueryValue } from './client'
import type { Collection, Paginated, PriceUnit, Service, Single } from './types'

export interface ServiceListFilters {
  /** Slug или id категории; пустая строка — все категории. */
  category: string
  /** Точное название города (совпадение без учёта регистра). */
  city: string
  page: number
}

export interface ServiceInput {
  category_id: number
  title: string
  description: string
  city: string
  /** Евроценты. */
  price_from: number
  price_unit: PriceUnit
  is_active: boolean
}

export type ServiceUpdateInput = Partial<ServiceInput>

function pageParams(page: number): Record<string, QueryValue> {
  return { page, per_page: 12 }
}

export const servicesApi = {
  list(filters: ServiceListFilters): Promise<Paginated<Service>> {
    return request('/services', {
      params: { category: filters.category, city: filters.city, ...pageParams(filters.page) },
    })
  },

  /** Все услуги текущего пользователя, включая неактивные. */
  async mine(): Promise<Service[]> {
    return (await request<Collection<Service>>('/me/services')).data
  },

  async show(id: number): Promise<Service> {
    return (await request<Single<Service>>(`/services/${id}`)).data
  },

  async create(input: ServiceInput): Promise<Service> {
    return (await request<Single<Service>>('/services', { method: 'POST', body: input })).data
  },

  async update(id: number, input: ServiceUpdateInput): Promise<Service> {
    return (await request<Single<Service>>(`/services/${id}`, { method: 'PATCH', body: input })).data
  },

  async remove(id: number): Promise<void> {
    await request<void>(`/services/${id}`, { method: 'DELETE' })
  },
}

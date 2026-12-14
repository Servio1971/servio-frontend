import { request } from './client'
import type { Category, Collection } from './types'

export const categoriesApi = {
  /** Справочник категорий (без пагинации, отсортирован по названию). */
  async list(): Promise<Category[]> {
    return (await request<Collection<Category>>('/categories')).data
  },
}

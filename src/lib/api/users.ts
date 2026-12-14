import { request } from './client'
import type { Paginated, Review, Single, UserPublic } from './types'

export interface ReviewInput {
  /** От 1 до 5. */
  rating: number
  text: string
}

export const usersApi = {
  async show(id: number): Promise<UserPublic> {
    return (await request<Single<UserPublic>>(`/users/${id}`)).data
  },

  reviews(id: number, page: number): Promise<Paginated<Review>> {
    return request(`/users/${id}/reviews`, { params: { page } })
  },

  async createReview(orderId: number, input: ReviewInput): Promise<Review> {
    return (await request<Single<Review>>(`/orders/${orderId}/review`, { method: 'POST', body: input })).data
  },
}

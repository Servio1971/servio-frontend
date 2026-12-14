// Типы ответов API Servio. Поля повторяют JSON бэкенда 1:1 (snake_case).
// Ключи, которые Laravel опускает для незагруженных связей, помечены как необязательные.

export type OrderStatus = 'open' | 'in_progress' | 'completed' | 'cancelled'
export type ResponseStatus = 'pending' | 'accepted' | 'rejected'
export type PriceUnit = 'hour' | 'job'

export interface UserPublic {
  id: number
  name: string
  city: string | null
  bio: string | null
  rating_avg?: number | null
  reviews_count?: number
  services?: Service[]
}

/** Собственный аккаунт: в отличие от публичной карточки содержит email. */
export interface MeUser {
  id: number
  name: string
  email: string
  city: string | null
  bio: string | null
  created_at: string
}

export interface Category {
  id: number
  name: string
  slug: string
}

export interface Order {
  id: number
  title: string
  description: string
  city: string
  /** Евроценты. */
  budget: number | null
  status: OrderStatus
  customer?: UserPublic
  category?: Category
  executor?: UserPublic | null
  responses_count?: number
  /** Приходит в `/me/orders`, `/orders/{id}` и ответах `cancel`/`complete`. */
  has_review?: boolean
  created_at: string
  updated_at: string
}

/** Отклик исполнителя на заказ. В интерфейсе называется «offer». */
export interface OrderResponse {
  id: number
  order_id: number
  message: string
  /** Евроценты. */
  price: number | null
  status: ResponseStatus
  provider?: UserPublic
  order?: Order
  created_at: string
}

export interface Service {
  id: number
  title: string
  description: string
  city: string
  /** Евроценты. */
  price_from: number
  price_unit: PriceUnit
  is_active: boolean
  provider?: UserPublic
  category?: Category
  created_at: string
}

export interface Review {
  id: number
  order_id: number
  rating: number
  text: string
  author?: UserPublic
  created_at: string
}

export interface AuthResponse {
  user: MeUser
  token: string
}

export interface Single<T> {
  data: T
}

export interface Collection<T> {
  data: T[]
}

export interface PaginationMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
  from: number | null
  to: number | null
}

export interface Paginated<T> {
  data: T[]
  meta: PaginationMeta
  links: Record<string, string | null>
}

export interface ApiErrorBody {
  message?: string
  errors?: Record<string, string[]>
}

// Ключи кэша TanStack Query. Инвалидация по префиксу обновляет и списки, и карточки.
export const queryKeys = {
  me: ['me'] as const,
  categories: ['categories'] as const,
  orders: (filters: object) => ['orders', 'list', filters] as const,
  order: (id: number) => ['orders', 'detail', id] as const,
  orderResponses: (id: number) => ['orders', 'detail', id, 'responses'] as const,
  myOrders: (filters: object) => ['me', 'orders', filters] as const,
  myResponses: (page: number) => ['me', 'responses', page] as const,
  services: (filters: object) => ['services', 'list', filters] as const,
  service: (id: number) => ['services', 'detail', id] as const,
  myServices: ['me', 'services'] as const,
  user: (id: number) => ['users', id] as const,
  userReviews: (id: number, page: number) => ['users', id, 'reviews', page] as const,
} as const

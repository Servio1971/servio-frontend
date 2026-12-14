// Названия и цвета статусов заказа и отклика — в одном месте, чтобы интерфейс не расходился.

import type { OrderStatus, PriceUnit, ResponseStatus } from '@/lib/api/types'

export type BadgeTone = 'neutral' | 'brand' | 'hivis' | 'warn' | 'ok' | 'danger'

export interface StatusMeta {
  label: string
  tone: BadgeTone
}

export const ORDER_STATUSES: readonly OrderStatus[] = ['open', 'in_progress', 'completed', 'cancelled']
export const RESPONSE_STATUSES: readonly ResponseStatus[] = ['pending', 'accepted', 'rejected']

export function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === 'string' && (ORDER_STATUSES as readonly string[]).includes(value)
}

export function isPriceUnit(value: unknown): value is PriceUnit {
  return value === 'hour' || value === 'job'
}

export const ORDER_STATUS_META: Record<OrderStatus, StatusMeta> = {
  open: { label: 'Open', tone: 'brand' },
  in_progress: { label: 'In progress', tone: 'hivis' },
  completed: { label: 'Done', tone: 'ok' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
}

export const RESPONSE_STATUS_META: Record<ResponseStatus, StatusMeta> = {
  pending: { label: 'Pending', tone: 'warn' },
  accepted: { label: 'Accepted', tone: 'ok' },
  rejected: { label: 'Declined', tone: 'neutral' },
}

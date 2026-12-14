// Форматирование денег, дат и вспомогательные текстовые функции.

import type { PriceUnit, Service } from '@/lib/api/types'

const LOCALE = 'en-GB'

const currency = new Intl.NumberFormat(LOCALE, { style: 'currency', currency: 'EUR' })
const longDate = new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'short', year: 'numeric' })
const relativeTime = new Intl.RelativeTimeFormat(LOCALE, { numeric: 'auto' })

export const PRICE_UNIT_LABELS: Record<PriceUnit, string> = {
  hour: 'per hour',
  job: 'per job',
}

const AMOUNT_PATTERN = /^\d{1,7}([.,]\d{1,2})?$/

/** Сумма в евроцентах: «€75.00». */
export function formatMoney(cents: number): string {
  return currency.format(cents / 100)
}

/** Бюджет заказа: для `null` честно говорим, что он не задан. */
export function formatBudget(cents: number | null): string {
  return cents === null ? 'Budget not set' : formatMoney(cents)
}

/** Строка вида «From €45.00 per hour». */
export function formatServicePrice(service: Pick<Service, 'price_from' | 'price_unit'>): string {
  return `From ${formatMoney(service.price_from)} ${PRICE_UNIT_LABELS[service.price_unit]}`
}

/**
 * Переводит введённую сумму («75», «75.5», «75,50») в евроценты.
 * Возвращает `null`, если введено не число или больше двух знаков после запятой.
 */
export function parseAmountToCents(value: string): number | null {
  const normalized = value.trim().replace(',', '.')
  if (!AMOUNT_PATTERN.test(normalized)) return null

  const [whole, fraction = ''] = normalized.split('.')
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'))
}

/** Обратное преобразование для подстановки в поле ввода: 7550 → «75.50». */
export function formatCentsAsInput(cents: number | null): string {
  return cents === null ? '' : (cents / 100).toFixed(2)
}

export function formatDate(iso: string): string {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? '' : longDate.format(date)
}

/** «just now», «5 minutes ago», «2 days ago»; старше месяца — дата. */
export function formatRelativeTime(iso: string, now: number = Date.now()): string {
  const then = new Date(iso).getTime()
  if (Number.isNaN(then)) return ''

  const seconds = Math.round((now - then) / 1000)
  const elapsed = Math.abs(seconds)

  if (elapsed < 45) return 'just now'
  if (elapsed < 2_700) return relativeTime.format(-Math.round(seconds / 60), 'minute')
  if (elapsed < 79_200) return relativeTime.format(-Math.round(seconds / 3_600), 'hour')
  if (elapsed < 2_592_000) return relativeTime.format(-Math.round(seconds / 86_400), 'day')
  return formatDate(iso)
}

/** Инициалы для аватара: «João Costa» → «JC». */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  return parts
    .slice(0, 2)
    .map((part) => part[0] ?? '')
    .join('')
    .toUpperCase()
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`
}

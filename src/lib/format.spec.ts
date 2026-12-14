import { describe, expect, it } from 'vitest'
import {
  formatCentsAsInput,
  formatMoney,
  formatRelativeTime,
  formatServicePrice,
  initials,
  parseAmountToCents,
  pluralize,
} from './format'

describe('parseAmountToCents', () => {
  it('переводит целые и дробные суммы в евроценты', () => {
    expect(parseAmountToCents('75')).toBe(7500)
    expect(parseAmountToCents('75.5')).toBe(7550)
    expect(parseAmountToCents('75,50')).toBe(7550)
    expect(parseAmountToCents(' 12.30 ')).toBe(1230)
    expect(parseAmountToCents('0075')).toBe(7500)
    expect(parseAmountToCents('0')).toBe(0)
  })

  it('отклоняет всё, что не сумма с двумя знаками после запятой', () => {
    expect(parseAmountToCents('')).toBeNull()
    expect(parseAmountToCents('-5')).toBeNull()
    expect(parseAmountToCents('1.234')).toBeNull()
    expect(parseAmountToCents('abc')).toBeNull()
    expect(parseAmountToCents('12.34.56')).toBeNull()
  })
})

describe('formatCentsAsInput', () => {
  it('возвращает сумму в виде строки для поля ввода', () => {
    expect(formatCentsAsInput(7550)).toBe('75.50')
    expect(formatCentsAsInput(0)).toBe('0.00')
    expect(formatCentsAsInput(null)).toBe('')
  })
})

describe('formatMoney', () => {
  it('форматирует евроценты в евро с двумя знаками', () => {
    expect(formatMoney(7500)).toBe('€75.00')
    expect(formatMoney(5)).toBe('€0.05')
  })

  it('собирает строку цены услуги с единицей', () => {
    expect(formatServicePrice({ price_from: 4500, price_unit: 'hour' })).toBe('From €45.00 per hour')
    expect(formatServicePrice({ price_from: 9000, price_unit: 'job' })).toBe('From €90.00 per job')
  })
})

describe('formatRelativeTime', () => {
  const now = Date.UTC(2026, 11, 14, 12, 0, 0)
  const ago = (milliseconds: number) => new Date(now - milliseconds).toISOString()

  it('выбирает единицу по давности', () => {
    expect(formatRelativeTime(ago(10_000), now)).toBe('just now')
    expect(formatRelativeTime(ago(5 * 60_000), now)).toBe('5 minutes ago')
    expect(formatRelativeTime(ago(3 * 3_600_000), now)).toBe('3 hours ago')
    expect(formatRelativeTime(ago(2 * 86_400_000), now)).toBe('2 days ago')
  })

  it('для старых дат показывает дату', () => {
    expect(formatRelativeTime(ago(40 * 86_400_000), now)).toBe('4 Nov 2026')
  })

  it('не падает на неверной дате', () => {
    expect(formatRelativeTime('not-a-date', now)).toBe('')
  })
})

describe('initials', () => {
  it('берёт первые буквы двух слов', () => {
    expect(initials('João Costa')).toBe('JC')
    expect(initials('ana')).toBe('A')
    expect(initials('   ')).toBe('')
  })
})

describe('pluralize', () => {
  it('согласует слово с числом', () => {
    expect(pluralize(1, 'offer')).toBe('1 offer')
    expect(pluralize(2, 'offer')).toBe('2 offers')
    expect(pluralize(0, 'review')).toBe('0 reviews')
  })
})

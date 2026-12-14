import { describe, expect, it } from 'vitest'
import { safeRedirect } from './routing'

describe('safeRedirect', () => {
  const fallback = { name: 'home' }

  it('пропускает внутренние пути', () => {
    expect(safeRedirect('/orders/5', fallback)).toBe('/orders/5')
    expect(safeRedirect('/me/orders?status=open', fallback)).toBe('/me/orders?status=open')
  })

  it('отклоняет внешние и подозрительные адреса', () => {
    expect(safeRedirect(undefined, fallback)).toBe(fallback)
    expect(safeRedirect('https://evil.example', fallback)).toBe(fallback)
    expect(safeRedirect('//evil.example', fallback)).toBe(fallback)
    expect(safeRedirect('/\\evil.example', fallback)).toBe(fallback)
  })
})

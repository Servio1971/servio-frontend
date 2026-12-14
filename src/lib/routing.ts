import type { RouteLocationRaw } from 'vue-router'

/** Пропускает только внутренние пути, чтобы параметр `redirect` не уводил с сайта. */
export function safeRedirect(value: string | undefined, fallback: RouteLocationRaw): RouteLocationRaw {
  const isInternal = value !== undefined && value.startsWith('/') && !value.startsWith('//') && !value.startsWith('/\\')
  return isInternal ? value : fallback
}

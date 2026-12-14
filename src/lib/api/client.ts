// HTTP-клиент API: JSON, Bearer-токен, единый разбор ошибок Laravel.

import { readToken } from '@/lib/auth/token-storage'
import type { ApiErrorBody } from './types'

export const DEFAULT_BASE_URL = '/api/v1'

export type QueryValue = string | number | boolean | null | undefined

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  /** Параметры строки запроса; пустые и `null`/`undefined` значения пропускаются. */
  params?: Record<string, QueryValue>
  /** Тело запроса — сериализуется в JSON. */
  body?: unknown
}

/** Сообщения по умолчанию, когда сервер не прислал понятный текст. */
const FALLBACK_MESSAGES: Record<number, string> = {
  400: 'The request was malformed. Please check what you entered.',
  401: 'Your session has expired. Please log in again.',
  403: "You don't have permission to do that.",
  404: 'We could not find what you were looking for.',
  405: 'That action is not supported.',
  409: 'This conflicts with the current state. Refresh the page and try again.',
  422: 'Please check the highlighted fields.',
  429: 'Too many requests. Wait a moment and try again.',
}

/** Ошибка API. `status === 0` означает, что сервер недоступен. */
export class ApiError extends Error {
  readonly status: number
  /** Ошибки валидации по полям (ответ 422). */
  readonly fieldErrors: Record<string, string[]>

  constructor(status: number, message: string, fieldErrors: Record<string, string[]> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }

  /** Первое сообщение об ошибке для конкретного поля. */
  fieldError(field: string): string | undefined {
    return this.fieldErrors[field]?.[0]
  }

  static fromResponse(status: number, body: unknown): ApiError {
    const payload = isRecord(body) ? (body as ApiErrorBody) : {}
    const fieldErrors: Record<string, string[]> = {}
    if (isRecord(payload.errors)) {
      for (const [field, messages] of Object.entries(payload.errors)) {
        if (Array.isArray(messages)) {
          fieldErrors[field] = messages.filter((message): message is string => typeof message === 'string')
        }
      }
    }

    const serverMessage = typeof payload.message === 'string' ? payload.message.trim() : ''
    const message =
      status >= 500
        ? 'Something went wrong on our side. Please try again later.'
        : serverMessage || FALLBACK_MESSAGES[status] || 'Request failed. Please try again.'

    return new ApiError(status, message, fieldErrors)
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError'
}

/** Базовый URL API: из `VITE_API_BASE_URL` либо `/api/v1` (прокси Vite в разработке). */
export function getBaseUrl(): string {
  return import.meta.env.VITE_API_BASE_URL?.trim() || DEFAULT_BASE_URL
}

/** Собирает URL: относительная база даёт путь, абсолютная — полный URL. */
export function buildUrl(baseUrl: string, path: string, params?: Record<string, QueryValue>): string {
  const base = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`
  const relativePath = path.startsWith('/') ? path.slice(1) : path
  const url = new URL(`${base}${relativePath}`, 'http://servio.invalid')

  for (const [key, value] of Object.entries(params ?? {})) {
    if (value === undefined || value === null || value === '') continue
    url.searchParams.set(key, String(value))
  }

  return /^https?:\/\//.test(base) ? url.href : `${url.pathname}${url.search}`
}

function buildHeaders(headers: HeadersInit | undefined, hasBody: boolean): Headers {
  const result = new Headers(headers)
  result.set('Accept', 'application/json')
  if (hasBody && !result.has('Content-Type')) result.set('Content-Type', 'application/json')

  const token = readToken()
  if (token) result.set('Authorization', `Bearer ${token}`)

  return result
}

async function parseResponse<T>(response: Response): Promise<T> {
  if (response.status === 204) return undefined as T

  const text = await response.text()
  let body: unknown = null
  if (text) {
    try {
      body = JSON.parse(text)
    } catch {
      body = null
    }
  }

  if (!response.ok) throw ApiError.fromResponse(response.status, body)
  return body as T
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { params, body, headers, ...rest } = options
  const init: RequestInit = { ...rest, headers: buildHeaders(headers, body !== undefined) }
  if (body !== undefined) init.body = JSON.stringify(body)

  let response: Response
  try {
    response = await fetch(buildUrl(getBaseUrl(), path, params), init)
  } catch (error) {
    if (isAbortError(error)) throw error
    throw new ApiError(0, 'Cannot reach the server. Check your connection and try again.')
  }

  return parseResponse<T>(response)
}

/** Человекочитаемое сообщение для любой ошибки. */
export function errorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : 'Something went wrong. Please try again.'
}

/** Ошибки валидации с сервера в виде «поле → первое сообщение», либо `null`. */
export function toFieldErrors(error: unknown): Record<string, string> | null {
  if (!(error instanceof ApiError)) return null
  const entries = Object.entries(error.fieldErrors).filter(([, messages]) => messages.length > 0)
  if (entries.length === 0) return null
  return Object.fromEntries(entries.map(([field, messages]) => [field, messages[0]]))
}

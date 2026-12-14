import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Склеивает классы Tailwind, убирая конфликты поздних утилит с ранними. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}

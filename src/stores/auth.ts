// Единственное состояние авторизации — Bearer-токен. Профиль пользователя
// живёт в кэше запросов (ключ `me`), чтобы его нельзя было рассинхронизировать.

import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { readToken, writeToken } from '@/lib/auth/token-storage'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(readToken())
  const isAuthenticated = computed(() => token.value !== null)

  function setToken(value: string | null): void {
    token.value = value
    writeToken(value)
  }

  return { token, isAuthenticated, setToken }
})

// Диалог подтверждения без прокидывания пропсов: `await confirmDialog({...})`.
// Состояние читает единственный хост-компонент ConfirmHost.vue.

import { reactive, readonly } from 'vue'

export interface ConfirmOptions {
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  /** `danger` — подтверждающая кнопка красная (необратимые действия). */
  tone?: 'default' | 'danger'
}

interface ConfirmState {
  options: ConfirmOptions | null
  resolve: ((confirmed: boolean) => void) | null
}

const state = reactive<ConfirmState>({ options: null, resolve: null })

/** Открывает диалог и резолвится `true`, если пользователь подтвердил. */
export function confirmDialog(options: ConfirmOptions): Promise<boolean> {
  // Если диалог уже открыт, предыдущий запрос закрываем отменой.
  state.resolve?.(false)

  return new Promise((resolve) => {
    state.options = options
    state.resolve = resolve
  })
}

export const confirmState = readonly(state)

export function resolveConfirm(confirmed: boolean): void {
  const resolve = state.resolve
  state.resolve = null
  state.options = null
  resolve?.(confirmed)
}

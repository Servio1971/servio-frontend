import { describe, expect, it } from 'vitest'
import { confirmDialog, confirmState, resolveConfirm } from './confirm'

describe('confirmDialog', () => {
  it('показывает параметры диалога и резолвится подтверждением', async () => {
    const result = confirmDialog({ title: 'Delete?', message: 'This cannot be undone.' })

    expect(confirmState.options?.title).toBe('Delete?')

    resolveConfirm(true)
    await expect(result).resolves.toBe(true)
    expect(confirmState.options).toBeNull()
  })

  it('резолвится отказом', async () => {
    const result = confirmDialog({ title: 'Cancel?', message: 'Offers will be closed.' })

    resolveConfirm(false)
    await expect(result).resolves.toBe(false)
  })

  it('закрывает предыдущий диалог отказом, когда открывается новый', async () => {
    const first = confirmDialog({ title: 'First', message: '' })
    const second = confirmDialog({ title: 'Second', message: '' })

    await expect(first).resolves.toBe(false)
    expect(confirmState.options?.title).toBe('Second')

    resolveConfirm(true)
    await expect(second).resolves.toBe(true)
  })
})

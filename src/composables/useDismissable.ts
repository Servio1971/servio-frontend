import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'

/** Раскрывающийся блок: закрывается по клику или касанию вне `root` и по Escape. */
export function useDismissable(root: Ref<HTMLElement | null>) {
  const open = ref(false)

  function onPointerDown(event: PointerEvent): void {
    const target = event.target
    if (open.value && root.value && target instanceof Node && !root.value.contains(target)) {
      open.value = false
    }
  }

  function onKeydown(event: KeyboardEvent): void {
    if (!open.value || event.key !== 'Escape') return

    open.value = false
    // Возвращаем фокус на кнопку-переключатель — она первая внутри root.
    root.value?.querySelector<HTMLElement>('button')?.focus()
  }

  onMounted(() => {
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeydown)
  })

  onBeforeUnmount(() => {
    document.removeEventListener('pointerdown', onPointerDown)
    document.removeEventListener('keydown', onKeydown)
  })

  return { open }
}

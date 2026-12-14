import { onBeforeUnmount, ref, watch, type Ref } from 'vue'

/**
 * Черновик значения, которое применяется не сразу, а после паузы во вводе.
 * Например, город: фильтр по полному названию не стоит дёргать на каждую букву.
 * При изменении источника (переход по ссылке «назад») черновик подтягивается сам.
 */
export function useDebouncedValue<T>(source: Ref<T>, apply: (value: T) => void, delayMs = 350): Ref<T> {
  const draft = ref(source.value) as Ref<T>
  let timer: ReturnType<typeof setTimeout> | undefined

  watch(source, (value) => {
    draft.value = value
  })

  watch(draft, (value) => {
    clearTimeout(timer)
    timer = setTimeout(() => apply(value), delayMs)
  })

  onBeforeUnmount(() => clearTimeout(timer))

  return draft
}

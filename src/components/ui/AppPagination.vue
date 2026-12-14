<script setup lang="ts">
import { computed } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'

const props = defineProps<{
  page: number
  pageCount: number
  total: number
  disabled?: boolean
}>()

const emit = defineEmits<{ change: [page: number] }>()

/** Номера страниц с многоточиями: 1 … 4 5 6 … 19 */
const items = computed<(number | 'gap')[]>(() => {
  const { page, pageCount } = props
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, index) => index + 1)

  const wanted = new Set<number>([1, 2, pageCount - 1, pageCount, page - 1, page, page + 1])
  const sorted = [...wanted].filter((value) => value >= 1 && value <= pageCount).sort((a, b) => a - b)

  const result: (number | 'gap')[] = []
  let previous = 0
  for (const value of sorted) {
    if (previous && value - previous > 1) result.push('gap')
    result.push(value)
    previous = value
  }
  return result
})
</script>

<template>
  <nav v-if="pageCount > 1" class="flex flex-wrap items-center justify-between gap-3" aria-label="Pagination">
    <p class="text-sm text-ink-muted">{{ total }} results</p>

    <ul class="flex flex-wrap items-center gap-1">
      <li>
        <button
          type="button"
          class="page-btn"
          :disabled="disabled || page <= 1"
          aria-label="Previous page"
          @click="emit('change', page - 1)"
        >
          <ChevronLeft class="size-4" aria-hidden="true" />
        </button>
      </li>

      <li v-for="(item, index) in items" :key="item === 'gap' ? `gap-${index}` : item">
        <span v-if="item === 'gap'" class="px-1 text-ink-muted" aria-hidden="true">…</span>
        <button
          v-else
          type="button"
          class="page-btn"
          :class="item === page && 'page-btn-current'"
          :aria-current="item === page ? 'page' : undefined"
          @click="emit('change', item)"
        >
          {{ item }}
        </button>
      </li>

      <li>
        <button
          type="button"
          class="page-btn"
          :disabled="disabled || page >= pageCount"
          aria-label="Next page"
          @click="emit('change', page + 1)"
        >
          <ChevronRight class="size-4" aria-hidden="true" />
        </button>
      </li>
    </ul>
  </nav>
</template>

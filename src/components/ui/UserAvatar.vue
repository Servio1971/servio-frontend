<script setup lang="ts">
import { computed } from 'vue'
import { initials } from '@/lib/format'
import { cn } from '@/lib/utils'

const props = withDefaults(defineProps<{ name: string; size?: 'sm' | 'md' | 'lg' | 'xl' }>(), { size: 'md' })

// Жёлтый оставлен для доски и статуса «в работе» — в аватарах его нет.
const PALETTE = [
  'bg-brand-tint text-brand-active',
  'bg-ok-tint text-ok',
  'bg-sunken text-ink-soft',
  'bg-danger-tint text-danger',
] as const

const SIZES = {
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-14 text-lg',
  xl: 'size-20 text-2xl',
} as const

/** Цвет стабилен для одного имени. */
const tone = computed(() => {
  let hash = 0
  for (const char of props.name) hash = (hash * 31 + (char.codePointAt(0) ?? 0)) % PALETTE.length
  return PALETTE[hash] ?? PALETTE[0]
})
</script>

<template>
  <span
    :class="cn('inline-flex shrink-0 items-center justify-center rounded-full font-bold select-none', SIZES[size], tone)"
    aria-hidden="true"
  >
    {{ initials(name) }}
  </span>
</template>

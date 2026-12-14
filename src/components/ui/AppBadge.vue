<script setup lang="ts">
import type { BadgeTone } from '@/lib/status'
import { cn } from '@/lib/utils'

const props = withDefaults(defineProps<{ tone?: BadgeTone; dot?: boolean }>(), { tone: 'neutral', dot: false })

const TONES: Record<BadgeTone, string> = {
  neutral: 'bg-sunken text-ink-soft',
  brand: 'bg-brand-tint text-brand-active',
  hivis: 'bg-hivis text-ink',
  warn: 'bg-hivis-tint text-hivis-ink',
  ok: 'bg-ok-tint text-ok',
  danger: 'bg-danger-tint text-danger',
}

const DOTS: Record<BadgeTone, string> = {
  neutral: 'bg-ink-muted',
  brand: 'bg-brand',
  hivis: 'bg-ink',
  warn: 'bg-hivis-deep',
  ok: 'bg-ok',
  danger: 'bg-danger',
}
</script>

<template>
  <span
    :class="
      cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-sm font-semibold whitespace-nowrap',
        TONES[tone],
      )
    "
  >
    <span v-if="dot" :class="cn('size-1.5 rounded-full', DOTS[tone])" aria-hidden="true" />
    <slot />
  </span>
</template>

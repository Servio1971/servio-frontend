<script setup lang="ts">
import { computed } from 'vue'
import { CircleAlert, CircleCheck, Info } from 'lucide-vue-next'
import { cn } from '@/lib/utils'

type Tone = 'info' | 'success' | 'error'

const props = withDefaults(defineProps<{ tone?: Tone; title?: string }>(), { tone: 'info', title: undefined })

const STYLES: Record<Tone, string> = {
  info: 'border-brand-tint bg-brand-soft text-ink',
  success: 'border-ok-line bg-ok-tint text-ink',
  error: 'border-danger-line bg-danger-tint text-ink',
}

const icon = computed(() => ({ info: Info, success: CircleCheck, error: CircleAlert })[props.tone])
const iconClass = computed(() => ({ info: 'text-brand', success: 'text-ok', error: 'text-danger' })[props.tone])
</script>

<template>
  <div
    :class="cn('flex items-start gap-3 rounded-lg border px-4 py-3 text-ink-soft', STYLES[tone])"
    :role="tone === 'error' ? 'alert' : undefined"
  >
    <component :is="icon" :class="cn('mt-0.5 size-5 shrink-0', iconClass)" aria-hidden="true" />
    <div class="min-w-0">
      <p v-if="title" class="font-bold text-ink">{{ title }}</p>
      <p class="text-ink-soft"><slot /></p>
    </div>
  </div>
</template>

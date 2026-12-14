<script setup lang="ts">
import { Inbox } from 'lucide-vue-next'

defineProps<{
  title: string
  description?: string
}>()
</script>

<template>
  <div
    class="flex flex-col items-center gap-2 rounded-xl border border-dashed border-line-strong bg-surface px-6 py-12 text-center"
  >
    <Inbox class="size-8 text-ink-muted" aria-hidden="true" />
    <h2 class="text-lg font-bold">{{ title }}</h2>
    <p v-if="description" class="max-w-md text-ink-soft">{{ description }}</p>
    <div v-if="$slots.default" class="mt-3">
      <slot />
    </div>
  </div>
</template>

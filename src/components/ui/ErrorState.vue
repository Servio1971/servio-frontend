<script setup lang="ts">
import { CircleAlert, RefreshCw } from 'lucide-vue-next'
import AppButton from '@/components/ui/AppButton.vue'
import { errorMessage } from '@/lib/api/client'

withDefaults(defineProps<{ error: unknown; title?: string }>(), { title: 'Could not load this' })

defineEmits<{ retry: [] }>()
</script>

<template>
  <div
    role="alert"
    class="flex flex-col items-start gap-3 rounded-xl border border-danger-line bg-danger-tint p-5"
  >
    <p class="flex items-center gap-2 font-bold text-danger">
      <CircleAlert class="size-5" aria-hidden="true" />
      <span>{{ title }}</span>
    </p>
    <p class="text-ink-soft">{{ errorMessage(error) }}</p>
    <AppButton variant="secondary" size="sm" @click="$emit('retry')">
      <RefreshCw class="size-4" aria-hidden="true" />
      Try again
    </AppButton>
  </div>
</template>

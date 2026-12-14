<script setup lang="ts">
import { Search } from 'lucide-vue-next'
import AppButton from '@/components/ui/AppButton.vue'

withDefaults(defineProps<{ title?: string; description?: string }>(), {
  title: 'We couldn’t find that page',
  description: 'The link may be out of date, or the content may have been removed.',
})
</script>

<template>
  <div class="flex flex-col items-center gap-3 py-16 text-center">
    <span class="flex size-14 items-center justify-center rounded-full bg-sunken text-ink-muted">
      <Search class="size-7" aria-hidden="true" />
    </span>
    <h1 class="text-2xl font-bold">{{ title }}</h1>
    <p class="max-w-md text-ink-soft">{{ description }}</p>
    <div class="mt-3 flex flex-wrap justify-center gap-3">
      <AppButton :to="{ name: 'home' }">Back to home</AppButton>
      <AppButton variant="secondary" :to="{ name: 'orders' }">Browse requests</AppButton>
    </div>
  </div>
</template>

<script setup lang="ts">
// Заглушка на время загрузки списка: повторяет форму будущих карточек.
withDefaults(defineProps<{ rows?: number; variant?: 'list' | 'grid' }>(), { rows: 4, variant: 'list' })
</script>

<template>
  <div
    role="status"
    aria-busy="true"
    :class="variant === 'grid' ? 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3' : 'flex flex-col gap-4'"
  >
    <span class="sr-only">Loading…</span>
    <div v-for="row in rows" :key="row" class="card p-5">
      <div class="h-5 w-2/3 rounded bg-sunken motion-safe:animate-pulse" />
      <div class="mt-3 h-4 w-full rounded bg-sunken motion-safe:animate-pulse" />
      <div class="mt-2 h-4 w-1/2 rounded bg-sunken motion-safe:animate-pulse" />
    </div>
  </div>
</template>

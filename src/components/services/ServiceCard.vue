<script setup lang="ts">
import { MapPin } from 'lucide-vue-next'
import AppBadge from '@/components/ui/AppBadge.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import type { Service } from '@/lib/api/types'
import { formatServicePrice } from '@/lib/format'

defineProps<{ service: Service }>()
</script>

<template>
  <article class="card flex flex-col gap-3 p-5">
    <div class="flex flex-col items-start gap-2">
      <AppBadge v-if="service.category">{{ service.category.name }}</AppBadge>
      <h3 class="text-lg leading-snug font-bold">
        <RouterLink class="hover:underline" :to="{ name: 'service-detail', params: { id: service.id } }">
          {{ service.title }}
        </RouterLink>
      </h3>
    </div>

    <p class="line-clamp-3 text-ink-soft">{{ service.description }}</p>

    <p class="text-xl font-bold tabular-nums">{{ formatServicePrice(service) }}</p>

    <div
      v-if="service.provider"
      class="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3 text-sm"
    >
      <RouterLink
        class="flex items-center gap-2 rounded-md font-semibold text-ink hover:underline"
        :to="{ name: 'user-detail', params: { id: service.provider.id } }"
      >
        <UserAvatar :name="service.provider.name" size="sm" />
        {{ service.provider.name }}
      </RouterLink>
      <span class="inline-flex items-center gap-1 text-ink-muted">
        <MapPin class="size-4" aria-hidden="true" />
        {{ service.city }}
      </span>
    </div>
  </article>
</template>

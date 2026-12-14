<script setup lang="ts">
import { computed } from 'vue'
import { Clock, MapPin, MessageSquare } from 'lucide-vue-next'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import type { Order } from '@/lib/api/types'
import { formatBudget, formatRelativeTime, pluralize } from '@/lib/format'
import { cn } from '@/lib/utils'

const props = withDefaults(defineProps<{ order: Order; showStatus?: boolean }>(), { showStatus: false })

const offersLabel = computed(() => {
  const count = props.order.responses_count
  return count === undefined ? '' : pluralize(count, 'offer')
})
</script>

<template>
  <article class="card flex flex-col gap-3 p-5">
    <div class="flex flex-wrap items-start justify-between gap-x-6 gap-y-1">
      <h3 class="text-lg leading-snug font-bold">
        <RouterLink class="hover:underline" :to="{ name: 'order-detail', params: { id: order.id } }">
          {{ order.title }}
        </RouterLink>
      </h3>
      <p :class="cn('ml-auto shrink-0 text-xl font-bold tabular-nums', order.budget === null && 'text-base font-semibold text-ink-muted')">
        {{ formatBudget(order.budget) }}
      </p>
    </div>

    <p class="line-clamp-2 text-ink-soft">{{ order.description }}</p>

    <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink-muted">
      <StatusBadge v-if="showStatus" :status="order.status" />
      <RouterLink
        v-if="order.category"
        class="link"
        :to="{ name: 'orders', query: { category: order.category.slug } }"
      >
        {{ order.category.name }}
      </RouterLink>
      <span class="inline-flex items-center gap-1">
        <MapPin class="size-4" aria-hidden="true" />
        {{ order.city }}
      </span>
      <span v-if="offersLabel" class="inline-flex items-center gap-1">
        <MessageSquare class="size-4" aria-hidden="true" />
        {{ offersLabel }}
      </span>
      <span class="inline-flex items-center gap-1">
        <Clock class="size-4" aria-hidden="true" />
        <time :datetime="order.created_at">{{ formatRelativeTime(order.created_at) }}</time>
      </span>
    </div>

    <p v-if="order.customer" class="text-sm text-ink-muted">
      Requested by
      <RouterLink class="link" :to="{ name: 'user-detail', params: { id: order.customer.id } }">
        {{ order.customer.name }}
      </RouterLink>
    </p>
  </article>
</template>

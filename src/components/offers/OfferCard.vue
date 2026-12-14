<script setup lang="ts">
import { computed } from 'vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import type { OrderResponse } from '@/lib/api/types'
import { formatMoney, formatRelativeTime } from '@/lib/format'
import { cn } from '@/lib/utils'

const props = defineProps<{ offer: OrderResponse }>()

const priceLabel = computed(() => (props.offer.price === null ? 'No price given' : formatMoney(props.offer.price)))
</script>

<template>
  <article class="card p-5">
    <div class="flex flex-wrap items-start gap-3">
      <div v-if="offer.provider" class="flex items-center gap-3">
        <UserAvatar :name="offer.provider.name" />
        <div>
          <RouterLink
            class="font-bold hover:underline"
            :to="{ name: 'user-detail', params: { id: offer.provider.id } }"
          >
            {{ offer.provider.name }}
          </RouterLink>
          <p class="text-sm text-ink-muted">{{ offer.provider.city ?? 'Location not set' }}</p>
        </div>
      </div>

      <!-- ml-auto держит цену и статус справа и тогда, когда блок переносится на новую строку. -->
      <div class="ml-auto flex shrink-0 flex-col items-end gap-2">
        <p :class="cn('text-xl font-bold tabular-nums', offer.price === null && 'text-base font-semibold text-ink-muted')">
          {{ priceLabel }}
        </p>
        <StatusBadge kind="response" :status="offer.status" />
      </div>
    </div>

    <p class="mt-4 text-ink-soft whitespace-pre-line">{{ offer.message }}</p>

    <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
      <p class="text-sm text-ink-muted">Sent {{ formatRelativeTime(offer.created_at) }}</p>
      <div v-if="$slots.default" class="flex flex-wrap justify-end gap-3">
        <slot />
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import { MapPin } from 'lucide-vue-next'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import type { Order } from '@/lib/api/types'
import { formatDate, formatBudget, formatRelativeTime } from '@/lib/format'
import { cn } from '@/lib/utils'

defineProps<{ order: Order }>()
</script>

<template>
  <!-- На планшете карточки панели встают в две колонки, на десктопе панель следует за прокруткой. -->
  <aside
    class="flex flex-col gap-4 sm:grid sm:grid-cols-2 lg:sticky lg:top-6 lg:flex lg:flex-col"
    aria-label="Request details"
  >
    <section v-if="order.executor" class="card border-hivis-deep p-5">
      <h2 class="text-sm font-semibold text-ink-muted">Working on this request</h2>
      <RouterLink
        class="mt-3 -mx-2 flex items-center gap-3 rounded-md px-2 py-2 hover:bg-sunken"
        :to="{ name: 'user-detail', params: { id: order.executor.id } }"
      >
        <UserAvatar :name="order.executor.name" />
        <span class="flex flex-col">
          <span class="font-bold text-ink">{{ order.executor.name }}</span>
          <span class="inline-flex items-center gap-1 text-sm text-ink-muted">
            <MapPin class="size-4" aria-hidden="true" />
            {{ order.executor.city ?? 'Location not set' }}
          </span>
        </span>
      </RouterLink>
    </section>

    <section v-if="order.customer" class="card p-5">
      <h2 class="text-sm font-semibold text-ink-muted">Requested by</h2>
      <RouterLink
        class="mt-3 -mx-2 flex items-center gap-3 rounded-md px-2 py-2 hover:bg-sunken"
        :to="{ name: 'user-detail', params: { id: order.customer.id } }"
      >
        <UserAvatar :name="order.customer.name" />
        <span class="flex flex-col">
          <span class="font-bold text-ink">{{ order.customer.name }}</span>
          <span class="inline-flex items-center gap-1 text-sm text-ink-muted">
            <MapPin class="size-4" aria-hidden="true" />
            {{ order.customer.city ?? 'Location not set' }}
          </span>
        </span>
      </RouterLink>
    </section>

    <section class="card p-5">
      <h2 class="text-sm font-semibold text-ink-muted">Budget</h2>
      <p :class="cn('mt-1 text-3xl font-bold tabular-nums', order.budget === null && 'text-lg font-semibold text-ink-muted')">
        {{ formatBudget(order.budget) }}
      </p>

      <dl class="mt-4 flex flex-col gap-2 border-t border-line pt-4 text-sm">
        <div class="flex items-start justify-between gap-4">
          <dt class="text-ink-muted">Category</dt>
          <dd v-if="order.category" class="text-right font-semibold">
            <RouterLink class="link" :to="{ name: 'orders', query: { category: order.category.slug } }">
              {{ order.category.name }}
            </RouterLink>
          </dd>
        </div>
        <div class="flex items-start justify-between gap-4">
          <dt class="text-ink-muted">City</dt>
          <dd class="font-semibold">{{ order.city }}</dd>
        </div>
        <div class="flex items-start justify-between gap-4">
          <dt class="text-ink-muted">Posted</dt>
          <dd class="font-semibold">
            <time :datetime="order.created_at" :title="formatDate(order.created_at)">
              {{ formatRelativeTime(order.created_at) }}
            </time>
          </dd>
        </div>
      </dl>
    </section>
  </aside>
</template>

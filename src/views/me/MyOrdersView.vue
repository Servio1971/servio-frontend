<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { Plus } from 'lucide-vue-next'
import AppButton from '@/components/ui/AppButton.vue'
import AppPagination from '@/components/ui/AppPagination.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import SkeletonList from '@/components/ui/SkeletonList.vue'
import OrderCard from '@/components/orders/OrderCard.vue'
import { useMyOrders, type MyOrderFilters } from '@/composables/orders'
import { queryInt, useRouteQuery } from '@/composables/useRouteQuery'
import { ORDER_STATUSES, ORDER_STATUS_META, isOrderStatus } from '@/lib/status'
import { cn } from '@/lib/utils'

const route = useRoute()
const { patch } = useRouteQuery()

const filters = computed<MyOrderFilters>(() => ({
  status: isOrderStatus(route.query.status) ? route.query.status : '',
  page: queryInt(route.query.page, 1),
}))

const { data, isPending, error, refetch, isPlaceholderData } = useMyOrders(filters)

const tabs = [
  { label: 'All', status: '' },
  ...ORDER_STATUSES.map((status) => ({ label: ORDER_STATUS_META[status].label, status })),
]

const EMPTY_COPY: Record<string, string> = {
  '': 'You have not posted any requests yet.',
  open: 'You have no open requests right now.',
  in_progress: 'No jobs are in progress.',
  completed: 'Nothing is finished yet.',
  cancelled: 'No cancelled requests.',
}

function goToPage(page: number): void {
  void patch({ page })
}
</script>

<template>
  <div class="container-page py-10">
    <header class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="display text-4xl">My requests</h1>
        <p class="mt-2 max-w-xl text-lg text-ink-soft">
          Requests you posted: review offers, mark jobs as done and leave reviews.
        </p>
      </div>
      <AppButton :to="{ name: 'order-create' }">
        <Plus class="size-4" aria-hidden="true" />
        Post a request
      </AppButton>
    </header>

    <nav class="mt-8 flex gap-6 overflow-x-auto border-b border-line" aria-label="Filter by status">
      <RouterLink
        v-for="tab in tabs"
        :key="tab.status"
        :to="{ name: 'my-orders', query: tab.status ? { status: tab.status } : {} }"
        :class="
          cn(
            '-mb-px border-b-2 px-1 pb-3 text-sm font-semibold whitespace-nowrap',
            filters.status === tab.status ? 'border-brand text-brand' : 'border-transparent text-ink-muted hover:text-ink',
          )
        "
        :aria-current="filters.status === tab.status ? 'true' : undefined"
      >
        {{ tab.label }}
      </RouterLink>
    </nav>

    <section class="mt-8 flex flex-col gap-6" :aria-busy="isPlaceholderData || undefined">
      <SkeletonList v-if="isPending" :rows="3" />

      <ErrorState v-else-if="error" :error="error" title="Could not load your requests" @retry="refetch()" />

      <template v-else-if="data">
        <EmptyState
          v-if="data.data.length === 0"
          title="Nothing here"
          :description="EMPTY_COPY[filters.status] ?? EMPTY_COPY['']"
        >
          <AppButton :to="{ name: 'order-create' }">Post a request</AppButton>
        </EmptyState>

        <template v-else>
          <div class="flex flex-col gap-4 transition-opacity" :class="isPlaceholderData && 'opacity-60'">
            <OrderCard v-for="order in data.data" :key="order.id" :order="order" show-status />
          </div>

          <AppPagination
            :page="filters.page"
            :page-count="data.meta.last_page"
            :total="data.meta.total"
            :disabled="isPlaceholderData"
            @change="goToPage"
          />
        </template>
      </template>
    </section>
  </div>
</template>

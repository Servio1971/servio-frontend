<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { Plus } from 'lucide-vue-next'
import AppButton from '@/components/ui/AppButton.vue'
import AppPagination from '@/components/ui/AppPagination.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import FormField from '@/components/ui/FormField.vue'
import SkeletonList from '@/components/ui/SkeletonList.vue'
import OrderCard from '@/components/orders/OrderCard.vue'
import { useCategories } from '@/composables/categories'
import { useOrders, type OrderListFilters } from '@/composables/orders'
import { useDebouncedValue } from '@/composables/useDebouncedValue'
import { queryInt, queryString, useRouteQuery, type QueryPatch } from '@/composables/useRouteQuery'
import type { OrderStatus } from '@/lib/api/types'
import { ORDER_STATUSES, ORDER_STATUS_META, isOrderStatus } from '@/lib/status'

const route = useRoute()
const { patch } = useRouteQuery()
const { data: categories } = useCategories()

const DESCRIPTIONS: Record<OrderStatus, string> = {
  open: 'People nearby need a hand. Log in to send an offer.',
  in_progress: 'Requests where someone has already been hired.',
  completed: 'Finished jobs. A good place to see what people ask for.',
  cancelled: 'Requests their owners called off.',
}

const filters = computed<OrderListFilters>(() => ({
  category: queryString(route.query.category),
  city: queryString(route.query.city),
  status: isOrderStatus(route.query.status) ? route.query.status : 'open',
  page: queryInt(route.query.page, 1),
}))

const { data, isPending, error, refetch, isPlaceholderData } = useOrders(filters)

const hasFilters = computed(() => filters.value.category !== '' || filters.value.city !== '')

function updateFilters(values: QueryPatch): void {
  void patch({ ...values, page: null })
}

// Город ищется по полному названию, поэтому фильтруем с задержкой, пока пользователь печатает.
const cityInput = useDebouncedValue(
  computed(() => filters.value.city),
  (city) => updateFilters({ city }),
)

function goToPage(page: number): void {
  void patch({ page })
}
</script>

<template>
  <div class="container-page py-10">
    <header class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="display text-4xl">Requests</h1>
        <p class="mt-2 max-w-xl text-lg text-ink-soft">{{ DESCRIPTIONS[filters.status] }}</p>
      </div>
      <AppButton :to="{ name: 'order-create' }">
        <Plus class="size-4" aria-hidden="true" />
        Post a request
      </AppButton>
    </header>

    <form
      class="card mt-8 grid gap-4 p-4 sm:grid-cols-[1fr_1fr_minmax(9rem,0.5fr)_auto] sm:items-end"
      aria-label="Filters"
      @submit.prevent="updateFilters({ city: cityInput })"
    >
      <FormField
        :model-value="filters.category"
        type="select"
        label="Category"
        @update:model-value="(value) => updateFilters({ category: value })"
      >
        <option value="">All categories</option>
        <option v-for="category in categories" :key="category.id" :value="category.slug">
          {{ category.name }}
        </option>
      </FormField>

      <FormField
        :model-value="cityInput"
        label="City"
        placeholder="Full city name"
        autocomplete="off"
        @update:model-value="(value) => (cityInput = value)"
      />

      <FormField
        :model-value="filters.status"
        type="select"
        label="Status"
        @update:model-value="(value) => updateFilters({ status: value })"
      >
        <option v-for="status in ORDER_STATUSES" :key="status" :value="status">
          {{ ORDER_STATUS_META[status].label }}
        </option>
      </FormField>

      <AppButton v-if="hasFilters" variant="ghost" @click="updateFilters({ category: '', city: '' })">
        Clear
      </AppButton>
    </form>

    <section class="mt-8 flex flex-col gap-6" :aria-busy="isPlaceholderData || undefined">
      <SkeletonList v-if="isPending" :rows="5" />

      <ErrorState v-else-if="error" :error="error" title="Could not load requests" @retry="refetch()" />

      <template v-else-if="data">
        <EmptyState
          v-if="data.data.length === 0"
          title="No requests found"
          :description="
            hasFilters
              ? 'Nothing matches these filters. Try another city or category.'
              : 'Nobody has posted a request like this yet.'
          "
        >
          <AppButton v-if="hasFilters" variant="secondary" @click="updateFilters({ category: '', city: '' })">
            Clear filters
          </AppButton>
          <AppButton v-else :to="{ name: 'order-create' }">Post a request</AppButton>
        </EmptyState>

        <template v-else>
          <div class="flex flex-col gap-4 transition-opacity" :class="isPlaceholderData && 'opacity-60'">
            <OrderCard v-for="order in data.data" :key="order.id" :order="order" />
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

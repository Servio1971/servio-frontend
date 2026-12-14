<script setup lang="ts">
import { computed, ref } from 'vue'
import { MapPin, MessageSquare } from 'lucide-vue-next'
import AppButton from '@/components/ui/AppButton.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import ServiceCard from '@/components/services/ServiceCard.vue'
import SkeletonList from '@/components/ui/SkeletonList.vue'
import { useCategories } from '@/composables/categories'
import { useOrders, type OrderListFilters } from '@/composables/orders'
import { useServices, type ServiceListFilters } from '@/composables/services'
import { formatBudget, pluralize } from '@/lib/format'

const { data: categories } = useCategories()

// На главной достаточно последних открытых запросов и последних услуг.
const boardFilters = ref<OrderListFilters>({ category: '', city: '', status: 'open', page: 1 })
const {
  data: boardPage,
  isPending: boardLoading,
  error: boardError,
  refetch: refetchBoard,
} = useOrders(boardFilters)

const servicesFilters = ref<ServiceListFilters>({ category: '', city: '', page: 1 })
const {
  data: servicesPage,
  isPending: servicesLoading,
  error: servicesError,
  refetch: refetchServices,
} = useServices(servicesFilters)

const boardOrders = computed(() => (boardPage.value?.data ?? []).slice(0, 5))
const latestServices = computed(() => (servicesPage.value?.data ?? []).slice(0, 6))
const openTotal = computed(() => boardPage.value?.meta.total)

function offersLabel(count: number | undefined): string {
  return count === undefined ? '' : pluralize(count, 'offer')
}
</script>

<template>
  <div>
    <!-- Главный экран: слева суть сервиса, справа живая доска открытых запросов. -->
    <section class="border-b border-line bg-surface">
      <div
        class="container-page grid gap-12 py-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:py-20"
      >
        <div class="flex max-w-xl flex-col gap-7">
          <h1 class="display text-5xl sm:text-6xl">Ask for a hand, or lend one.</h1>
          <p class="text-lg text-ink-soft">
            Post what you need and compare offers from people nearby. Good at something? Answer
            requests and list your own services. On Servio anyone can do both.
          </p>

          <div class="flex flex-wrap gap-3">
            <AppButton size="lg" :to="{ name: 'order-create' }">Post a request</AppButton>
            <AppButton size="lg" variant="secondary" :to="{ name: 'services' }">Browse services</AppButton>
          </div>

          <nav aria-label="Categories" class="flex flex-col gap-3">
            <h2 class="text-sm font-semibold text-ink">Browse by category</h2>
            <ul class="flex flex-wrap gap-2">
              <li v-for="category in categories" :key="category.id">
                <RouterLink class="chip" :to="{ name: 'orders', query: { category: category.slug } }">
                  {{ category.name }}
                </RouterLink>
              </li>
            </ul>
          </nav>
        </div>

        <section class="card overflow-hidden" aria-labelledby="open-requests-title">
          <h2 id="open-requests-title" class="flex items-center justify-between bg-hivis px-5 py-3 text-ink">
            <span class="text-lg font-bold">Open requests</span>
            <span
              v-if="openTotal !== undefined"
              class="rounded-full bg-ink px-2.5 py-0.5 text-sm font-semibold tabular-nums text-surface"
            >
              {{ openTotal }}
            </span>
          </h2>

          <div v-if="boardLoading" class="divide-y divide-line">
            <div v-for="row in 4" :key="row" class="px-5 py-4">
              <div class="h-5 w-3/5 rounded bg-sunken motion-safe:animate-pulse" />
              <div class="mt-2 h-4 w-2/5 rounded bg-sunken motion-safe:animate-pulse" />
            </div>
          </div>

          <div v-else-if="boardError" class="p-5">
            <ErrorState :error="boardError" title="Could not load open requests" @retry="refetchBoard()" />
          </div>

          <p v-else-if="boardOrders.length === 0" class="px-5 py-10 text-center text-ink-soft">
            No open requests right now. Be the first to post one.
          </p>

          <ul v-else class="stagger divide-y divide-line">
            <li
              v-for="(order, index) in boardOrders"
              :key="order.id"
              class="animate-rise"
              :style="{ '--i': index }"
            >
              <RouterLink
                class="flex items-center justify-between gap-4 px-5 py-4 hover:bg-sunken"
                :to="{ name: 'order-detail', params: { id: order.id } }"
              >
                <span class="flex min-w-0 flex-col gap-1">
                  <span class="truncate font-semibold text-ink">{{ order.title }}</span>
                  <span class="flex flex-wrap items-center gap-x-3 text-sm text-ink-muted">
                    <span class="inline-flex items-center gap-1">
                      <MapPin class="size-4" aria-hidden="true" />
                      {{ order.city }}
                    </span>
                    <span v-if="offersLabel(order.responses_count)" class="inline-flex items-center gap-1">
                      <MessageSquare class="size-4" aria-hidden="true" />
                      {{ offersLabel(order.responses_count) }}
                    </span>
                  </span>
                </span>
                <span class="shrink-0 font-bold tabular-nums">{{ formatBudget(order.budget) }}</span>
              </RouterLink>
            </li>
          </ul>

          <RouterLink
            class="link block border-t border-line px-5 py-3 text-center text-sm font-semibold"
            :to="{ name: 'orders' }"
          >
            See all open requests
          </RouterLink>
        </section>
      </div>
    </section>

    <section class="container-page py-14" aria-labelledby="latest-services-title">
      <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
        <h2 id="latest-services-title" class="display text-3xl">Latest services</h2>
        <RouterLink class="link text-sm font-semibold" :to="{ name: 'services' }">See all services</RouterLink>
      </div>

      <SkeletonList v-if="servicesLoading" variant="grid" :rows="3" />
      <ErrorState
        v-else-if="servicesError"
        :error="servicesError"
        title="Could not load services"
        @retry="refetchServices()"
      />
      <div v-else-if="latestServices.length > 0" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <ServiceCard v-for="service in latestServices" :key="service.id" :service="service" />
      </div>
      <p v-else class="text-ink-soft">No services have been listed yet.</p>
    </section>

    <section class="bg-brand text-surface">
      <div
        class="container-page flex flex-col items-start gap-6 py-12 sm:flex-row sm:items-center sm:justify-between"
      >
        <div class="max-w-2xl">
          <h2 class="display text-3xl">Good at something? Get found.</h2>
          <p class="mt-3 text-lg text-surface/85">
            List a service so people nearby can find you, or answer open requests with an offer.
          </p>
        </div>
        <AppButton variant="inverse" size="lg" :to="{ name: 'service-create' }">List a service</AppButton>
      </div>
    </section>
  </div>
</template>

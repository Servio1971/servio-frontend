<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AppPagination from '@/components/ui/AppPagination.vue'
import AppButton from '@/components/ui/AppButton.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import SkeletonList from '@/components/ui/SkeletonList.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import { useMyOffers } from '@/composables/orders'
import { queryInt, useRouteQuery } from '@/composables/useRouteQuery'
import type { OrderResponse } from '@/lib/api/types'
import { formatMoney, formatRelativeTime } from '@/lib/format'

const route = useRoute()
const { patch } = useRouteQuery()

const page = computed(() => queryInt(route.query.page, 1))
const { data, isPending, error, refetch, isPlaceholderData } = useMyOffers(page)

function goToPage(next: number): void {
  void patch({ page: next })
}

/** Что означает статус отклика для того, кто его отправил. */
function offerNote(offer: OrderResponse): string {
  if (offer.status === 'pending') return 'Waiting for the customer to decide.'
  if (offer.status === 'rejected') return 'The customer chose someone else.'

  const orderStatus = offer.order?.status
  if (orderStatus === 'completed') return 'You got the job, and it is marked as done.'
  if (orderStatus === 'cancelled') return 'You got the job, but the request was later cancelled.'
  return 'You got the job. The request is in progress.'
}
</script>

<template>
  <div class="container-page py-10">
    <header>
      <h1 class="display text-4xl">My offers</h1>
      <p class="mt-2 max-w-xl text-lg text-ink-soft">Offers you sent on other people’s requests.</p>
    </header>

    <section class="mt-8 flex flex-col gap-6" :aria-busy="isPlaceholderData || undefined">
      <SkeletonList v-if="isPending" :rows="3" />

      <ErrorState v-else-if="error" :error="error" title="Could not load your offers" @retry="refetch()" />

      <template v-else-if="data">
        <EmptyState
          v-if="data.data.length === 0"
          title="You have not sent any offers"
          description="Browse open requests and answer the ones that suit you."
        >
          <AppButton :to="{ name: 'orders' }">Browse requests</AppButton>
        </EmptyState>

        <template v-else>
          <div class="flex flex-col gap-4 transition-opacity" :class="isPlaceholderData && 'opacity-60'">
            <article v-for="offer in data.data" :key="offer.id" class="card p-5">
              <div class="flex flex-wrap items-start justify-between gap-3">
                <div class="min-w-0">
                  <p class="text-sm text-ink-muted">Your offer on</p>
                  <h2 class="mt-0.5 text-lg leading-snug font-bold">
                    <RouterLink class="hover:underline" :to="{ name: 'order-detail', params: { id: offer.order_id } }">
                      {{ offer.order?.title ?? `Request #${offer.order_id}` }}
                    </RouterLink>
                  </h2>
                  <p v-if="offer.order" class="mt-1 text-sm text-ink-muted">
                    {{ offer.order.category?.name }} in {{ offer.order.city }}
                  </p>
                </div>

                <StatusBadge kind="response" :status="offer.status" />
              </div>

              <p class="mt-4 text-ink-soft whitespace-pre-line">{{ offer.message }}</p>

              <div
                class="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3 text-sm"
              >
                <span class="font-semibold tabular-nums">
                  {{ offer.price === null ? 'No price given' : formatMoney(offer.price) }}
                </span>
                <span class="text-ink-muted">Sent {{ formatRelativeTime(offer.created_at) }}</span>
              </div>

              <p class="mt-3 text-sm text-ink-soft">{{ offerNote(offer) }}</p>
            </article>
          </div>

          <AppPagination
            :page="page"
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

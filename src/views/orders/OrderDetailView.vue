<script setup lang="ts">
import { computed } from 'vue'
import { CircleCheck, MapPin, Pencil } from 'lucide-vue-next'
import AppAlert from '@/components/ui/AppAlert.vue'
import AppButton from '@/components/ui/AppButton.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import NotFoundState from '@/components/ui/NotFoundState.vue'
import SkeletonList from '@/components/ui/SkeletonList.vue'
import OrderOffersPanel from '@/components/offers/OrderOffersPanel.vue'
import OrderSidebar from '@/components/orders/OrderSidebar.vue'
import ReviewForm from '@/components/reviews/ReviewForm.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import { useCancelOrder, useCompleteOrder, useOrder } from '@/composables/orders'
import { useSession } from '@/composables/useSession'
import { ApiError, errorMessage } from '@/lib/api/client'
import { confirmDialog } from '@/lib/confirm'
import { formatRelativeTime, pluralize } from '@/lib/format'
import { useAuthStore } from '@/stores/auth'

const props = defineProps<{ id: string }>()

const auth = useAuthStore()
const { user: me } = useSession()

const orderId = computed(() => Number(props.id))
const hasValidId = Number.isInteger(orderId.value) && orderId.value > 0
const { data: order, isPending, error, refetch } = useOrder(orderId, () => hasValidId)

const isOwner = computed(() => me.value !== undefined && order.value?.customer?.id === me.value.id)
const viewerRole = computed(() => (isOwner.value ? 'customer' : auth.isAuthenticated ? 'provider' : 'guest'))

const { mutateAsync: cancelOrder, isPending: cancelling, error: cancelError, reset: resetCancel } =
  useCancelOrder(orderId)
const { mutateAsync: completeOrder, isPending: completing, error: completeError, reset: resetComplete } =
  useCompleteOrder(orderId)

const notFound = computed(() => error.value instanceof ApiError && error.value.status === 404)

async function onCancel(): Promise<void> {
  resetCancel()

  const confirmed = await confirmDialog({
    title: 'Cancel this request?',
    message: 'Offers already sent will be closed. A cancelled request cannot be reopened.',
    confirmLabel: 'Cancel request',
    cancelLabel: 'Keep it open',
    tone: 'danger',
  })
  if (!confirmed) return

  try {
    await cancelOrder()
  } catch {
    // Сообщение об ошибке показываем блоком ниже.
  }
}

async function onComplete(): Promise<void> {
  resetComplete()

  const confirmed = await confirmDialog({
    title: 'Mark this request as done?',
    message: 'You can then leave a review for the person who did the job.',
    confirmLabel: 'Mark as done',
    cancelLabel: 'Not yet',
  })
  if (!confirmed) return

  try {
    await completeOrder()
  } catch {
    // Сообщение об ошибке показываем блоком ниже.
  }
}
</script>

<template>
  <div class="container-page py-10">
    <template v-if="!hasValidId">
      <NotFoundState title="Request not found" />
    </template>

    <SkeletonList v-else-if="isPending" :rows="3" />

    <NotFoundState
      v-else-if="notFound"
      title="Request not found"
      description="It may have been removed by its owner."
    />

    <ErrorState
      v-else-if="error || !order"
      :error="error"
      title="Could not load this request"
      @retry="refetch()"
    />

    <div v-else class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
      <div class="flex min-w-0 flex-col gap-6">
        <article class="card p-6 sm:p-8">
          <header class="flex flex-wrap items-center gap-3">
            <StatusBadge :status="order.status" />
            <span v-if="order.responses_count !== undefined" class="text-sm text-ink-muted">
              {{ pluralize(order.responses_count, 'offer') }}
            </span>
          </header>

          <h1 class="display mt-3 text-3xl">{{ order.title }}</h1>
          <p class="mt-4 text-ink-soft whitespace-pre-line">{{ order.description }}</p>

          <footer class="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-4 text-sm text-ink-muted">
            <span class="inline-flex items-center gap-1">
              <MapPin class="size-4" aria-hidden="true" />
              {{ order.city }}
            </span>
            <time :datetime="order.created_at">Posted {{ formatRelativeTime(order.created_at) }}</time>
          </footer>

          <!-- Действия доступны только заказчику и зависят от статуса. -->
          <div v-if="isOwner" class="mt-6 flex flex-col gap-4 border-t border-line pt-6">
            <div v-if="order.status === 'open' || order.status === 'in_progress'" class="flex flex-wrap gap-3">
              <AppButton
                v-if="order.status === 'open'"
                variant="secondary"
                :to="{ name: 'order-edit', params: { id: order.id } }"
              >
                <Pencil class="size-4" aria-hidden="true" />
                Edit request
              </AppButton>
              <AppButton v-if="order.status === 'in_progress'" :loading="completing" @click="onComplete">
                <CircleCheck class="size-4" aria-hidden="true" />
                Mark as done
              </AppButton>
              <AppButton variant="danger" :loading="cancelling" @click="onCancel">Cancel request</AppButton>
            </div>

            <AppAlert v-if="cancelError" tone="error" title="Could not cancel the request">
              {{ errorMessage(cancelError) }}
            </AppAlert>
            <AppAlert v-if="completeError" tone="error" title="Could not update the request">
              {{ errorMessage(completeError) }}
            </AppAlert>
            <AppAlert v-if="order.status === 'cancelled'" tone="info">
              This request was cancelled.
            </AppAlert>
            <AppAlert v-if="order.status === 'completed' && order.has_review === true" tone="success">
              You reviewed this job. Thank you!
            </AppAlert>
          </div>
        </article>

        <ReviewForm v-if="isOwner && order.status === 'completed' && !order.has_review" :order="order" />

        <OrderOffersPanel :order="order" :role="viewerRole" />
      </div>

      <OrderSidebar :order="order" />
    </div>
  </div>
</template>

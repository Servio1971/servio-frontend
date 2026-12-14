<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import AppButton from '@/components/ui/AppButton.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import NotFoundState from '@/components/ui/NotFoundState.vue'
import OrderForm from '@/components/orders/OrderForm.vue'
import SkeletonList from '@/components/ui/SkeletonList.vue'
import { useOrder, useUpdateOrder } from '@/composables/orders'
import { useSession } from '@/composables/useSession'
import type { OrderInput } from '@/lib/api/orders'

const props = defineProps<{ id: string }>()

const router = useRouter()
const { user: me } = useSession()

const orderId = computed(() => Number(props.id))
const hasValidId = Number.isInteger(orderId.value) && orderId.value > 0
const { data: order, isPending, error, refetch } = useOrder(orderId, () => hasValidId)

const isOwner = computed(() => me.value !== undefined && order.value?.customer?.id === me.value.id)
const canEdit = computed(() => isOwner.value && order.value?.status === 'open')

const { mutateAsync: updateOrder } = useUpdateOrder(orderId)

async function action(values: OrderInput): Promise<void> {
  const updated = await updateOrder(values)
  await router.push({ name: 'order-detail', params: { id: updated.id } })
}
</script>

<template>
  <div class="container-page max-w-3xl py-10">
    <template v-if="!hasValidId">
      <NotFoundState title="Request not found" />
    </template>

    <SkeletonList v-else-if="isPending" :rows="3" />

    <ErrorState
      v-else-if="error || !order"
      :error="error"
      title="Could not load this request"
      @retry="refetch()"
    />

    <template v-else-if="canEdit">
      <h1 class="display text-4xl">Edit request</h1>
      <p class="mt-2 text-lg text-ink-soft">
        You can change an open request until you accept an offer.
      </p>

      <OrderForm
        class="mt-8"
        :initial="order"
        submit-label="Save changes"
        :action="action"
        :cancel-to="{ name: 'order-detail', params: { id: order.id } }"
      />
    </template>

    <template v-else>
      <h1 class="display text-4xl">This request cannot be edited</h1>
      <p class="mt-3 max-w-xl text-lg text-ink-soft">
        Only your own requests that are still open can be edited.
      </p>
      <AppButton class="mt-6" :to="{ name: 'order-detail', params: { id: orderId } }">Back to request</AppButton>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AppAlert from '@/components/ui/AppAlert.vue'
import AppButton from '@/components/ui/AppButton.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import SkeletonList from '@/components/ui/SkeletonList.vue'
import OfferCard from '@/components/offers/OfferCard.vue'
import OfferForm from '@/components/offers/OfferForm.vue'
import { useAcceptOffer, useOrderResponses } from '@/composables/orders'
import { useSession } from '@/composables/useSession'
import { errorMessage } from '@/lib/api/client'
import type { Order, OrderResponse } from '@/lib/api/types'
import { confirmDialog } from '@/lib/confirm'
import { ORDER_STATUS_META } from '@/lib/status'
import { useAuthStore } from '@/stores/auth'

type ViewerRole = 'guest' | 'customer' | 'provider'

const props = defineProps<{ order: Order; role: ViewerRole }>()

const route = useRoute()
const auth = useAuthStore()
const { user: me, isLoading: sessionLoading } = useSession()

const orderId = computed(() => props.order.id)
const { data: offers, isPending: offersLoading, error: offersError, refetch: refetchOffers } = useOrderResponses(
  orderId,
  () => auth.isAuthenticated,
)

const {
  mutateAsync: acceptOffer,
  isPending: accepting,
  variables: acceptingId,
  error: acceptError,
  reset: resetAccept,
} = useAcceptOffer(orderId)

/** Отклик текущего пользователя (для не-владельца сервер возвращает только его). */
const myOffer = computed(() => offers.value?.find((offer) => offer.provider?.id === me.value?.id))

const isOpen = computed(() => props.order.status === 'open')

const loginLocation = computed(() => ({ name: 'login', query: { redirect: route.fullPath } }) as const)

async function onAccept(offer: OrderResponse): Promise<void> {
  resetAccept()

  const confirmed = await confirmDialog({
    title: `Accept the offer from ${offer.provider?.name ?? 'this person'}?`,
    message: 'Other offers will be declined and the request moves to In progress.',
    confirmLabel: 'Accept offer',
    cancelLabel: 'Not yet',
  })
  if (!confirmed) return

  try {
    await acceptOffer(offer.id)
  } catch {
    // Сообщение об ошибке показывает блок ниже.
  }
}
</script>

<template>
  <section class="card p-6" aria-labelledby="offers-heading">
    <h2 id="offers-heading" class="text-xl font-bold">
      Offers
      <span v-if="role === 'customer' && order.responses_count !== undefined" class="font-normal text-ink-muted">
        ({{ order.responses_count }})
      </span>
    </h2>

    <!-- Гость: предложить цену может только вошедший, и только пока запрос открыт. -->
    <div v-if="role === 'guest'" class="mt-4">
      <template v-if="isOpen">
        <p class="text-ink-soft">Log in to send an offer on this request.</p>
        <div class="mt-4 flex flex-wrap items-center gap-4">
          <AppButton :to="loginLocation">Log in</AppButton>
          <RouterLink
            class="link text-sm font-semibold"
            :to="{ name: 'register', query: { redirect: route.fullPath } }"
          >
            New to Servio? Sign up
          </RouterLink>
        </div>
      </template>
      <p v-else class="text-ink-soft">This request is closed for offers.</p>
    </div>

    <template v-else>
      <!-- Ждём и отклики, и профиль: иначе чужая роль определяется до загрузки своего отклика. -->
      <SkeletonList v-if="offersLoading || sessionLoading" :rows="2" class="mt-4" />

      <ErrorState
        v-else-if="offersError"
        :error="offersError"
        title="Could not load offers"
        class="mt-4"
        @retry="refetchOffers()"
      />

      <template v-else>
        <AppAlert v-if="acceptError" tone="error" title="Could not accept the offer" class="mt-4">
          {{ errorMessage(acceptError) }}
        </AppAlert>

        <!-- Заказчик видит все отклики и выбирает один. -->
        <template v-if="role === 'customer'">
          <EmptyState
            v-if="!offers || offers.length === 0"
            class="mt-4"
            title="No offers yet"
            :description="isOpen ? 'Requests with a clear description and a budget usually get offers faster.' : undefined"
          />
          <div v-else class="mt-4 flex flex-col gap-4">
            <OfferCard v-for="offer in offers" :key="offer.id" :offer="offer">
              <AppButton
                v-if="isOpen && offer.status === 'pending'"
                :loading="accepting && acceptingId === offer.id"
                @click="onAccept(offer)"
              >
                Accept offer
              </AppButton>
            </OfferCard>
          </div>
        </template>

        <!-- Остальные видят только свой отклик. -->
        <template v-else>
          <OfferCard v-if="myOffer" :offer="myOffer" class="mt-4" />

          <EmptyState
            v-else-if="!isOpen"
            class="mt-4"
            title="This request is closed for offers"
            :description="`It is ${ORDER_STATUS_META[order.status].label.toLowerCase()} now.`"
          />

          <div v-else class="mt-6 border-t border-line pt-6">
            <h3 class="text-lg font-bold">Send an offer</h3>
            <p class="mt-1 mb-4 text-ink-soft">
              Tell {{ order.customer?.name ?? 'the customer' }} how you would help and at what price.
            </p>
            <OfferForm :order-id="order.id" />
          </div>
        </template>
      </template>
    </template>
  </section>
</template>

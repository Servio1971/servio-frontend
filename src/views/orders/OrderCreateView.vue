<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import OrderForm from '@/components/orders/OrderForm.vue'
import SkeletonList from '@/components/ui/SkeletonList.vue'
import { useCategories } from '@/composables/categories'
import { useCreateOrder } from '@/composables/orders'
import { queryString } from '@/composables/useRouteQuery'
import type { OrderInput } from '@/lib/api/orders'

const route = useRoute()
const router = useRouter()
const { data: categories } = useCategories()
const { mutateAsync: createOrder } = useCreateOrder()

const wantedCategory = queryString(route.query.category).toLowerCase()

/** Категория из ссылки (например, со страницы услуги), если она есть в справочнике. */
const initialCategoryId = computed(() => {
  const match = categories.value?.find(
    (category) => category.slug === wantedCategory || String(category.id) === wantedCategory,
  )
  return match?.id
})

// Форму монтируем, когда категория из ссылки уже определена: начальные значения фиксируются один раз.
const ready = computed(() => !wantedCategory || categories.value !== undefined)

async function action(values: OrderInput): Promise<void> {
  const order = await createOrder(values)
  await router.push({ name: 'order-detail', params: { id: order.id } })
}
</script>

<template>
  <div class="container-page max-w-3xl py-10">
    <h1 class="display text-4xl">Post a request</h1>
    <p class="mt-2 text-lg text-ink-soft">
      Describe the job. People nearby will answer with offers, and you pick who to hire.
    </p>

    <SkeletonList v-if="!ready" class="mt-8" :rows="2" />
    <OrderForm
      v-else
      class="mt-8"
      submit-label="Post request"
      :action="action"
      :initial-category-id="initialCategoryId"
      :cancel-to="{ name: 'orders' }"
    />
  </div>
</template>

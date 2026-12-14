<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { Plus } from 'lucide-vue-next'
import AppButton from '@/components/ui/AppButton.vue'
import AppPagination from '@/components/ui/AppPagination.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import FormField from '@/components/ui/FormField.vue'
import ServiceCard from '@/components/services/ServiceCard.vue'
import SkeletonList from '@/components/ui/SkeletonList.vue'
import { useCategories } from '@/composables/categories'
import { useServices, type ServiceListFilters } from '@/composables/services'
import { useDebouncedValue } from '@/composables/useDebouncedValue'
import { queryInt, queryString, useRouteQuery, type QueryPatch } from '@/composables/useRouteQuery'

const route = useRoute()
const { patch } = useRouteQuery()
const { data: categories } = useCategories()

const filters = computed<ServiceListFilters>(() => ({
  category: queryString(route.query.category),
  city: queryString(route.query.city),
  page: queryInt(route.query.page, 1),
}))

const { data, isPending, error, refetch, isPlaceholderData } = useServices(filters)

const hasFilters = computed(() => filters.value.category !== '' || filters.value.city !== '')

function updateFilters(values: QueryPatch): void {
  void patch({ ...values, page: null })
}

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
        <h1 class="display text-4xl">Services</h1>
        <p class="mt-2 max-w-xl text-lg text-ink-soft">
          People near you who do this for a living. Open a service to see the price and the profile.
        </p>
      </div>
      <AppButton :to="{ name: 'service-create' }">
        <Plus class="size-4" aria-hidden="true" />
        List a service
      </AppButton>
    </header>

    <form
      class="card mt-8 grid gap-4 p-4 sm:grid-cols-2 sm:items-end"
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
    </form>

    <div v-if="hasFilters" class="mt-3">
      <AppButton variant="ghost" size="sm" @click="updateFilters({ category: '', city: '' })">
        Clear filters
      </AppButton>
    </div>

    <section class="mt-8 flex flex-col gap-6" :aria-busy="isPlaceholderData || undefined">
      <SkeletonList v-if="isPending" variant="grid" :rows="6" />

      <ErrorState v-else-if="error" :error="error" title="Could not load services" @retry="refetch()" />

      <template v-else-if="data">
        <EmptyState
          v-if="data.data.length === 0"
          title="No services found"
          :description="
            hasFilters
              ? 'Nothing matches these filters. Try another city or category.'
              : 'No services have been listed yet. Yours could be the first.'
          "
        >
          <AppButton v-if="hasFilters" variant="secondary" @click="updateFilters({ category: '', city: '' })">
            Clear filters
          </AppButton>
          <AppButton v-else :to="{ name: 'service-create' }">List a service</AppButton>
        </EmptyState>

        <template v-else>
          <div class="grid gap-4 transition-opacity sm:grid-cols-2 lg:grid-cols-3" :class="isPlaceholderData && 'opacity-60'">
            <ServiceCard v-for="service in data.data" :key="service.id" :service="service" />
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

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { MapPin } from 'lucide-vue-next'
import AppPagination from '@/components/ui/AppPagination.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import NotFoundState from '@/components/ui/NotFoundState.vue'
import RatingStars from '@/components/ui/RatingStars.vue'
import ServiceCard from '@/components/services/ServiceCard.vue'
import SkeletonList from '@/components/ui/SkeletonList.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import { useUser, useUserReviews } from '@/composables/users'
import { queryInt, useRouteQuery } from '@/composables/useRouteQuery'
import { ApiError } from '@/lib/api/client'
import { formatDate, pluralize } from '@/lib/format'

const props = defineProps<{ id: string }>()

const route = useRoute()
const { patch } = useRouteQuery()

const userId = computed(() => Number(props.id))
const hasValidId = Number.isInteger(userId.value) && userId.value > 0
const { data: user, isPending, error, refetch } = useUser(userId, () => hasValidId)

const page = computed(() => queryInt(route.query.page, 1))
const { data: reviewsPage, isPending: reviewsLoading, error: reviewsError, isPlaceholderData, refetch: refetchReviews } =
  useUserReviews(userId, page)

const notFound = computed(() => error.value instanceof ApiError && error.value.status === 404)

const ratingLabel = computed(() => {
  const average = user.value?.rating_avg
  return average === undefined || average === null ? 'No reviews yet' : `${average} out of 5`
})

function goToPage(next: number): void {
  void patch({ page: next })
}
</script>

<template>
  <div class="container-page py-10">
    <template v-if="!hasValidId">
      <NotFoundState title="Profile not found" />
    </template>

    <SkeletonList v-else-if="isPending" :rows="3" />

    <NotFoundState v-else-if="notFound" title="Profile not found" description="This person may have left Servio." />

    <ErrorState v-else-if="error || !user" :error="error" title="Could not load this profile" @retry="refetch()" />

    <div v-else class="flex flex-col gap-10">
      <section class="card p-6 sm:p-8">
        <div class="flex flex-col gap-5 sm:flex-row sm:items-start">
          <UserAvatar :name="user.name" size="xl" />
          <div class="min-w-0">
            <h1 class="display text-3xl">{{ user.name }}</h1>

            <p class="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-ink-muted">
              <span v-if="user.city" class="inline-flex items-center gap-1">
                <MapPin class="size-4" aria-hidden="true" />
                {{ user.city }}
              </span>

              <span v-if="user.reviews_count !== undefined" class="inline-flex items-center gap-2">
                <RatingStars :rating="user.rating_avg" size="md" />
                <span class="font-semibold text-ink">{{ ratingLabel }}</span>
                <span v-if="user.reviews_count > 0">({{ pluralize(user.reviews_count, 'review') }})</span>
              </span>
            </p>

            <p v-if="user.bio" class="mt-4 max-w-prose text-ink-soft whitespace-pre-line">{{ user.bio }}</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="profile-services-title">
        <h2 id="profile-services-title" class="display text-2xl">Services</h2>

        <div
          v-if="user.services && user.services.length > 0"
          class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          <ServiceCard v-for="service in user.services" :key="service.id" :service="service" />
        </div>
        <p v-else class="mt-3 text-ink-soft">No services listed right now.</p>
      </section>

      <section aria-labelledby="profile-reviews-title">
        <h2 id="profile-reviews-title" class="display text-2xl">Reviews</h2>

        <div class="mt-4 flex flex-col gap-6" :aria-busy="isPlaceholderData || undefined">
          <SkeletonList v-if="reviewsLoading" :rows="2" />

          <ErrorState
            v-else-if="reviewsError"
            :error="reviewsError"
            title="Could not load reviews"
            @retry="refetchReviews()"
          />

          <template v-else-if="reviewsPage">
            <p v-if="reviewsPage.data.length === 0" class="text-ink-soft">
              No reviews yet. Reviews appear after a completed job.
            </p>

            <div v-else class="flex flex-col gap-4 transition-opacity" :class="isPlaceholderData && 'opacity-60'">
              <article v-for="review in reviewsPage.data" :key="review.id" class="card p-5">
                <header class="flex flex-wrap items-center justify-between gap-3">
                  <span v-if="review.author" class="flex items-center gap-2">
                    <UserAvatar :name="review.author.name" size="sm" />
                    <span class="font-semibold">{{ review.author.name }}</span>
                  </span>
                  <time :datetime="review.created_at" class="text-sm text-ink-muted">
                    {{ formatDate(review.created_at) }}
                  </time>
                </header>

                <RatingStars :rating="review.rating" class="mt-3" />
                <p class="mt-2 text-ink-soft">{{ review.text }}</p>
              </article>
            </div>

            <AppPagination
              :page="page"
              :page-count="reviewsPage.meta.last_page"
              :total="reviewsPage.meta.total"
              :disabled="isPlaceholderData"
              @change="goToPage"
            />
          </template>
        </div>
      </section>
    </div>
  </div>
</template>

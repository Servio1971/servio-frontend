<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { MapPin, Pencil, Trash2 } from 'lucide-vue-next'
import AppAlert from '@/components/ui/AppAlert.vue'
import AppBadge from '@/components/ui/AppBadge.vue'
import AppButton from '@/components/ui/AppButton.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import NotFoundState from '@/components/ui/NotFoundState.vue'
import SkeletonList from '@/components/ui/SkeletonList.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import { useDeleteService, useService, useUpdateService } from '@/composables/services'
import { useSession } from '@/composables/useSession'
import { ApiError, errorMessage } from '@/lib/api/client'
import { confirmDialog } from '@/lib/confirm'
import { formatDate, formatServicePrice } from '@/lib/format'

const props = defineProps<{ id: string }>()

const router = useRouter()
const { user: me } = useSession()

const serviceId = computed(() => Number(props.id))
const hasValidId = Number.isInteger(serviceId.value) && serviceId.value > 0
const { data: service, isPending, error, refetch } = useService(serviceId, () => hasValidId)

const isOwner = computed(() => me.value !== undefined && service.value?.provider?.id === me.value.id)

const { mutateAsync: updateService, isPending: toggling, error: toggleError, reset: resetToggle } =
  useUpdateService()
const { mutateAsync: deleteService, isPending: deleting, error: deleteError, reset: resetDelete } =
  useDeleteService()

const notFound = computed(() => error.value instanceof ApiError && error.value.status === 404)

const profileLocation = computed(() =>
  service.value?.provider ? { name: 'user-detail', params: { id: service.value.provider.id } } : { name: 'home' },
)

// В сервисе нет переписки: единственный путь к исполнителю — опубликовать запрос.
const postRequestLocation = computed(() => ({
  name: 'order-create',
  query: service.value?.category ? { category: service.value.category.slug } : {},
}))

async function onToggle(): Promise<void> {
  const current = service.value
  if (!current) return

  resetToggle()
  try {
    await updateService({ id: current.id, input: { is_active: !current.is_active } })
  } catch {
    // Сообщение об ошибке показывает блок ниже.
  }
}

async function onDelete(): Promise<void> {
  const current = service.value
  if (!current) return

  resetDelete()

  const confirmed = await confirmDialog({
    title: `Delete “${current.title}”?`,
    message: 'The service disappears from the catalog and from your profile. This cannot be undone.',
    confirmLabel: 'Delete service',
    cancelLabel: 'Keep it',
    tone: 'danger',
  })
  if (!confirmed) return

  try {
    await deleteService(current.id)
    await router.push({ name: 'my-services' })
  } catch {
    // Сообщение об ошибке показывает блок ниже.
  }
}
</script>

<template>
  <div class="container-page py-10">
    <template v-if="!hasValidId">
      <NotFoundState title="Service not found" />
    </template>

    <SkeletonList v-else-if="isPending" :rows="3" />

    <NotFoundState
      v-else-if="notFound"
      title="Service not found"
      description="It may have been removed by its owner."
    />

    <ErrorState v-else-if="error || !service" :error="error" title="Could not load this service" @retry="refetch()" />

    <div v-else class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
      <div class="flex min-w-0 flex-col gap-6">
        <article class="card p-6 sm:p-8">
          <div class="flex flex-wrap items-center gap-3">
            <AppBadge v-if="service.category">{{ service.category.name }}</AppBadge>
            <AppBadge v-if="isOwner" :tone="service.is_active ? 'ok' : 'neutral'" dot>
              {{ service.is_active ? 'Active' : 'Hidden' }}
            </AppBadge>
          </div>

          <h1 class="display mt-4 text-3xl">{{ service.title }}</h1>
          <p class="mt-3 text-3xl font-bold tabular-nums">{{ formatServicePrice(service) }}</p>

          <p class="mt-6 text-ink-soft whitespace-pre-line">{{ service.description }}</p>

          <footer class="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-4 text-sm text-ink-muted">
            <span class="inline-flex items-center gap-1">
              <MapPin class="size-4" aria-hidden="true" />
              {{ service.city }}
            </span>
            <span>Listed {{ formatDate(service.created_at) }}</span>
          </footer>
        </article>

        <section v-if="!isOwner" class="card p-6" aria-labelledby="service-next-step-title">
          <h2 id="service-next-step-title" class="text-xl font-bold">Want this done?</h2>
          <p class="mt-1 max-w-prose text-ink-soft">
            Post a request and {{ service.provider?.name ?? 'people who offer this service' }} can answer with an
            offer. You compare offers and choose who to hire.
          </p>
          <div class="mt-4">
            <AppButton :to="postRequestLocation">Post a request</AppButton>
          </div>
        </section>
      </div>

      <aside class="flex flex-col gap-4 sm:grid sm:grid-cols-2 lg:sticky lg:top-6 lg:flex lg:flex-col" aria-label="Service details">
        <section v-if="service.provider" class="card p-5">
          <h2 class="text-sm font-semibold text-ink-muted">Offered by</h2>
          <RouterLink
            class="mt-3 -mx-2 flex items-center gap-3 rounded-md px-2 py-2 hover:bg-sunken"
            :to="profileLocation"
          >
            <UserAvatar :name="service.provider.name" />
            <span class="flex flex-col">
              <span class="font-bold text-ink">{{ service.provider.name }}</span>
              <span class="line-clamp-2 text-sm text-ink-muted">{{ service.provider.bio ?? 'View profile' }}</span>
            </span>
          </RouterLink>
          <AppButton class="mt-3" variant="secondary" size="sm" block :to="profileLocation">
            View profile and reviews
          </AppButton>
        </section>

        <section v-if="isOwner" class="card flex flex-col gap-4 p-5">
          <h2 class="text-sm font-semibold text-ink-muted">Manage</h2>

          <AppAlert v-if="!service.is_active" tone="info">
            This service is hidden. Only you can see this page.
          </AppAlert>
          <AppAlert v-if="toggleError" tone="error" title="Could not update the service">
            {{ errorMessage(toggleError) }}
          </AppAlert>
          <AppAlert v-if="deleteError" tone="error" title="Could not delete the service">
            {{ errorMessage(deleteError) }}
          </AppAlert>

          <div class="flex flex-col gap-2">
            <AppButton
              variant="secondary"
              :to="{ name: 'service-edit', params: { id: service.id } }"
              block
            >
              <Pencil class="size-4" aria-hidden="true" />
              Edit service
            </AppButton>
            <AppButton
              variant="secondary"
              block
              :loading="toggling"
              :disabled="deleting"
              @click="onToggle"
            >
              {{ service.is_active ? 'Hide from catalog' : 'Show in catalog' }}
            </AppButton>
            <AppButton variant="danger" block :loading="deleting" :disabled="toggling" @click="onDelete">
              <Trash2 class="size-4" aria-hidden="true" />
              Delete service
            </AppButton>
          </div>
        </section>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Plus } from 'lucide-vue-next'
import AppAlert from '@/components/ui/AppAlert.vue'
import AppBadge from '@/components/ui/AppBadge.vue'
import AppButton from '@/components/ui/AppButton.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import SkeletonList from '@/components/ui/SkeletonList.vue'
import { useDeleteService, useMyServices, useUpdateService } from '@/composables/services'
import { errorMessage } from '@/lib/api/client'
import type { Service } from '@/lib/api/types'
import { confirmDialog } from '@/lib/confirm'
import { formatServicePrice } from '@/lib/format'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const { data: services, isPending, error, refetch } = useMyServices(() => auth.isAuthenticated)

const {
  mutateAsync: updateService,
  isPending: updating,
  variables: updatingTarget,
  error: updateError,
  reset: resetUpdate,
} = useUpdateService()

const {
  mutateAsync: deleteService,
  isPending: deleting,
  variables: deletingId,
  error: deleteError,
  reset: resetDelete,
} = useDeleteService()

/** Спиннер показывается только на строке, с которой идёт запрос. */
function isBusy(service: Service): boolean {
  return (updating.value && updatingTarget.value?.id === service.id) || (deleting.value && deletingId.value === service.id)
}

async function onToggle(service: Service): Promise<void> {
  resetUpdate()
  try {
    await updateService({ id: service.id, input: { is_active: !service.is_active } })
  } catch {
    // Сообщение об ошибке показывает блок ниже.
  }
}

async function onDelete(service: Service): Promise<void> {
  resetDelete()

  const confirmed = await confirmDialog({
    title: `Delete “${service.title}”?`,
    message: 'The service disappears from the catalog and from your profile. This cannot be undone.',
    confirmLabel: 'Delete service',
    cancelLabel: 'Keep it',
    tone: 'danger',
  })
  if (!confirmed) return

  try {
    await deleteService(service.id)
  } catch {
    // Сообщение об ошибке показывает блок ниже.
  }
}
</script>

<template>
  <div class="container-page py-10">
    <header class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="display text-4xl">My services</h1>
        <p class="mt-2 max-w-xl text-lg text-ink-soft">
          Services you offer. Hidden ones stay here, but only you can see them.
        </p>
      </div>
      <AppButton :to="{ name: 'service-create' }">
        <Plus class="size-4" aria-hidden="true" />
        List a service
      </AppButton>
    </header>

    <section class="mt-8 flex flex-col gap-6">
      <SkeletonList v-if="isPending" :rows="3" />

      <ErrorState v-else-if="error" :error="error" title="Could not load your services" @retry="refetch()" />

      <template v-else-if="services">
        <EmptyState
          v-if="services.length === 0"
          title="You have not listed any services"
          description="A service tells people what you do and at what price, even before they post a request."
        >
          <AppButton :to="{ name: 'service-create' }">List a service</AppButton>
        </EmptyState>

        <div v-else class="flex flex-col gap-4">
          <AppAlert v-if="updateError" tone="error" title="Could not update the service">
            {{ errorMessage(updateError) }}
          </AppAlert>
          <AppAlert v-if="deleteError" tone="error" title="Could not delete the service">
            {{ errorMessage(deleteError) }}
          </AppAlert>

          <article v-for="service in services" :key="service.id" class="card flex flex-col gap-4 p-5">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div class="min-w-0">
                <h2 class="text-lg leading-snug font-bold">
                  <RouterLink class="hover:underline" :to="{ name: 'service-detail', params: { id: service.id } }">
                    {{ service.title }}
                  </RouterLink>
                </h2>
                <p class="mt-1 text-sm text-ink-muted">
                  {{ service.category?.name ?? 'No category' }}, {{ service.city }}
                </p>
              </div>
              <AppBadge :tone="service.is_active ? 'ok' : 'neutral'" dot>
                {{ service.is_active ? 'Active' : 'Hidden' }}
              </AppBadge>
            </div>

            <p class="font-bold tabular-nums">{{ formatServicePrice(service) }}</p>

            <div class="flex flex-wrap gap-2 border-t border-line pt-4">
              <AppButton size="sm" variant="secondary" :to="{ name: 'service-edit', params: { id: service.id } }">
                Edit
              </AppButton>
              <AppButton
                size="sm"
                variant="secondary"
                :loading="updating && updatingTarget?.id === service.id"
                :disabled="isBusy(service)"
                @click="onToggle(service)"
              >
                {{ service.is_active ? 'Hide' : 'Show' }}
              </AppButton>
              <AppButton
                size="sm"
                variant="danger"
                :loading="deleting && deletingId === service.id"
                :disabled="isBusy(service)"
                @click="onDelete(service)"
              >
                Delete
              </AppButton>
            </div>
          </article>
        </div>
      </template>
    </section>
  </div>
</template>

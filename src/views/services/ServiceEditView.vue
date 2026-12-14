<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import AppButton from '@/components/ui/AppButton.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import NotFoundState from '@/components/ui/NotFoundState.vue'
import ServiceForm from '@/components/services/ServiceForm.vue'
import SkeletonList from '@/components/ui/SkeletonList.vue'
import { useService, useUpdateService } from '@/composables/services'
import { useSession } from '@/composables/useSession'
import type { ServiceInput } from '@/lib/api/services'

const props = defineProps<{ id: string }>()

const router = useRouter()
const { user: me } = useSession()

const serviceId = computed(() => Number(props.id))
const hasValidId = Number.isInteger(serviceId.value) && serviceId.value > 0
const { data: service, isPending, error, refetch } = useService(serviceId, () => hasValidId)

const isOwner = computed(() => me.value !== undefined && service.value?.provider?.id === me.value.id)
const { mutateAsync: updateService } = useUpdateService()

async function action(values: ServiceInput): Promise<void> {
  const updated = await updateService({ id: serviceId.value, input: values })
  await router.push({ name: 'service-detail', params: { id: updated.id } })
}
</script>

<template>
  <div class="container-page max-w-3xl py-10">
    <template v-if="!hasValidId">
      <NotFoundState title="Service not found" />
    </template>

    <SkeletonList v-else-if="isPending" :rows="3" />

    <ErrorState v-else-if="error || !service" :error="error" title="Could not load this service" @retry="refetch()" />

    <template v-else-if="isOwner">
      <h1 class="display text-4xl">Edit service</h1>
      <p class="mt-2 text-lg text-ink-soft">Changes apply to the catalog and to your profile right away.</p>

      <ServiceForm
        class="mt-8"
        :initial="service"
        submit-label="Save changes"
        :action="action"
        :cancel-to="{ name: 'service-detail', params: { id: service.id } }"
      />
    </template>

    <template v-else>
      <h1 class="display text-4xl">This service cannot be edited</h1>
      <p class="mt-3 max-w-xl text-lg text-ink-soft">Only the person who listed a service can edit it.</p>
      <AppButton class="mt-6" :to="{ name: 'service-detail', params: { id: serviceId } }">
        Back to service
      </AppButton>
    </template>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import ServiceForm from '@/components/services/ServiceForm.vue'
import { useCreateService } from '@/composables/services'
import type { ServiceInput } from '@/lib/api/services'

const router = useRouter()
const { mutateAsync: createService } = useCreateService()

async function action(values: ServiceInput): Promise<void> {
  const service = await createService(values)
  await router.push({ name: 'service-detail', params: { id: service.id } })
}
</script>

<template>
  <div class="container-page max-w-3xl py-10">
    <h1 class="display text-4xl">List a service</h1>
    <p class="mt-2 text-lg text-ink-soft">
      Tell people what you do and what it costs. They can also find you through your profile.
    </p>

    <ServiceForm
      class="mt-8"
      submit-label="List service"
      :action="action"
      :cancel-to="{ name: 'my-services' }"
    />
  </div>
</template>

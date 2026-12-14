<script setup lang="ts">
import { computed, ref } from 'vue'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import * as z from 'zod'
import AppAlert from '@/components/ui/AppAlert.vue'
import AppButton from '@/components/ui/AppButton.vue'
import FormField from '@/components/ui/FormField.vue'
import { useCreateOffer } from '@/composables/orders'
import { errorMessage, toFieldErrors } from '@/lib/api/client'
import type { OfferInput } from '@/lib/api/responses'
import { parseAmountToCents } from '@/lib/format'

type OfferFormInput = { message: string; price: string }

const props = defineProps<{ orderId: number }>()

const { mutateAsync: createOffer, isPending: creating } = useCreateOffer(computed(() => props.orderId))

const amountRule = (value: string) => value === '' || parseAmountToCents(value) !== null

const schema = toTypedSchema(
  z.object({
    message: z.string().trim().min(1, 'Write a short message').max(2000, 'Keep it under 2000 characters'),
    price: z
      .string()
      .trim()
      .refine(amountRule, 'Enter an amount like 75 or 75.50')
      .transform((value) => parseAmountToCents(value)),
  }),
)

const { handleSubmit, errors, defineField, setErrors, isSubmitting } = useForm<OfferFormInput, OfferInput>({
  validationSchema: schema,
  initialValues: { message: '', price: '' },
})

const [message, messageProps] = defineField('message')
const [price, priceProps] = defineField('price')

const formError = ref<string | null>(null)

const onSubmit = handleSubmit(async (values) => {
  formError.value = null
  try {
    await createOffer(values)
  } catch (error) {
    const fieldErrors = toFieldErrors(error)
    if (fieldErrors) setErrors(fieldErrors)
    else formError.value = errorMessage(error)
  }
})
</script>

<template>
  <form class="flex flex-col gap-5" novalidate @submit.prevent="onSubmit">
    <AppAlert v-if="formError" tone="error" title="Could not send the offer">{{ formError }}</AppAlert>

    <FormField
      v-model="message"
      v-bind="messageProps"
      type="textarea"
      label="Your message"
      placeholder="When you can start, how you would approach the job, and what the customer should know about you."
      :rows="5"
      :error="errors.message"
    />

    <FormField
      v-model="price"
      v-bind="priceProps"
      type="number"
      label="Your price"
      placeholder="75.00"
      optional
      step="0.01"
      min="0"
      inputmode="decimal"
      hint="In euros. You can leave it empty and discuss it later."
      :error="errors.price"
    />

    <div class="flex justify-end">
      <AppButton type="submit" :loading="isSubmitting || creating">Send offer</AppButton>
    </div>
  </form>
</template>

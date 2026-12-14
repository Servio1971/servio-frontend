<script setup lang="ts">
import { computed, ref } from 'vue'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import * as z from 'zod'
import AppAlert from '@/components/ui/AppAlert.vue'
import AppButton from '@/components/ui/AppButton.vue'
import FormField from '@/components/ui/FormField.vue'
import RatingInput from '@/components/ui/RatingInput.vue'
import { useCreateReview } from '@/composables/orders'
import { errorMessage } from '@/lib/api/client'
import type { Order } from '@/lib/api/types'

type ReviewFormInput = { rating: number; text: string }

const props = defineProps<{ order: Order }>()

const executorId = computed(() => props.order.executor?.id ?? 0)
const { mutateAsync: createReview, isPending: saving } = useCreateReview(computed(() => props.order.id))

const schema = toTypedSchema(
  z.object({
    rating: z.number().int('Pick a rating').min(1, 'Pick a rating').max(5, 'Pick a rating'),
    text: z.string().trim().min(1, 'Write a few words about the job').max(2000, 'Keep it under 2000 characters'),
  }),
)

const { handleSubmit, errors, defineField, isSubmitting } = useForm<ReviewFormInput, ReviewFormInput>({
  validationSchema: schema,
  // 0 = оценка ещё не выбрана; для сервера это всегда 1–5.
  initialValues: { rating: 0, text: '' },
})

const [rating, ratingProps] = defineField('rating')
const [text, textProps] = defineField('text')

const formError = ref<string | null>(null)

const onSubmit = handleSubmit(async (values) => {
  formError.value = null
  try {
    await createReview({ rating: values.rating, text: values.text, executorId: executorId.value })
  } catch (error) {
    formError.value = errorMessage(error)
  }
})
</script>

<template>
  <form class="card flex flex-col gap-6 p-6" novalidate @submit.prevent="onSubmit">
    <div>
      <h2 class="text-xl font-bold">How did it go?</h2>
      <p class="mt-1 text-ink-soft">
        Your review helps the next person choose. It is public and tied to this job.
      </p>
    </div>

    <AppAlert v-if="formError" tone="error" title="Could not save the review">{{ formError }}</AppAlert>

    <fieldset class="flex flex-col gap-2" :aria-describedby="errors.rating ? 'review-rating-error' : undefined">
      <legend class="text-sm font-semibold text-ink">Your rating</legend>
      <RatingInput v-model="rating" v-bind="ratingProps" />
      <p v-if="errors.rating" id="review-rating-error" class="text-sm text-danger">{{ errors.rating }}</p>
    </fieldset>

    <FormField
      v-model="text"
      v-bind="textProps"
      type="textarea"
      label="Your review"
      placeholder="What was the job, and how did it go?"
      :rows="4"
      :error="errors.text"
    />

    <div class="flex justify-end">
      <AppButton type="submit" :loading="isSubmitting || saving">Publish review</AppButton>
    </div>
  </form>
</template>

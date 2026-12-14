<script setup lang="ts">
import { ref, useId } from 'vue'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import * as z from 'zod'
import type { RouteLocationRaw } from 'vue-router'
import AppAlert from '@/components/ui/AppAlert.vue'
import AppButton from '@/components/ui/AppButton.vue'
import FormField from '@/components/ui/FormField.vue'
import { useCategories } from '@/composables/categories'
import { errorMessage, toFieldErrors } from '@/lib/api/client'
import type { ServiceInput } from '@/lib/api/services'
import type { PriceUnit, Service } from '@/lib/api/types'
import { formatCentsAsInput, parseAmountToCents } from '@/lib/format'

type ServiceFormInput = {
  category_id: string
  title: string
  description: string
  city: string
  price_from: string
  price_unit: PriceUnit | ''
  is_active: boolean
}

const props = withDefaults(
  defineProps<{
    initial?: Service | null
    submitLabel: string
    action: (values: ServiceInput) => Promise<unknown>
    cancelTo?: RouteLocationRaw
  }>(),
  { initial: null, cancelTo: undefined },
)

const { data: categories } = useCategories()
const activeInputId = useId()

const amountRule = (value: string) => parseAmountToCents(value) !== null

const schema = toTypedSchema(
  z.object({
    category_id: z.string().min(1, 'Choose a category').transform((value) => Number(value)),
    title: z.string().trim().min(1, 'Enter a title').max(255, 'Keep the title under 255 characters'),
    description: z
      .string()
      .trim()
      .min(1, 'Describe the service')
      .max(5000, 'Keep the description under 5000 characters'),
    city: z.string().trim().min(1, 'Enter a city').max(100, 'Keep the city name under 100 characters'),
    price_from: z
      .string()
      .trim()
      .refine(amountRule, 'Enter a price like 45 or 45.50')
      .transform((value) => parseAmountToCents(value) ?? 0),
    price_unit: z.enum(['hour', 'job'], { errorMap: () => ({ message: 'Choose how you charge' }) }),
    is_active: z.boolean(),
  }),
)

const { handleSubmit, errors, defineField, setErrors, isSubmitting } = useForm<ServiceFormInput, ServiceInput>({
  validationSchema: schema,
  initialValues: {
    category_id: props.initial ? String(props.initial.category?.id ?? '') : '',
    title: props.initial?.title ?? '',
    description: props.initial?.description ?? '',
    city: props.initial?.city ?? '',
    price_from: formatCentsAsInput(props.initial?.price_from ?? null),
    price_unit: props.initial?.price_unit ?? '',
    is_active: props.initial?.is_active ?? true,
  },
})

const [categoryId, categoryIdProps] = defineField('category_id')
const [title, titleProps] = defineField('title')
const [description, descriptionProps] = defineField('description')
const [city, cityProps] = defineField('city')
const [priceFrom, priceFromProps] = defineField('price_from')
const [priceUnit, priceUnitProps] = defineField('price_unit')
const [isActive, isActiveProps] = defineField('is_active')

const formError = ref<string | null>(null)

const onSubmit = handleSubmit(async (values) => {
  formError.value = null
  try {
    await props.action(values)
  } catch (error) {
    const fieldErrors = toFieldErrors(error)
    if (fieldErrors) setErrors(fieldErrors)
    else formError.value = errorMessage(error)
  }
})
</script>

<template>
  <form class="card flex flex-col gap-6 p-6 sm:p-8" novalidate @submit.prevent="onSubmit">
    <AppAlert v-if="formError" tone="error" title="Could not save the service">{{ formError }}</AppAlert>

    <div class="grid gap-6 sm:grid-cols-2">
      <FormField
        v-model="categoryId"
        v-bind="categoryIdProps"
        type="select"
        label="Category"
        :error="errors.category_id"
      >
        <option value="" disabled>Choose a category</option>
        <option v-for="category in categories" :key="category.id" :value="String(category.id)">
          {{ category.name }}
        </option>
      </FormField>

      <FormField
        v-model="city"
        v-bind="cityProps"
        label="City"
        placeholder="Porto"
        autocomplete="address-level2"
        :error="errors.city"
      />
    </div>

    <FormField
      v-model="title"
      v-bind="titleProps"
      label="Title"
      placeholder="Emergency plumbing repairs"
      :error="errors.title"
    />

    <FormField
      v-model="description"
      v-bind="descriptionProps"
      type="textarea"
      label="Describe the service"
      placeholder="What you do, what is included, and what someone should know before they contact you."
      :rows="7"
      :error="errors.description"
    />

    <div class="grid gap-6 sm:grid-cols-[1fr_1fr]">
      <FormField
        v-model="priceFrom"
        v-bind="priceFromProps"
        type="number"
        label="Starting price"
        placeholder="45.00"
        step="0.01"
        min="0"
        inputmode="decimal"
        hint="In euros."
        :error="errors.price_from"
      />
      <FormField
        v-model="priceUnit"
        v-bind="priceUnitProps"
        type="select"
        label="You charge"
        :error="errors.price_unit"
      >
        <option value="" disabled>Choose a unit</option>
        <option value="hour">Per hour</option>
        <option value="job">Per job</option>
      </FormField>
    </div>

    <div class="flex items-start gap-3">
      <input
        :id="activeInputId"
        v-model="isActive"
        v-bind="isActiveProps"
        type="checkbox"
        class="mt-1 size-5 accent-brand"
      />
      <div>
        <label :for="activeInputId" class="text-sm font-semibold text-ink">Show in the catalog</label>
        <p class="text-sm text-ink-muted">
          A hidden service stays in your list, but only you can see it.
        </p>
      </div>
    </div>

    <div class="flex flex-wrap items-center justify-end gap-3">
      <AppButton v-if="cancelTo" variant="ghost" :to="cancelTo">Cancel</AppButton>
      <AppButton type="submit" :loading="isSubmitting">{{ submitLabel }}</AppButton>
    </div>
  </form>
</template>

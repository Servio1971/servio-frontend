<script setup lang="ts">
import { ref } from 'vue'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import * as z from 'zod'
import type { RouteLocationRaw } from 'vue-router'
import AppAlert from '@/components/ui/AppAlert.vue'
import AppButton from '@/components/ui/AppButton.vue'
import FormField from '@/components/ui/FormField.vue'
import { useCategories } from '@/composables/categories'
import { errorMessage, toFieldErrors } from '@/lib/api/client'
import type { OrderInput } from '@/lib/api/orders'
import type { Order } from '@/lib/api/types'
import { formatCentsAsInput, parseAmountToCents } from '@/lib/format'

/** Значения полей до валидации: всё, что вводит пользователь, — строки. */
type OrderFormInput = {
  category_id: string
  title: string
  description: string
  city: string
  budget: string
}

const props = withDefaults(
  defineProps<{
    initial?: Order | null
    /** Категория, выбранная заранее (например, переходом со страницы услуги). */
    initialCategoryId?: number
    submitLabel: string
    /** Вызывается с проверенными значениями. Ошибки сервера показывает сама форма. */
    action: (values: OrderInput) => Promise<unknown>
    cancelTo?: RouteLocationRaw
  }>(),
  { initial: null, initialCategoryId: undefined, cancelTo: undefined },
)

const { data: categories } = useCategories()

/** Начальная категория: при редактировании — категория заказа, при создании — выбранная заранее. */
function initialCategory(): string {
  if (props.initial) return String(props.initial.category?.id ?? '')
  return props.initialCategoryId === undefined ? '' : String(props.initialCategoryId)
}

const amountRule = (value: string) => value === '' || parseAmountToCents(value) !== null

const schema = toTypedSchema(
  z.object({
    category_id: z.string().min(1, 'Choose a category').transform((value) => Number(value)),
    title: z.string().trim().min(1, 'Enter a short title').max(255, 'Keep the title under 255 characters'),
    description: z
      .string()
      .trim()
      .min(1, 'Describe what you need')
      .max(5000, 'Keep the description under 5000 characters'),
    city: z.string().trim().min(1, 'Enter a city').max(100, 'Keep the city name under 100 characters'),
    budget: z
      .string()
      .trim()
      .refine(amountRule, 'Enter an amount like 75 or 75.50')
      .transform((value) => parseAmountToCents(value)),
  }),
)

const { handleSubmit, errors, defineField, setErrors, isSubmitting } = useForm<OrderFormInput, OrderInput>({
  validationSchema: schema,
  initialValues: {
    category_id: initialCategory(),
    title: props.initial?.title ?? '',
    description: props.initial?.description ?? '',
    city: props.initial?.city ?? '',
    budget: formatCentsAsInput(props.initial?.budget ?? null),
  },
})

const [categoryId, categoryIdProps] = defineField('category_id')
const [title, titleProps] = defineField('title')
const [description, descriptionProps] = defineField('description')
const [city, cityProps] = defineField('city')
const [budget, budgetProps] = defineField('budget')

/** Ошибка уровня формы: не относится ни к одному полю. */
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
    <AppAlert v-if="formError" tone="error" title="Could not save the request">{{ formError }}</AppAlert>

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
        placeholder="Lisbon"
        autocomplete="address-level2"
        :error="errors.city"
      />
    </div>

    <FormField
      v-model="title"
      v-bind="titleProps"
      label="Title"
      placeholder="Fix a leaking kitchen tap"
      :error="errors.title"
    />

    <FormField
      v-model="description"
      v-bind="descriptionProps"
      type="textarea"
      label="Describe the job"
      placeholder="What needs doing, when it suits you, and anything that helps someone give an accurate offer."
      :rows="7"
      :error="errors.description"
    />

    <FormField
      v-model="budget"
      v-bind="budgetProps"
      type="number"
      label="Budget"
      placeholder="80.00"
      optional
      step="0.01"
      min="0"
      inputmode="decimal"
      hint="In euros. Leave it empty if you want to see offers first."
      :error="errors.budget"
    />

    <div class="flex flex-wrap items-center justify-end gap-3">
      <AppButton v-if="cancelTo" variant="ghost" :to="cancelTo">Cancel</AppButton>
      <AppButton type="submit" :loading="isSubmitting">{{ submitLabel }}</AppButton>
    </div>
  </form>
</template>

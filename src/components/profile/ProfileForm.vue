<script setup lang="ts">
import { ref } from 'vue'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import * as z from 'zod'
import AppAlert from '@/components/ui/AppAlert.vue'
import AppButton from '@/components/ui/AppButton.vue'
import FormField from '@/components/ui/FormField.vue'
import { useUpdateProfile } from '@/composables/profile'
import type { UpdateProfileInput } from '@/lib/api/auth'
import { errorMessage, toFieldErrors } from '@/lib/api/client'
import type { MeUser } from '@/lib/api/types'

type ProfileFormValues = { name: string; email: string; city: string; bio: string }

// Форма монтируется только когда профиль загружен, поэтому начальные значения всегда актуальны.
const props = defineProps<{ user: MeUser }>()

const { mutateAsync: updateProfile, isPending: saving } = useUpdateProfile()

const schema = toTypedSchema(
  z
    .object({
      name: z.string().trim().min(1, 'Enter your name').max(255, 'Keep it under 255 characters'),
      email: z.string().trim().min(1, 'Enter your email').email('Enter a valid email address'),
      city: z.string().trim().max(100, 'Keep it under 100 characters'),
      bio: z.string().trim().max(2000, 'Keep it under 2000 characters'),
    })
    .transform((values) => ({
      name: values.name,
      email: values.email,
      city: values.city || null,
      bio: values.bio || null,
    })),
)

const { handleSubmit, errors, defineField, setErrors, isSubmitting } = useForm<ProfileFormValues, UpdateProfileInput>({
  validationSchema: schema,
  initialValues: {
    name: props.user.name,
    email: props.user.email,
    city: props.user.city ?? '',
    bio: props.user.bio ?? '',
  },
})

const [name, nameProps] = defineField('name')
const [emailField, emailProps] = defineField('email')
const [city, cityProps] = defineField('city')
const [bio, bioProps] = defineField('bio')

const formError = ref<string | null>(null)
const saved = ref(false)

const onSubmit = handleSubmit(async (values) => {
  formError.value = null
  saved.value = false
  try {
    await updateProfile(values)
    saved.value = true
  } catch (error) {
    const fieldErrors = toFieldErrors(error)
    if (fieldErrors) setErrors(fieldErrors)
    else formError.value = errorMessage(error)
  }
})
</script>

<template>
  <form class="card flex flex-col gap-6 p-6 sm:p-8" novalidate @submit.prevent="onSubmit">
    <AppAlert v-if="saved" tone="success">Profile saved.</AppAlert>
    <AppAlert v-if="formError" tone="error" title="Could not save your profile">{{ formError }}</AppAlert>

    <FormField v-model="name" v-bind="nameProps" label="Name" autocomplete="name" :error="errors.name" />

    <FormField
      v-model="emailField"
      v-bind="emailProps"
      type="email"
      label="Email"
      autocomplete="email"
      hint="Used for logging in. Never shown to other people."
      :error="errors.email"
    />

    <FormField
      v-model="city"
      v-bind="cityProps"
      label="City"
      optional
      placeholder="Lisbon"
      autocomplete="address-level2"
      :error="errors.city"
    />

    <FormField
      v-model="bio"
      v-bind="bioProps"
      type="textarea"
      label="About you"
      optional
      :rows="5"
      placeholder="What you do, or what you usually need help with."
      :error="errors.bio"
    />

    <div class="flex justify-end">
      <AppButton type="submit" :loading="isSubmitting || saving">Save changes</AppButton>
    </div>
  </form>
</template>

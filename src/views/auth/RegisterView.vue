<script setup lang="ts">
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import * as z from 'zod'
import AppAlert from '@/components/ui/AppAlert.vue'
import AppButton from '@/components/ui/AppButton.vue'
import FormField from '@/components/ui/FormField.vue'
import { useSession } from '@/composables/useSession'
import { queryString, useRouteQuery } from '@/composables/useRouteQuery'
import { errorMessage, toFieldErrors } from '@/lib/api/client'
import type { RegisterInput } from '@/lib/api/auth'
import { safeRedirect } from '@/lib/routing'

type RegisterFormValues = {
  name: string
  email: string
  password: string
  password_confirmation: string
  city: string
  bio: string
}

const route = useRoute()
const { router } = useRouteQuery()
const { register } = useSession()

const schema = toTypedSchema(
  z
    .object({
      name: z.string().trim().min(1, 'Enter your name').max(255, 'Keep it under 255 characters'),
      email: z.string().trim().min(1, 'Enter your email').email('Enter a valid email address'),
      password: z.string().min(8, 'Use at least 8 characters'),
      password_confirmation: z.string().min(1, 'Repeat the password'),
      city: z.string().trim().max(100, 'Keep it under 100 characters'),
      bio: z.string().trim().max(2000, 'Keep it under 2000 characters'),
    })
    .refine((values) => values.password === values.password_confirmation, {
      message: 'Passwords do not match',
      path: ['password_confirmation'],
    })
    // Подтверждение пароля нужно только на клиенте — на сервер оно не уходит.
    .transform(({ password_confirmation: _confirmation, ...account }) => account),
)

const { handleSubmit, errors, defineField, setErrors, isSubmitting } = useForm<RegisterFormValues, RegisterInput>({
  validationSchema: schema,
  initialValues: {
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    city: '',
    bio: '',
  },
})

const [name, nameProps] = defineField('name')
const [emailField, emailProps] = defineField('email')
const [passwordField, passwordProps] = defineField('password')
const [confirmation, confirmationProps] = defineField('password_confirmation')
const [city, cityProps] = defineField('city')
const [bio, bioProps] = defineField('bio')

const formError = ref<string | null>(null)

const onSubmit = handleSubmit(async (values) => {
  formError.value = null
  try {
    await register(values)
    await router.replace(safeRedirect(queryString(route.query.redirect), { name: 'home' }))
  } catch (error) {
    const fieldErrors = toFieldErrors(error)
    if (fieldErrors) setErrors(fieldErrors)
    else formError.value = errorMessage(error)
  }
})
</script>

<template>
  <div class="container-page flex justify-center py-14 sm:py-20">
    <div class="w-full max-w-md">
      <h1 class="display text-4xl">Sign up</h1>
      <p class="mt-2 text-ink-soft">
        One account for both sides: ask for help and offer your own services.
      </p>

      <form class="card mt-8 flex flex-col gap-5 p-6" novalidate @submit.prevent="onSubmit">
        <AppAlert v-if="formError" tone="error">{{ formError }}</AppAlert>

        <FormField v-model="name" v-bind="nameProps" label="Name" autocomplete="name" :error="errors.name" />

        <FormField
          v-model="emailField"
          v-bind="emailProps"
          type="email"
          label="Email"
          autocomplete="email"
          :error="errors.email"
        />

        <FormField
          v-model="passwordField"
          v-bind="passwordProps"
          type="password"
          label="Password"
          autocomplete="new-password"
          hint="At least 8 characters."
          :error="errors.password"
        />

        <FormField
          v-model="confirmation"
          v-bind="confirmationProps"
          type="password"
          label="Repeat password"
          autocomplete="new-password"
          :error="errors.password_confirmation"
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
          :rows="3"
          placeholder="What you do, or what you usually need help with."
          :error="errors.bio"
        />

        <AppButton type="submit" block :loading="isSubmitting">Create account</AppButton>
      </form>

      <p class="mt-6 text-center text-sm text-ink-soft">
        Already have an account?
        <RouterLink class="link font-semibold" :to="{ name: 'login', query: route.query }">Log in</RouterLink>
      </p>
    </div>
  </div>
</template>

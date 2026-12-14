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
import { safeRedirect } from '@/lib/routing'

type LoginFormValues = { email: string; password: string }

const route = useRoute()
const { router } = useRouteQuery()
const { login } = useSession()

const schema = toTypedSchema(
  z.object({
    email: z.string().trim().min(1, 'Enter your email').email('Enter a valid email address'),
    password: z.string().min(1, 'Enter your password'),
  }),
)

const { handleSubmit, errors, defineField, setErrors, isSubmitting } = useForm<LoginFormValues, LoginFormValues>({
  validationSchema: schema,
  initialValues: { email: '', password: '' },
})

const [emailField, emailProps] = defineField('email')
const [passwordField, passwordProps] = defineField('password')

const formError = ref<string | null>(null)

const onSubmit = handleSubmit(async (values) => {
  formError.value = null
  try {
    await login(values)
    await router.replace(safeRedirect(queryString(route.query.redirect), { name: 'home' }))
  } catch (error) {
    const fieldErrors = toFieldErrors(error)
    if (fieldErrors) setErrors(fieldErrors)
    else formError.value = errorMessage(error)
  }
})

// В режиме разработки подсказываем демо-аккаунты из сидеров бэкенда.
const showDemoHint = import.meta.env.DEV
const DEMO_ACCOUNTS = [
  { email: 'ana@example.com', note: 'posts requests in Lisbon' },
  { email: 'joao@example.com', note: 'plumber in Porto' },
]

function fillDemo(email: string): void {
  emailField.value = email
  passwordField.value = 'password123'
}
</script>

<template>
  <div class="container-page flex justify-center py-14 sm:py-20">
    <div class="w-full max-w-md">
      <h1 class="display text-4xl">Log in</h1>
      <p class="mt-2 text-ink-soft">Welcome back.</p>

      <form class="card mt-8 flex flex-col gap-5 p-6" novalidate @submit.prevent="onSubmit">
        <AppAlert v-if="formError" tone="error">{{ formError }}</AppAlert>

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
          autocomplete="current-password"
          :error="errors.password"
        />

        <AppButton type="submit" block :loading="isSubmitting">Log in</AppButton>
      </form>

      <p class="mt-6 text-center text-sm text-ink-soft">
        New to Servio?
        <RouterLink class="link font-semibold" :to="{ name: 'register', query: route.query }">Sign up</RouterLink>
      </p>

      <aside v-if="showDemoHint" class="card mt-8 p-4 text-sm text-ink-soft">
        <p class="font-semibold text-ink">Demo accounts, password `password123`</p>
        <ul class="mt-2 flex flex-col gap-1">
          <li v-for="account in DEMO_ACCOUNTS" :key="account.email">
            <button type="button" class="link" @click="fillDemo(account.email)">{{ account.email }}</button>
            <span>, {{ account.note }}</span>
          </li>
        </ul>
      </aside>
    </div>
  </div>
</template>

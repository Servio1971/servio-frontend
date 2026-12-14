import { VueQueryPlugin } from '@tanstack/vue-query'
import { createPinia } from 'pinia'
import { createApp } from 'vue'
import '@fontsource-variable/archivo/wdth.css'
import '@/assets/main.css'
import App from './App.vue'
import { createAppRouter } from './router'
import { useAuthStore } from './stores/auth'
import { createQueryClient, dropPrivateQueries } from '@/lib/query/client'

const pinia = createPinia()
const router = createAppRouter(pinia)

const queryClient = createQueryClient({
  onUnauthorized: () => {
    // Сессия недействительна: забываем токен и всё, что было получено с ним.
    useAuthStore(pinia).setToken(null)
    dropPrivateQueries(queryClient)

    const current = router.currentRoute.value
    if (current.meta.requiresAuth) {
      void router.push({ name: 'login', query: { redirect: current.fullPath } })
    }
  },
})

createApp(App).use(pinia).use(router).use(VueQueryPlugin, { queryClient }).mount('#app')

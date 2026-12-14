<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { LogOut, Menu, Plus, X } from 'lucide-vue-next'
import AppButton from '@/components/ui/AppButton.vue'
import BrandMark from '@/components/ui/BrandMark.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import { useDismissable } from '@/composables/useDismissable'
import { useSession } from '@/composables/useSession'
import { cn } from '@/lib/utils'

const route = useRoute()
const router = useRouter()
const { user, isLoading, logout } = useSession()

const mobileNav = ref<HTMLElement | null>(null)
const userMenu = ref<HTMLElement | null>(null)
const { open: mobileOpen } = useDismissable(mobileNav)
const { open: menuOpen } = useDismissable(userMenu)

// Меню закрывается при любом переходе, чтобы не висело над новой страницей.
watch(
  () => route.fullPath,
  () => {
    mobileOpen.value = false
    menuOpen.value = false
  },
)

const REQUEST_ROUTES = ['orders', 'order-create', 'order-detail', 'order-edit', 'my-orders']
const SERVICE_ROUTES = ['services', 'service-create', 'service-detail', 'service-edit', 'my-services']

const mainLinks = computed(() => [
  { label: 'Requests', to: { name: 'orders' }, active: REQUEST_ROUTES.includes(String(route.name)) },
  { label: 'Services', to: { name: 'services' }, active: SERVICE_ROUTES.includes(String(route.name)) },
])

const accountLinks = [
  { label: 'My requests', to: { name: 'my-orders' } },
  { label: 'My offers', to: { name: 'my-offers' } },
  { label: 'My services', to: { name: 'my-services' } },
]

const navClass = (active: boolean) =>
  cn(
    'rounded-md px-3 py-2 text-sm font-semibold transition-colors',
    active ? 'bg-brand-tint text-brand-active' : 'text-ink-soft hover:bg-sunken hover:text-ink',
  )

async function onLogout(): Promise<void> {
  menuOpen.value = false
  await logout()
  await router.push({ name: 'home' })
}
</script>

<template>
  <header class="relative z-20 border-b border-line bg-surface">
    <div class="container-page flex h-16 items-center justify-between gap-4">
      <RouterLink :to="{ name: 'home' }" class="flex items-center gap-2.5 rounded-md" aria-label="Servio, home">
        <BrandMark class="size-8" />
        <span class="display text-2xl">servio</span>
      </RouterLink>

      <nav class="hidden items-center gap-1 md:flex" aria-label="Main">
        <RouterLink
          v-for="link in mainLinks"
          :key="link.label"
          :to="link.to"
          :class="navClass(link.active)"
          :aria-current="link.active ? 'page' : undefined"
        >
          {{ link.label }}
        </RouterLink>
      </nav>

      <div class="hidden items-center gap-2 md:flex">
        <AppButton size="sm" variant="secondary" :to="{ name: 'order-create' }">
          <Plus class="size-4" aria-hidden="true" />
          Post a request
        </AppButton>

        <div v-if="isLoading" class="size-9 animate-pulse rounded-full bg-sunken" aria-hidden="true" />

        <div v-else-if="user" ref="userMenu" class="relative">
          <button
            type="button"
            class="flex items-center gap-2 rounded-full border border-line py-1 pr-3 pl-1 hover:border-line-strong"
            :aria-expanded="menuOpen"
            aria-haspopup="menu"
            @click="menuOpen = !menuOpen"
          >
            <UserAvatar :name="user.name" size="sm" />
            <span class="max-w-32 truncate text-sm font-semibold">{{ user.name }}</span>
          </button>

          <div
            v-if="menuOpen"
            role="menu"
            class="absolute top-full right-0 mt-2 w-60 rounded-lg border border-line bg-surface p-1.5 shadow-lg"
          >
            <RouterLink
              role="menuitem"
              class="menu-item"
              :to="{ name: 'user-detail', params: { id: user.id } }"
            >
              Public profile
            </RouterLink>
            <RouterLink role="menuitem" class="menu-item" :to="{ name: 'profile-settings' }">
              Profile settings
            </RouterLink>
            <hr class="my-1.5 border-line" />
            <RouterLink v-for="link in accountLinks" :key="link.label" role="menuitem" class="menu-item" :to="link.to">
              {{ link.label }}
            </RouterLink>
            <button role="menuitem" type="button" class="menu-item" @click="onLogout">
              <LogOut class="size-4" aria-hidden="true" />
              Log out
            </button>
          </div>
        </div>

        <template v-else>
          <AppButton variant="ghost" :to="{ name: 'login' }">Log in</AppButton>
          <AppButton :to="{ name: 'register' }">Sign up</AppButton>
        </template>
      </div>

      <div ref="mobileNav" class="md:hidden">
        <button
          type="button"
          class="inline-flex size-10 items-center justify-center rounded-md hover:bg-sunken"
          :aria-expanded="mobileOpen"
          aria-controls="mobile-nav"
          :aria-label="mobileOpen ? 'Close menu' : 'Open menu'"
          @click="mobileOpen = !mobileOpen"
        >
          <X v-if="mobileOpen" class="size-5" aria-hidden="true" />
          <Menu v-else class="size-5" aria-hidden="true" />
        </button>

        <div
          v-if="mobileOpen"
          id="mobile-nav"
          class="absolute inset-x-0 top-full flex flex-col gap-1 border-t border-line bg-surface p-4 shadow-lg"
        >
          <RouterLink
            v-for="link in mainLinks"
            :key="link.label"
            :to="link.to"
            :class="navClass(link.active)"
            :aria-current="link.active ? 'page' : undefined"
          >
            {{ link.label }}
          </RouterLink>

          <hr class="my-2 border-line" />

          <template v-if="user">
            <RouterLink v-for="link in accountLinks" :key="link.label" :to="link.to" :class="navClass(false)">
              {{ link.label }}
            </RouterLink>
            <RouterLink :to="{ name: 'profile-settings' }" :class="navClass(false)">Profile settings</RouterLink>
            <button type="button" :class="navClass(false)" @click="onLogout">Log out</button>
          </template>
          <template v-else>
            <RouterLink :to="{ name: 'login' }" :class="navClass(false)">Log in</RouterLink>
            <RouterLink :to="{ name: 'register' }" :class="navClass(false)">Sign up</RouterLink>
          </template>

          <AppButton class="mt-2" :to="{ name: 'order-create' }">
            <Plus class="size-4" aria-hidden="true" />
            Post a request
          </AppButton>
        </div>
      </div>
    </div>
  </header>
</template>

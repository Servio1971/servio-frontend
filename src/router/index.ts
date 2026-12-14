import { createRouter, createWebHistory } from 'vue-router'
import type { Pinia } from 'pinia'
import type { RouteRecordRaw, Router } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import HomeView from '@/views/HomeView.vue'

declare module 'vue-router' {
  interface RouteMeta {
    /** Заголовок страницы для вкладки браузера. */
    title?: string
    /** Страница только для вошедших; иначе редирект на вход с `redirect`. */
    requiresAuth?: boolean
    /** Страница для гостей; вошедших отправляет на главную. */
    guestOnly?: boolean
  }
}

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
    meta: { title: 'local services marketplace' },
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/auth/LoginView.vue'),
    meta: { title: 'Log in', guestOnly: true },
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('@/views/auth/RegisterView.vue'),
    meta: { title: 'Sign up', guestOnly: true },
  },
  {
    path: '/orders',
    name: 'orders',
    component: () => import('@/views/orders/OrderListView.vue'),
    meta: { title: 'Requests' },
  },
  {
    path: '/orders/new',
    name: 'order-create',
    component: () => import('@/views/orders/OrderCreateView.vue'),
    meta: { title: 'Post a request', requiresAuth: true },
  },
  {
    path: '/orders/:id',
    name: 'order-detail',
    component: () => import('@/views/orders/OrderDetailView.vue'),
    props: true,
    meta: { title: 'Request' },
  },
  {
    path: '/orders/:id/edit',
    name: 'order-edit',
    component: () => import('@/views/orders/OrderEditView.vue'),
    props: true,
    meta: { title: 'Edit request', requiresAuth: true },
  },
  {
    path: '/services',
    name: 'services',
    component: () => import('@/views/services/ServiceListView.vue'),
    meta: { title: 'Services' },
  },
  {
    path: '/services/new',
    name: 'service-create',
    component: () => import('@/views/services/ServiceCreateView.vue'),
    meta: { title: 'List a service', requiresAuth: true },
  },
  {
    path: '/services/:id',
    name: 'service-detail',
    component: () => import('@/views/services/ServiceDetailView.vue'),
    props: true,
    meta: { title: 'Service' },
  },
  {
    path: '/services/:id/edit',
    name: 'service-edit',
    component: () => import('@/views/services/ServiceEditView.vue'),
    props: true,
    meta: { title: 'Edit service', requiresAuth: true },
  },
  {
    path: '/users/:id',
    name: 'user-detail',
    component: () => import('@/views/users/UserDetailView.vue'),
    props: true,
    meta: { title: 'Profile' },
  },
  {
    path: '/me/orders',
    name: 'my-orders',
    component: () => import('@/views/me/MyOrdersView.vue'),
    meta: { title: 'My requests', requiresAuth: true },
  },
  {
    path: '/me/responses',
    name: 'my-offers',
    component: () => import('@/views/me/MyOffersView.vue'),
    meta: { title: 'My offers', requiresAuth: true },
  },
  {
    path: '/me/services',
    name: 'my-services',
    component: () => import('@/views/me/MyServicesView.vue'),
    meta: { title: 'My services', requiresAuth: true },
  },
  {
    path: '/me/profile',
    name: 'profile-settings',
    component: () => import('@/views/me/ProfileSettingsView.vue'),
    meta: { title: 'Profile settings', requiresAuth: true },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { title: 'Page not found' },
  },
]

export function createAppRouter(pinia: Pinia): Router {
  const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes,
    scrollBehavior(_to, _from, savedPosition) {
      return savedPosition ?? { top: 0 }
    },
  })

  router.beforeEach((to) => {
    const auth = useAuthStore(pinia)

    if (to.meta.requiresAuth && !auth.isAuthenticated) {
      return { name: 'login', query: { redirect: to.fullPath } }
    }

    if (to.meta.guestOnly && auth.isAuthenticated) {
      return { name: 'home' }
    }
  })

  router.afterEach((to) => {
    document.title =
      to.name === 'home' ? `Servio, ${to.meta.title ?? 'local services marketplace'}` : `${to.meta.title ?? 'Servio'} – Servio`
  })

  return router
}

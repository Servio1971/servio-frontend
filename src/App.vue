<script setup lang="ts">
import AppFooter from '@/components/layout/AppFooter.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import ConfirmHost from '@/components/ui/ConfirmHost.vue'
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-ink focus:px-4 focus:py-2 focus:font-semibold focus:text-surface"
    >
      Skip to content
    </a>

    <AppHeader />

    <main id="main" class="flex-1">
      <RouterView />
    </main>

    <AppFooter />
    <ConfirmHost />
  </div>
</template>

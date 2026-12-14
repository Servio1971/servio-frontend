<template>
  <footer class="mt-16 border-t border-line bg-surface">
    <div
      class="container-page flex flex-col gap-4 py-8 text-sm text-ink-muted sm:flex-row sm:items-center sm:justify-between"
    >
      <div>
        <p class="display text-xl text-ink">servio</p>
        <p class="mt-1 max-w-md">A local services marketplace. Anyone can ask for a hand or lend one.</p>
      </div>

      <nav class="flex gap-5" aria-label="Footer">
        <RouterLink class="link" :to="{ name: 'orders' }">Requests</RouterLink>
        <RouterLink class="link" :to="{ name: 'services' }">Services</RouterLink>
      </nav>
    </div>
  </footer>
</template>

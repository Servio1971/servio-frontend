<script setup lang="ts">
import ProfileForm from '@/components/profile/ProfileForm.vue'
import SkeletonList from '@/components/ui/SkeletonList.vue'
import { useSession } from '@/composables/useSession'

const { user, isLoading } = useSession()
</script>

<template>
  <div class="container-page max-w-3xl py-10">
    <h1 class="display text-4xl">Profile settings</h1>
    <p class="mt-2 text-lg text-ink-soft">
      Your name, city and bio appear on your public profile. Your email stays private.
    </p>

    <div v-if="isLoading || !user" class="mt-8">
      <SkeletonList :rows="2" />
      <p class="mt-3 text-sm text-ink-muted">Loading your profile…</p>
    </div>

    <ProfileForm v-else :user="user" class="mt-8" />
  </div>
</template>

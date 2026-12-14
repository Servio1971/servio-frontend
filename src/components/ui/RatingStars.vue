<script setup lang="ts">
import { computed } from 'vue'
import { Star, StarHalf } from 'lucide-vue-next'
import { cn } from '@/lib/utils'

const props = withDefaults(defineProps<{ rating: number | null | undefined; size?: 'sm' | 'md' | 'lg' }>(), {
  size: 'sm',
})

const SIZES = { sm: 'size-3.5', md: 'size-5', lg: 'size-6' } as const

type StarKind = 'full' | 'half' | 'empty'

const stars = computed<StarKind[]>(() =>
  Array.from({ length: 5 }, (_, index) => {
    const value = (props.rating ?? 0) - index
    return value >= 0.75 ? 'full' : value >= 0.25 ? 'half' : 'empty'
  }),
)

const filled = 'fill-hivis-deep text-hivis-deep'
const empty = 'text-line-strong'
</script>

<template>
  <span
    class="inline-flex items-center gap-0.5"
    role="img"
    :aria-label="rating == null ? 'No rating yet' : `Rated ${rating} out of 5`"
  >
    <template v-for="(star, index) in stars" :key="index">
      <StarHalf v-if="star === 'half'" :class="cn(SIZES[size], filled)" aria-hidden="true" />
      <Star v-else :class="cn(SIZES[size], star === 'full' ? filled : empty)" aria-hidden="true" />
    </template>
  </span>
</template>

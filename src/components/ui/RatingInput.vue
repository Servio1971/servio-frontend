<script setup lang="ts">
import { computed, ref } from 'vue'
import { Star } from 'lucide-vue-next'
import { cn } from '@/lib/utils'

/** Выбранная оценка (1–5). */
const model = defineModel<number>({ required: true })

const LABELS = ['Poor', 'Fair', 'Good', 'Very good', 'Excellent'] as const

const hovered = ref<number | null>(null)
/** Какую оценку подсвечивать: наведённую или выбранную. */
const active = computed(() => hovered.value ?? model.value)

const stars = computed(() => LABELS.map((label, index) => ({ value: index + 1, label })))
</script>

<template>
  <div class="flex flex-wrap items-center gap-4" @mouseleave="hovered = null">
    <div class="flex items-center gap-1">
      <label
        v-for="star in stars"
        :key="star.value"
        class="cursor-pointer rounded-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink"
      >
        <input
          v-model="model"
          type="radio"
          name="rating"
          :value="star.value"
          class="sr-only"
          :aria-label="`${star.value} out of 5, ${star.label}`"
        />
        <Star
          :class="
            cn(
              'size-7 transition-colors',
              star.value <= active ? 'fill-hivis-deep text-hivis-deep' : 'text-line-strong hover:text-hivis-deep',
            )
          "
          aria-hidden="true"
        />
      </label>
    </div>
    <span class="text-sm text-ink-soft" aria-live="polite">
      {{ active ? LABELS[active - 1] : 'Pick a rating' }}
    </span>
  </div>
</template>

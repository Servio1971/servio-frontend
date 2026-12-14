<script setup lang="ts">
import { computed } from 'vue'
import { LoaderCircle } from 'lucide-vue-next'
import type { RouteLocationRaw } from 'vue-router'
import { cn } from '@/lib/utils'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'hivis' | 'inverse'
type Size = 'sm' | 'md' | 'lg'

const props = withDefaults(
  defineProps<{
    variant?: Variant
    size?: Size
    type?: 'button' | 'submit' | 'reset'
    loading?: boolean
    disabled?: boolean
    block?: boolean
    /** Внутренняя ссылка: кнопка становится `RouterLink`. */
    to?: RouteLocationRaw
  }>(),
  {
    variant: 'primary',
    size: 'md',
    type: 'button',
    loading: false,
    disabled: false,
    block: false,
    to: undefined,
  },
)

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-brand text-surface hover:bg-brand-hover active:bg-brand-active',
  secondary: 'border border-line-strong bg-surface text-ink hover:bg-sunken',
  ghost: 'text-brand hover:bg-brand-tint',
  danger: 'border border-danger-line bg-surface text-danger hover:bg-danger-tint',
  hivis: 'bg-hivis text-ink hover:bg-hivis-deep',
  inverse: 'bg-surface text-brand hover:bg-brand-tint',
}

const SIZES: Record<Size, string> = {
  sm: 'h-8 gap-1.5 px-3 text-sm',
  md: 'h-10 gap-2 px-4 text-base',
  lg: 'h-12 gap-2 px-6 text-lg',
}

const classes = computed(() =>
  cn(
    'inline-flex items-center justify-center rounded-md font-semibold whitespace-nowrap transition-colors duration-150 select-none',
    'disabled:pointer-events-none disabled:opacity-55 aria-busy:pointer-events-none',
    VARIANTS[props.variant],
    SIZES[props.size],
    props.block && 'w-full',
  ),
)
</script>

<template>
  <RouterLink v-if="to" :to="to" :class="classes">
    <LoaderCircle v-if="loading" class="size-4 animate-spin" aria-hidden="true" />
    <slot />
  </RouterLink>

  <button v-else :type="type" :class="classes" :disabled="disabled || loading" :aria-busy="loading || undefined">
    <LoaderCircle v-if="loading" class="size-4 animate-spin" aria-hidden="true" />
    <slot />
  </button>
</template>

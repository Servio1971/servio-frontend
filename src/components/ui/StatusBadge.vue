<script setup lang="ts">
import { computed } from 'vue'
import AppBadge from '@/components/ui/AppBadge.vue'
import type { OrderStatus, ResponseStatus } from '@/lib/api/types'
import { ORDER_STATUS_META, RESPONSE_STATUS_META } from '@/lib/status'

const props = withDefaults(defineProps<{ status: OrderStatus | ResponseStatus; kind?: 'order' | 'response' }>(), {
  kind: 'order',
})

const meta = computed(() =>
  props.kind === 'response'
    ? (RESPONSE_STATUS_META[props.status as ResponseStatus] ?? { label: props.status, tone: 'neutral' as const })
    : (ORDER_STATUS_META[props.status as OrderStatus] ?? { label: props.status, tone: 'neutral' as const }),
)
</script>

<template>
  <AppBadge :tone="meta.tone">{{ meta.label }}</AppBadge>
</template>

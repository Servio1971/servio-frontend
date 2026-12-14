<script setup lang="ts">
import { useId } from 'vue'
import { computed } from 'vue'

// Слушатели vee-validate (onBlur, onInput…) приходят через $attrs и должны попасть на поле ввода.
defineOptions({ inheritAttrs: false })

type FieldType = 'text' | 'email' | 'password' | 'number' | 'textarea' | 'select'

const props = withDefaults(
  defineProps<{
    label: string
    type?: FieldType
    modelValue?: string | number | null
    error?: string
    hint?: string
    optional?: boolean
    placeholder?: string
    autocomplete?: string
    disabled?: boolean
    rows?: number
  }>(),
  {
    type: 'text',
    modelValue: '',
    error: undefined,
    hint: undefined,
    optional: false,
    placeholder: undefined,
    autocomplete: undefined,
    disabled: false,
    rows: 5,
  },
)

const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const id = useId()
const errorId = `${id}-error`
const hintId = `${id}-hint`

const hasError = computed(() => Boolean(props.error))
const describedBy = computed(() => (hasError.value ? errorId : props.hint ? hintId : undefined))
const controlClass = computed(() => ['field', hasError.value && 'field-error'])

function onInput(event: Event): void {
  const target = event.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
  emit('update:modelValue', target.value)
}
</script>

<template>
  <div class="flex min-w-0 flex-col gap-1.5">
    <label :for="id" class="text-sm font-semibold text-ink">
      {{ label }}
      <span v-if="optional" class="font-normal text-ink-muted">(optional)</span>
    </label>

    <textarea
      v-if="type === 'textarea'"
      :id="id"
      v-bind="$attrs"
      :value="modelValue ?? ''"
      :class="controlClass"
      :rows="rows"
      :placeholder="placeholder"
      :autocomplete="autocomplete"
      :disabled="disabled"
      :aria-invalid="hasError || undefined"
      :aria-describedby="describedBy"
      @input="onInput"
    />

    <select
      v-else-if="type === 'select'"
      :id="id"
      v-bind="$attrs"
      :value="modelValue ?? ''"
      :class="controlClass"
      :disabled="disabled"
      :aria-invalid="hasError || undefined"
      :aria-describedby="describedBy"
      @change="onInput"
    >
      <slot />
    </select>

    <input
      v-else
      :id="id"
      v-bind="$attrs"
      :type="type"
      :value="modelValue ?? ''"
      :class="controlClass"
      :placeholder="placeholder"
      :autocomplete="autocomplete"
      :disabled="disabled"
      :aria-invalid="hasError || undefined"
      :aria-describedby="describedBy"
      @input="onInput"
    />

    <p v-if="error" :id="errorId" class="text-sm text-danger">{{ error }}</p>
    <p v-else-if="hint" :id="hintId" class="text-sm text-ink-muted">{{ hint }}</p>
  </div>
</template>

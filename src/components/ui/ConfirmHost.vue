<script setup lang="ts">
import { ref, watch } from 'vue'
import AppButton from '@/components/ui/AppButton.vue'
import { confirmState, resolveConfirm } from '@/lib/confirm'

const dialog = ref<HTMLDialogElement | null>(null)

watch(
  () => confirmState.options !== null,
  (open) => {
    const element = dialog.value
    if (!element) return

    if (open && !element.open) element.showModal()
    else if (!open && element.open) element.close()
  },
)

function onBackdropClick(event: MouseEvent): void {
  // У `<dialog>` клик по подложке приходит с target === самому диалогу.
  if (event.target === dialog.value) resolveConfirm(false)
}
</script>

<template>
  <dialog
    ref="dialog"
    class="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-line bg-surface p-0 text-ink shadow-xl backdrop:bg-ink/50 open:flex open:flex-col"
    aria-labelledby="confirm-title"
    @cancel.prevent="resolveConfirm(false)"
    @close="resolveConfirm(false)"
    @click="onBackdropClick"
  >
    <div v-if="confirmState.options" class="flex flex-col gap-4 p-6">
      <h2 id="confirm-title" class="text-xl font-bold">{{ confirmState.options.title }}</h2>
      <p class="text-ink-soft">{{ confirmState.options.message }}</p>

      <div class="flex flex-wrap justify-end gap-3">
        <AppButton variant="secondary" @click="resolveConfirm(false)">
          {{ confirmState.options.cancelLabel ?? 'Cancel' }}
        </AppButton>
        <AppButton
          :variant="confirmState.options.tone === 'danger' ? 'danger' : 'primary'"
          @click="resolveConfirm(true)"
        >
          {{ confirmState.options.confirmLabel ?? 'Confirm' }}
        </AppButton>
      </div>
    </div>
  </dialog>
</template>

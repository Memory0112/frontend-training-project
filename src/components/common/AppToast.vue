<script setup>
import { onMounted, onBeforeUnmount, shallowRef } from 'vue'
import { useToastStore } from '@/stores/toastStore.js'
const toast = useToastStore()
// Keep notifications visible above a native modal dialog as well as ordinary pages.
const target = shallowRef('body')
let observer
function updateTarget() {
  const dialogs = Array.from(document.querySelectorAll('dialog[open]'))
  target.value = dialogs.at(-1) || 'body'
}
onMounted(() => {
  updateTarget()
  observer = new MutationObserver(updateTarget)
  observer.observe(document.body, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['open'],
  })
})
onBeforeUnmount(() => {
  observer?.disconnect()
  toast.dismiss()
})
</script>

<template>
  <Teleport :to="target">
    <div class="toast-anchor" aria-live="polite" aria-atomic="true">
      <Transition name="toast">
        <div
          v-if="toast.current"
          :key="toast.current.id"
          class="app-toast"
          :class="toast.current.type"
        >
          <span class="toast-icon" aria-hidden="true">{{
            toast.current.type === 'error' ? '!' : '✓'
          }}</span>
          <span>{{ toast.current.message }}</span>
        </div>
      </Transition>
    </div>
  </Teleport>
</template>

<style scoped>
.toast-anchor {
  position: fixed;
  top: max(18px, env(safe-area-inset-top));
  left: 50%;
  transform: translateX(-50%);
  z-index: 1000;
  width: max-content;
  max-width: calc(100vw - 28px);
  pointer-events: none;
}
.app-toast {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 11px 18px;
  border-radius: 9px;
  border: 1px solid var(--line);
  background: var(--color-background);
  color: var(--color-heading);
  box-shadow: 0 5px 22px #15101d26;
  font-size: 14px;
  font-weight: 550;
  overflow-wrap: anywhere;
}
.toast-icon {
  flex: none;
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  color: var(--theme-success, #18784c);
  background: var(--theme-success-soft, #e4f5eb);
  font-weight: 700;
}
.error .toast-icon {
  color: var(--theme-danger, #b42318);
  background: var(--theme-danger-soft, #fbe8e5);
}
.toast-enter-active,
.toast-leave-active {
  transition:
    opacity 0.16s ease,
    transform 0.2s ease;
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.98);
}
.toast-leave-active {
  position: absolute;
  width: 100%;
  top: 0;
}
@media (prefers-reduced-motion: reduce) {
  .toast-enter-active,
  .toast-leave-active {
    transition: none;
  }
}
</style>

import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useToastStore = defineStore('toast', () => {
  const current = ref(null)
  let timer
  let sequence = 0
  function dismiss() {
    clearTimeout(timer)
    current.value = null
  }
  function show(message, type = 'success') {
    if (!message) return
    clearTimeout(timer)
    current.value = { id: ++sequence, message, type }
    timer = setTimeout(dismiss, type === 'error' ? 2600 : 1800)
  }
  const success = (message) => show(message)
  const error = (message) => show(message, 'error')
  return { current, dismiss, success, error }
})

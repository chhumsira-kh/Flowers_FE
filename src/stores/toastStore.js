import { defineStore } from 'pinia'
import { ref } from 'vue'
export const useToastStore = defineStore('toast', () => {
  const message = ref('')
  const type = ref('success')
  let timer
  function show(text, tone = 'success') {
    message.value = text; type.value = tone
    clearTimeout(timer); timer = setTimeout(() => { message.value = '' }, 2400)
  }
  return { message, type, show }
})
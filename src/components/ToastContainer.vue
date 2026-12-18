<script setup>
import { CheckCircle2, Info } from 'lucide-vue-next'
import { useToastStore } from '../stores/toastStore'
const toast = useToastStore()
</script>
<template>
  <Transition enter-active-class="transition duration-200" enter-from-class="opacity-0 translate-y-3" leave-active-class="transition duration-200" leave-to-class="opacity-0 translate-y-3">
    <div v-if="toast.message" class="fixed bottom-24 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-[#34452b] px-5 py-3 text-sm font-medium text-white shadow-xl md:bottom-8">
      <CheckCircle2 v-if="toast.type === 'success'" :size="17" /><Info v-else :size="17" />{{ toast.message }}
    </div>
  </Transition>
</template>
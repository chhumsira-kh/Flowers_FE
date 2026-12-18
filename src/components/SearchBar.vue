<script setup>
import { Search, X } from 'lucide-vue-next'
defineProps({ modelValue: { type: String, default: '' } })
defineEmits(['update:modelValue'])
</script>
<template>
  <div class="flex items-center gap-3 rounded-2xl border border-[#e9e9df] bg-white px-4 py-3 md:hidden">
    <Search :size="18" class="text-flora-green" />
    <input :value="modelValue" @input="$emit('update:modelValue', $event.target.value)" placeholder="Search your favorite flowers..." class="w-full bg-transparent text-sm outline-none placeholder:text-[#a3a69c]" />
    <button v-if="modelValue" @click="$emit('update:modelValue', '')" aria-label="Clear search"><X :size="17" /></button>
  </div>
</template>
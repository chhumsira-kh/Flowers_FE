<script setup>
import { FolderTree } from 'lucide-vue-next'
defineProps({ category: { type: Object, required: true }, active: Boolean })
defineEmits(['select'])
</script>
<template>
  <button @click="$emit('select', category.key)" class="group flex min-w-[104px] flex-col items-center gap-2 rounded-2xl p-2 transition hover:-translate-y-1">
    <span class="grid h-[82px] w-[82px] place-items-center overflow-hidden rounded-[26px] border-2 p-1 transition" :class="active ? 'border-flora-green bg-flora-light' : 'border-transparent bg-white'">
      <img v-if="category.image" :src="category.image" :alt="category.name" class="h-full w-full rounded-[21px] object-cover transition group-hover:scale-105" />
      <FolderTree v-else :size="28" class="text-flora-green" />
    </span>
    <span class="text-xs font-semibold" :class="active ? 'text-flora-dark' : 'text-[#777c70]'">{{ category.name }}</span>
  </button>
</template>
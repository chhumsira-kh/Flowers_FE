<script setup>
defineProps({ category: { type: Object, required: true }, active: Boolean })
defineEmits(['select'])
</script>
<template>
  <button @click="$emit('select', category.key)" class="group flex min-w-[104px] flex-col items-center gap-2 rounded-2xl p-2 transition hover:-translate-y-1">
    <span class="h-[82px] w-[82px] overflow-hidden rounded-[26px] border-2 p-1 transition" :class="active ? 'border-flora-green bg-flora-light' : 'border-transparent bg-white'">
      <img :src="category.image" :alt="category.name" class="h-full w-full rounded-[21px] object-cover transition group-hover:scale-105" />
    </span>
    <span class="text-xs font-semibold" :class="active ? 'text-flora-dark' : 'text-[#777c70]'">{{ category.name }}</span>
  </button>
</template>
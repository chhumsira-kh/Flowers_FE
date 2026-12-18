<script setup>
import ProductCard from './ProductCard.vue'
defineProps({ products: { type: Array, default: () => [] }, title: { type: String, default: 'You may also like' } })
</script>
<template>
  <section v-if="products.length" class="mt-10">
    <div class="mb-4 flex items-center justify-between"><h2 class="serif text-2xl font-semibold">{{ title }}</h2><span class="text-xs text-[#89917e]">Swipe to explore</span></div>
    <div class="no-scrollbar grid grid-flow-col auto-cols-[minmax(155px,1fr)] grid-rows-1 gap-4 overflow-x-auto pb-3 sm:auto-cols-[190px]">
      <ProductCard v-for="product in products" :key="product.id" :product="product" />
    </div>
  </section>
</template>
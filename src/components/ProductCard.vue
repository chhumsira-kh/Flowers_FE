<script setup>
import { Heart, Plus } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import { useCartStore } from '../stores/cartStore'
import { useFavoriteStore } from '../stores/favoriteStore'
const props = defineProps({ product: { type: Object, required: true } })
const router = useRouter()
const cart = useCartStore()
const favorites = useFavoriteStore()
</script>
<template>
  <article class="product-card min-w-0">
    <div class="relative cursor-pointer overflow-hidden rounded-[22px] bg-[#eeeee6]" @click="router.push(`/product/${product.id}`)">
      <img :src="product.image" :alt="product.name" class="product-image aspect-[.92] w-full object-cover" loading="lazy" />
      <span v-if="product.tag" class="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-flora-dark">{{ product.tag }}</span>
      <button @click.stop="favorites.toggle(product)" :aria-label="favorites.isFavorite(product.id) ? 'Remove favorite' : 'Add favorite'" class="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-flora-dark shadow-sm transition hover:scale-105">
        <Heart :size="17" :fill="favorites.isFavorite(product.id) ? '#81965F' : 'none'" :class="favorites.isFavorite(product.id) ? 'text-flora-green' : ''" />
      </button>
    </div>
    <div class="flex items-center justify-between gap-2 px-1 pt-3">
      <div class="min-w-0 cursor-pointer" @click="router.push(`/product/${product.id}`)">
        <h3 class="truncate text-sm font-semibold text-[#30352b]">{{ product.name }}</h3>
        <p class="mt-1 text-sm font-bold text-flora-dark">${{ product.price.toFixed(2) }}</p>
      </div>
      <button @click="cart.add(product)" class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-flora-light text-flora-dark transition hover:bg-flora-green hover:text-white" aria-label="Add to cart"><Plus :size="18" /></button>
    </div>
  </article>
</template>
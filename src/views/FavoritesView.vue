<script setup>
import { computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { Heart, ShoppingBag } from 'lucide-vue-next'
import { useFavoriteStore } from '../stores/favoriteStore'
import { useProductStore } from '../stores/productStore'
import ProductCard from '../components/ProductCard.vue'
const { t } = useI18n()
const favorites = useFavoriteStore()
const products = useProductStore()
const saved = computed(() => products.items.filter(p => favorites.ids.includes(p.id)))
onMounted(() => { products.fetchProducts() })
</script>
<template>
  <div>
    <p class="text-[10px] font-bold uppercase tracking-[.2em] text-flora-green">{{ t('favorites.eyebrow') }}</p>
    <h1 class="serif mt-1 text-3xl font-semibold">{{ t('favorites.title') }} <span class="text-lg font-sans text-[#9a9e92]">({{ saved.length }})</span></h1>
    <div v-if="saved.length" class="mt-7 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4">
      <ProductCard v-for="product in saved" :key="product.id" :product="product" />
    </div>
    <div v-else class="mt-8 rounded-[28px] bg-white px-6 py-16 text-center soft-shadow">
      <span class="mx-auto grid h-16 w-16 place-items-center rounded-full bg-flora-light text-flora-green"><Heart :size="28" /></span>
      <h2 class="serif mt-5 text-2xl font-semibold">{{ t('favorites.emptyTitle') }}</h2>
      <p class="mx-auto mt-2 max-w-xs text-sm leading-6 text-[#858a7e]">{{ t('favorites.emptyDesc') }}</p>
      <RouterLink to="/" class="mt-6 inline-flex items-center gap-2 rounded-full bg-flora-dark px-6 py-3 text-sm font-semibold text-white"><ShoppingBag :size="16" />{{ t('favorites.exploreFlowers') }}</RouterLink>
    </div>
  </div>
</template>
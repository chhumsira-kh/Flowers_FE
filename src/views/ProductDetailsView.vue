<script setup>
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, Heart, ShoppingBag, Truck, ShieldCheck } from 'lucide-vue-next'
import { useProductStore } from '../stores/productStore'
import { useFavoriteStore } from '../stores/favoriteStore'
import { useCartStore } from '../stores/cartStore'
import ProductCarousel from '../components/ProductCarousel.vue'
const route = useRoute(), router = useRouter()
const products = useProductStore(), favorites = useFavoriteStore(), cart = useCartStore()
const product = computed(() => products.getById(route.params.id))
const similar = computed(() => products.items.filter(p => String(p.id) !== String(product.value?.id)).slice(0, 6))
watch(() => route.params.id, (id) => {
  products.fetchProductById(id)
  if (!products.loaded) products.fetchProducts()
}, { immediate: true })
</script>
<template>
  <div v-if="product">
    <button @click="router.back()" class="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-[#777e70] hover:text-flora-dark"><ArrowLeft :size="17" />Back to shopping</button>
    <div class="grid gap-8 md:grid-cols-2 md:gap-12">
      <div class="overflow-hidden rounded-[30px] bg-[#eeeee6]"><img :src="product.image" :alt="product.name" class="aspect-[1/1] w-full object-cover md:aspect-[.95]" /></div>
      <div class="flex flex-col justify-center py-2">
        <span class="w-fit rounded-full bg-flora-light px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-flora-dark">{{ product.category }}</span>
        <h1 class="serif mt-4 text-4xl font-semibold sm:text-5xl">{{ product.name }}</h1>
        <p class="mt-3 text-2xl font-semibold text-flora-dark">${{ product.price.toFixed(2) }}</p>
        <p class="mt-6 max-w-lg text-sm leading-7 text-[#777c71]">{{ product.description }}</p>
        <div class="my-7 space-y-3 border-y border-[#e8e8df] py-5 text-sm text-[#6d7565]"><div class="flex items-center gap-3"><Truck :size="18" class="text-flora-green" />Freshly arranged before delivery</div><div class="flex items-center gap-3"><ShieldCheck :size="18" class="text-flora-green" />Carefully packed with love</div></div>
        <div class="flex flex-wrap gap-3">
          <button @click="cart.add(product)" class="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-flora-dark px-6 py-4 text-sm font-semibold text-white transition hover:bg-flora-green"><ShoppingBag :size="17" />Add to cart</button>
          <button @click="favorites.toggle(product)" class="grid h-[52px] w-[54px] place-items-center rounded-full border border-[#dfe3d7] bg-white text-flora-dark hover:bg-flora-light" aria-label="Toggle favorite"><Heart :fill="favorites.isFavorite(product.id) ? '#81965F' : 'none'" :size="20" /></button>
        </div>
      </div>
    </div>
    <ProductCarousel :products="similar" title="You may also like" />
  </div>
  <div v-else-if="products.detailLoading" class="py-20 text-center text-sm text-[#858a7e]">Loading flower details...</div>
  <div v-else class="py-20 text-center"><h2 class="serif text-2xl">We couldn't find that flower.</h2><p v-if="products.error" class="mt-2 text-sm text-[#a66f70]">{{ products.error }}</p><RouterLink to="/" class="mt-4 inline-block text-flora-green">Back to home</RouterLink></div>
</template>
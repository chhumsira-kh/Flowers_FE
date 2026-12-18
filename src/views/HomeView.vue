<script setup>
import { computed, onMounted } from 'vue'
import { useAuthStore } from '../stores/authStore'
import { useProductStore } from '../stores/productStore'
import { categories } from '../data/products'
import SearchBar from '../components/SearchBar.vue'
import PromoBanner from '../components/PromoBanner.vue'
import CategoryCard from '../components/CategoryCard.vue'
import ProductCard from '../components/ProductCard.vue'
const auth = useAuthStore()
const store = useProductStore()
const trending = computed(() => store.filteredProducts)
onMounted(() => { store.fetchProducts() })
function selectCategory(category) { store.setCategory(store.category === category ? 'All' : category) }
</script>
<template>
  <div class="space-y-8">
    <div v-if="auth.loading" class="rounded-2xl bg-flora-light/70 px-4 py-3 text-xs font-medium text-flora-dark">
      Connecting your Telegram account...
    </div>
    <div v-else-if="auth.isAuthenticated" class="flex items-center justify-between rounded-2xl bg-white px-4 py-3 text-xs soft-shadow">
      <span class="font-medium text-[#5f6557]">Welcome back, <strong class="text-flora-dark">{{ auth.fullName || auth.user.first_name }}</strong></span>
      <span class="rounded-full bg-flora-light px-2.5 py-1 text-[10px] font-semibold text-flora-green">Telegram connected</span>
    </div>
    <div v-else-if="auth.error && auth.isTelegram" class="flex items-center justify-between gap-3 rounded-2xl bg-[#fff5f3] px-4 py-3 text-xs text-[#a66f70]">
      <span>{{ auth.error }}</span>
      <button @click="auth.retryAuth()" class="shrink-0 font-semibold text-flora-dark underline">Retry</button>
    </div>
    <SearchBar v-model="store.query" />
    <PromoBanner />
    <section>
      <div class="mb-3 flex items-end justify-between"><div><p class="text-[10px] font-bold uppercase tracking-[.2em] text-flora-green">Find your favorite</p><h2 class="serif mt-1 text-2xl font-semibold">Shop by category</h2></div><button @click="store.setCategory('All')" class="text-xs font-semibold text-flora-green">View all</button></div>
      <div class="no-scrollbar -mx-2 flex gap-2 overflow-x-auto px-1 sm:justify-start">
        <CategoryCard v-for="category in categories" :key="category.key" :category="category" :active="store.category === category.key" @select="selectCategory" />
      </div>
    </section>
    <section id="trending">
      <div class="mb-4 flex items-end justify-between gap-3"><div><p class="text-[10px] font-bold uppercase tracking-[.2em] text-flora-green">Handpicked for you</p><h2 class="serif mt-1 text-2xl font-semibold">Trending products</h2></div><button v-if="store.category !== 'All'" @click="store.setCategory('All')" class="text-xs font-semibold text-flora-green">Clear filter</button></div>
      <p v-if="store.query || store.category !== 'All'" class="mb-4 text-xs text-[#8b9083]">{{ trending.length }} result(s) found</p>
      <div v-if="store.loading && !store.items.length" class="rounded-3xl bg-white px-6 py-14 text-center text-sm text-[#858a7e]">Loading flowers...</div>
      <div v-else-if="store.error && !store.items.length" class="rounded-3xl bg-[#fff5f3] px-6 py-14 text-center">
        <p class="serif text-xl text-[#a66f70]">Couldn't load products</p>
        <p class="mt-2 text-sm text-[#a66f70]">{{ store.error }}</p>
        <button @click="store.fetchProducts(true)" class="mt-4 text-sm font-semibold text-flora-dark underline">Retry</button>
      </div>
      <div v-else-if="trending.length" class="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
        <ProductCard v-for="product in trending" :key="product.id" :product="product" />
      </div>
      <div v-else class="rounded-3xl bg-white px-6 py-14 text-center"><p class="serif text-xl">No blooms found</p><p class="mt-2 text-sm text-[#888]">Try another search or category.</p><button @click="store.query = ''; store.setCategory('All')" class="mt-4 text-sm font-semibold text-flora-green">Clear filters</button></div>
    </section>
    <section class="rounded-3xl bg-[#f2e7e3] px-6 py-7 sm:flex sm:items-center sm:justify-between"><div><p class="text-[10px] font-bold uppercase tracking-[.18em] text-[#a56e71]">A thoughtful surprise</p><h2 class="serif mt-2 text-2xl font-semibold text-[#5d4440]">Flowers say it beautifully.</h2><p class="mt-2 text-sm text-[#806c67]">Send a little love to someone special today.</p></div><span class="serif mt-3 block text-5xl text-[#c18b8c] sm:mt-0">✿</span></section>
  </div>
</template>
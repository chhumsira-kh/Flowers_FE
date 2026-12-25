<script setup>
import { computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '../stores/authStore'
import { useProductStore } from '../stores/productStore'
import SearchBar from '../components/SearchBar.vue'
import PromoBanner from '../components/PromoBanner.vue'
import CategoryCard from '../components/CategoryCard.vue'
import ProductCard from '../components/ProductCard.vue'
const { t } = useI18n()
const auth = useAuthStore()
const store = useProductStore()
const trending = computed(() => store.filteredProducts)
onMounted(() => {
  store.fetchProducts()
  store.fetchCategories()
})
function selectCategory(category) { store.setCategory(store.category === category ? 'All' : category) }
</script>
<template>
  <div class="space-y-8">
    <div v-if="auth.loading" class="rounded-2xl bg-flora-light/70 px-4 py-3 text-xs font-medium text-flora-dark">
      {{ t('home.connecting') }}
    </div>
    <div v-else-if="auth.isAuthenticated" class="flex items-center justify-between rounded-2xl bg-white px-4 py-3 text-xs soft-shadow">
      <span class="font-medium text-[#5f6557]">{{ t('home.welcomeBack') }} <strong class="text-flora-dark">{{ auth.fullName || auth.user.first_name }}</strong></span>
      <span class="rounded-full bg-flora-light px-2.5 py-1 text-[10px] font-semibold text-flora-green">{{ t('home.telegramConnected') }}</span>
    </div>
    <div v-else-if="auth.error && auth.isTelegram" class="flex items-center justify-between gap-3 rounded-2xl bg-[#fff5f3] px-4 py-3 text-xs text-[#a66f70]">
      <span>{{ auth.error }}</span>
      <button @click="auth.retryAuth()" class="shrink-0 font-semibold text-flora-dark underline">{{ t('home.retry') }}</button>
    </div>
    <SearchBar v-model="store.query" />
    <PromoBanner />
    <section>
      <div class="mb-3 flex items-end justify-between"><div><p class="text-[10px] font-bold uppercase tracking-[.2em] text-flora-green">{{ t('home.categoryEyebrow') }}</p><h2 class="serif mt-1 text-2xl font-semibold">{{ t('home.categoryTitle') }}</h2></div><button @click="store.setCategory('All')" class="text-xs font-semibold text-flora-green">{{ t('home.viewAll') }}</button></div>
      <div v-if="store.categoriesLoading && !store.categories.length" class="flex gap-2 overflow-x-auto px-1">
        <div v-for="n in 3" :key="n" class="flex min-w-[104px] flex-col items-center gap-2 p-2">
          <div class="h-[82px] w-[82px] animate-pulse rounded-[26px] bg-white"></div>
          <div class="h-3 w-14 animate-pulse rounded bg-white"></div>
        </div>
      </div>
      <div v-else class="no-scrollbar -mx-2 flex gap-2 overflow-x-auto px-1 sm:justify-start">
        <CategoryCard v-for="category in store.categories" :key="category.key" :category="category" :active="store.category === category.key" @select="selectCategory" />
      </div>
    </section>
    <section id="trending">
      <div class="mb-4 flex items-end justify-between gap-3"><div><p class="text-[10px] font-bold uppercase tracking-[.2em] text-flora-green">{{ t('home.trendingEyebrow') }}</p><h2 class="serif mt-1 text-2xl font-semibold">{{ t('home.trendingTitle') }}</h2></div><button v-if="store.category !== 'All'" @click="store.setCategory('All')" class="text-xs font-semibold text-flora-green">{{ t('home.clearFilter') }}</button></div>
      <p v-if="store.query || store.category !== 'All'" class="mb-4 text-xs text-[#8b9083]">{{ t('home.resultsFound', { count: trending.length }) }}</p>
      <div v-if="store.loading && !store.items.length" class="rounded-3xl bg-white px-6 py-14 text-center text-sm text-[#858a7e]">{{ t('home.loading') }}</div>
      <div v-else-if="store.error && !store.items.length" class="rounded-3xl bg-[#fff5f3] px-6 py-14 text-center">
        <p class="serif text-xl text-[#a66f70]">{{ t('home.loadError') }}</p>
        <p class="mt-2 text-sm text-[#a66f70]">{{ store.error }}</p>
        <button @click="store.fetchProducts(true)" class="mt-4 text-sm font-semibold text-flora-dark underline">{{ t('home.retry') }}</button>
      </div>
      <div v-else-if="trending.length" class="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
        <ProductCard v-for="product in trending" :key="product.id" :product="product" />
      </div>
      <div v-else class="rounded-3xl bg-white px-6 py-14 text-center"><p class="serif text-xl">{{ t('home.noBlooms') }}</p><p class="mt-2 text-sm text-[#888]">{{ t('home.tryAnother') }}</p><button @click="store.query = ''; store.setCategory('All')" class="mt-4 text-sm font-semibold text-flora-green">{{ t('home.clearFilters') }}</button></div>
    </section>
    <section class="rounded-3xl bg-[#f2e7e3] px-6 py-7 sm:flex sm:items-center sm:justify-between"><div><p class="text-[10px] font-bold uppercase tracking-[.18em] text-[#a56e71]">{{ t('home.promoEyebrow') }}</p><h2 class="serif mt-2 text-2xl font-semibold text-[#5d4440]">{{ t('home.promoTitle') }}</h2><p class="mt-2 text-sm text-[#806c67]">{{ t('home.promoDesc') }}</p></div><span class="serif mt-3 block text-5xl text-[#c18b8c] sm:mt-0">✿</span></section>
  </div>
</template>
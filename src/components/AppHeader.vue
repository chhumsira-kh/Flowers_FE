<script setup>
import { useRouter } from 'vue-router'
import { Leaf, Search, ShoppingBag } from 'lucide-vue-next'
import { useAuthStore } from '../stores/authStore'
import { useCartStore } from '../stores/cartStore'
import { useProductStore } from '../stores/productStore'
const router = useRouter()
const auth = useAuthStore()
const cart = useCartStore()
const products = useProductStore()
const defaultAvatar = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces'
function search(value) { products.query = value; if (router.currentRoute.value.name !== 'home') router.push('/') }
</script>
<template>
  <header class="sticky top-0 z-30 border-b border-[#e9e8df] bg-flora-cream/95 backdrop-blur">
    <div class="mx-auto flex w-[min(1180px,calc(100%-40px))] items-center justify-between gap-4 py-4 max-[520px]:w-[calc(100%-28px)]">
      <RouterLink to="/" class="flex shrink-0 items-center gap-2 text-flora-dark">
        <span class="grid h-10 w-10 place-items-center rounded-2xl bg-flora-light"><Leaf :size="22" /></span>
        <span class="serif text-[25px] font-bold tracking-tight">FloraGo<span class="text-flora-green">.</span></span>
      </RouterLink>
      <div class="hidden max-w-[440px] flex-1 items-center rounded-full border border-[#e8e8df] bg-white px-4 py-3 md:flex">
        <Search :size="18" class="text-[#89917e]" />
        <input :value="products.query" @input="search($event.target.value)" placeholder="Search flowers..." class="ml-3 w-full bg-transparent text-sm outline-none placeholder:text-[#a3a69c]" />
      </div>
      <div class="flex items-center gap-2">
        <button @click="router.push('/cart')" class="relative grid h-10 w-10 place-items-center rounded-full bg-white text-flora-dark transition hover:bg-flora-light" aria-label="Shopping cart">
          <ShoppingBag :size="19" /><span v-if="cart.count" class="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-flora-green px-1 text-[10px] font-bold text-white">{{ cart.count }}</span>
        </button>
        <RouterLink to="/profile" class="grid h-10 w-10 place-items-center overflow-hidden rounded-full border-2 border-white bg-[#eadbd2] text-sm font-semibold text-flora-dark" aria-label="Profile">
          <img :src="auth.user?.photo_url || defaultAvatar" alt="Profile" class="h-full w-full object-cover" />
        </RouterLink>
      </div>
    </div>
  </header>
</template>
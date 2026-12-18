<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { House, Heart, ShoppingBasket, UserRound } from 'lucide-vue-next'
import { useCartStore } from '../stores/cartStore'
const route = useRoute()
const cart = useCartStore()
const links = [
  { to: '/', label: 'Home', icon: House, match: ['home'] },
  { to: '/favorites', label: 'Favorites', icon: Heart, match: ['favorites'] },
  { to: '/cart', label: 'Cart', icon: ShoppingBasket, match: ['cart'] },
  { to: '/profile', label: 'Profile', icon: UserRound, match: ['profile'] }
]
const active = name => route.name === name || (name === 'home' && route.name === 'product')
</script>
<template>
  <nav class="fixed bottom-0 left-0 right-0 z-40 border-t border-[#e9e8df] bg-white/95 px-3 pb-[max(10px,env(safe-area-inset-bottom))] pt-2 backdrop-blur md:static md:mx-auto md:mt-2 md:flex md:w-fit md:justify-center md:rounded-full md:border md:px-8 md:py-2 md:shadow-sm">
    <div class="mx-auto flex max-w-[500px] items-center justify-around md:gap-12">
      <RouterLink v-for="link in links" :key="link.label" :to="link.to" class="relative flex min-w-[64px] flex-col items-center gap-1 rounded-xl px-3 py-1 text-[11px] transition" :class="active(link.match[0]) ? 'font-semibold text-flora-dark' : 'text-[#999e91] hover:text-flora-dark'">
        <span class="relative"><component :is="link.icon" :size="21" :stroke-width="active(link.match[0]) ? 2.4 : 1.8" /><span v-if="link.label === 'Cart' && cart.count" class="absolute -right-2 -top-2 grid h-4 min-w-4 place-items-center rounded-full bg-flora-green px-1 text-[9px] text-white">{{ cart.count }}</span></span>
        {{ link.label }}
      </RouterLink>
    </div>
  </nav>
</template>
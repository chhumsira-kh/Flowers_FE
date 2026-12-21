<script setup>
import { onMounted } from 'vue'
import { useAuthStore } from './stores/authStore'
import { useCartStore } from './stores/cartStore'
import { useFavoriteStore } from './stores/favoriteStore'
import AppHeader from './components/AppHeader.vue'
import BottomNavigation from './components/BottomNavigation.vue'
import ToastContainer from './components/ToastContainer.vue'


const auth = useAuthStore()
const cart = useCartStore()
const favorites = useFavoriteStore()
onMounted(() => { auth.initAuth(); cart.load(); favorites.load() })
</script>

<template>
  <LanguageSwitcher />

  <div class="min-h-screen bg-flora-cream text-[#252525]">
    <AppHeader />
    <main class="page-shell"><RouterView /></main>
    <BottomNavigation />
    <ToastContainer />
  </div>
</template>
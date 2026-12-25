<script setup>
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from './stores/authStore'
import { useCartStore } from './stores/cartStore'
import { useFavoriteStore } from './stores/favoriteStore'
import AppHeader from './components/AppHeader.vue'
import BottomNavigation from './components/BottomNavigation.vue'
import ToastContainer from './components/ToastContainer.vue'
import SnowEffect from './components/SnowEffect.vue'

const route = useRoute()
const isBlankLayout = computed(() => Boolean(route.meta.blank))

const auth = useAuthStore()
const cart = useCartStore()
const favorites = useFavoriteStore()
onMounted(() => {
  if (!isBlankLayout.value) {
    auth.initAuth()
  }
  cart.load()
  favorites.load()
})
</script>

<template>
  <LanguageSwitcher v-if="!isBlankLayout" />
  <SnowEffect v-if="!isBlankLayout" />

  <div class="min-h-screen bg-flora-cream text-[#252525]">
    <template v-if="isBlankLayout">
      <RouterView />
    </template>
    <template v-else>
      <AppHeader />
      <main class="page-shell"><RouterView /></main>
      <BottomNavigation />
    </template>
    <ToastContainer />
  </div>
</template>
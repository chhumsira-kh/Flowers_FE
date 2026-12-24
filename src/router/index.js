import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/authStore'
import HomeView from '../views/HomeView.vue'
import FavoritesView from '../views/FavoritesView.vue'
import ProductDetailsView from '../views/ProductDetailsView.vue'
import CartView from '../views/CartView.vue'
import ProfileView from '../views/ProfileView.vue'
import LoginView from '../views/admins/LoginView.vue'
import HomeAdmin from '../views/admins/HomeAdmin.vue'
const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/favorites', name: 'favorites', component: FavoritesView },
    { path: '/product/:id', name: 'product', component: ProductDetailsView },
    { path: '/cart', name: 'cart', component: CartView },
    { path: '/profile', name: 'profile', component: ProfileView },
    { path: '/admin/login', name: 'admin-login', component: LoginView, meta: { blank: true } },
    { path: '/admin', name: 'admin-dashboard', component: HomeAdmin, meta: { blank: true, requiresAdmin: true } }
  ],
  scrollBehavior: () => ({ top: 0, behavior: 'smooth' })
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()

  if (to.meta.requiresAdmin) {
    if (!auth.initialized && auth.token) {
      await auth.initAuth()
    }
    if (!auth.isAuthenticated) {
      return { name: 'admin-login', query: { redirect: to.fullPath } }
    }
    if (!auth.isAdmin) {
      return { name: 'home' }
    }
    return true
  }

  if (to.meta.blank) return true

  if (!auth.initialized) {
    await auth.initAuth()
  }
})

export default router
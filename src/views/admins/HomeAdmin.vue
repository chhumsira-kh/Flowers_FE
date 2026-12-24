<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  LayoutDashboard,
  Package,
  FolderTree,
  LogOut,
  Leaf,
  Menu,
  X,
  ArrowUpRight,
  RefreshCw,
  ShoppingBag,
  AlertCircle,
  ExternalLink,
} from 'lucide-vue-next'
import { useAuthStore } from '../../stores/authStore'
import { useToastStore } from '../../stores/toastStore'
import productService from '../../services/productService'
import ListProduct from './ListProduct.vue'
import ListCategory from './ListCategory.vue'

const router = useRouter()
const auth = useAuthStore()
const toast = useToastStore()

const activeTab = ref('dashboard')
const mobileMenuOpen = ref(false)
const loadingData = ref(false)
const loadError = ref('')
const products = ref([])
const categories = ref([])

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'categories', label: 'Categories', icon: FolderTree },
]

const adminName = computed(() => {
  return auth.fullName || auth.user?.name || auth.user?.email || 'Admin'
})

const adminInitial = computed(() => {
  return adminName.value ? adminName.value.charAt(0).toUpperCase() : 'A'
})

const averagePrice = computed(() => {
  if (!products.value.length) return 0
  const total = products.value.reduce((sum, item) => sum + Number(item?.price || 0), 0)
  return total / products.value.length
})

const lowStockCount = computed(() => {
  return products.value.filter((item) => {
    const qty = item?.stock ?? item?.quantity
    return qty !== undefined && qty !== null && Number(qty) <= 5
  }).length
})

function normalizeList(payload) {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload?.products)) return payload.products
  if (Array.isArray(payload?.categories)) return payload.categories
  return []
}

function getCategoryName(product) {
  if (product?.category?.name) return product.category.name
  if (typeof product?.category === 'string') return product.category
  if (product?.category_name) return product.category_name
  const match = categories.value.find((cat) => cat.id === product?.category_id)
  return match?.name || 'Uncategorized'
}

function formatPrice(value) {
  const num = Number(value || 0)
  return `$${num.toFixed(2)}`
}

async function fetchDashboardData() {
  loadingData.value = true
  loadError.value = ''
  try {
    const [productsRes, categoriesRes] = await Promise.all([
      productService.getAllProducts(),
      productService.getAllcategory(),
    ])
    products.value = normalizeList(productsRes)
    categories.value = normalizeList(categoriesRes)
  } catch (err) {
    loadError.value = err?.message || 'Unable to load dashboard data from the database.'
  } finally {
    loadingData.value = false
  }
}

function selectTab(id) {
  activeTab.value = id
  mobileMenuOpen.value = false
}

async function handleSignOut() {
  auth.logout()
  toast.show('Signed out from admin portal.', 'info')
  await router.replace('/admin/login')
}

onMounted(() => {
  fetchDashboardData()
})
</script>

<template>
  <div class="flex min-h-screen bg-flora-cream text-[#252525]">
    <!-- Mobile Sidebar Overlay -->
    <div
      v-if="mobileMenuOpen"
      @click="mobileMenuOpen = false"
      class="fixed inset-0 z-40 bg-black/30 backdrop-blur-[1px] lg:hidden"
    ></div>

    <!-- Sidebar -->
    <aside
      class="fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[#e9e8df] bg-white transition-transform duration-200 lg:static lg:translate-x-0"
      :class="mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'"
    >
      <div class="flex h-20 items-center justify-between border-b border-[#f0f0e9] px-6">
        <div class="flex items-center gap-2.5 text-flora-dark">
          <span class="grid h-10 w-10 place-items-center rounded-2xl bg-flora-light">
            <Leaf :size="21" />
          </span>
          <div>
            <p class="serif text-xl font-bold leading-none">FloraGo<span class="text-flora-green">.</span></p>
            <p class="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-flora-green">Admin</p>
          </div>
        </div>
        <button
          @click="mobileMenuOpen = false"
          aria-label="Close sidebar"
          class="rounded-lg p-1.5 text-[#7f8678] hover:bg-flora-light lg:hidden"
        >
          <X :size="20" />
        </button>
      </div>

      <nav class="flex-1 space-y-1.5 px-4 py-6">
        <button
          v-for="item in navItems"
          :key="item.id"
          @click="selectTab(item.id)"
          class="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition"
          :class="
            activeTab === item.id
              ? 'bg-flora-light text-flora-dark font-semibold'
              : 'text-[#6b7064] hover:bg-[#f6f7f2] hover:text-flora-dark'
          "
        >
          <component :is="item.icon" :size="18" />
          <span>{{ item.label }}</span>
        </button>
      </nav>

      <div class="border-t border-[#f0f0e9] p-4 space-y-2">
        <RouterLink
          to="/"
          class="flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-medium text-[#6b7064] transition hover:bg-[#f6f7f2] hover:text-flora-dark"
        >
          <ExternalLink :size="17" />
          <span>View store</span>
        </RouterLink>

        <button
          @click="handleSignOut"
          class="flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-medium text-[#a66f70] transition hover:bg-[#fff5f3]"
        >
          <LogOut :size="17" />
          <span>Sign out</span>
        </button>
      </div>
    </aside>

    <!-- Main Content -->
    <div class="flex min-w-0 flex-1 flex-col">
      <!-- Top Bar -->
      <header class="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-[#e9e8df] bg-flora-cream/95 px-5 backdrop-blur sm:px-8">
        <div class="flex items-center gap-3">
          <button
            @click="mobileMenuOpen = true"
            aria-label="Open sidebar"
            class="grid h-10 w-10 place-items-center rounded-xl border border-[#e6e8df] bg-white text-flora-dark lg:hidden"
          >
            <Menu :size="20" />
          </button>
          <div>
            <p class="text-[10px] font-bold uppercase tracking-[0.2em] text-flora-green">Admin Portal</p>
            <h1 class="serif text-2xl font-semibold leading-tight text-[#252525]">
              {{ navItems.find((i) => i.id === activeTab)?.label }}
            </h1>
          </div>
        </div>

        <div class="flex items-center gap-3">
          <button
            @click="fetchDashboardData"
            :disabled="loadingData"
            class="inline-flex items-center gap-2 rounded-full border border-[#e6e8df] bg-white px-4 py-2 text-xs font-semibold text-flora-dark transition hover:border-flora-green hover:bg-flora-light disabled:opacity-60"
          >
            <RefreshCw :size="14" :class="loadingData ? 'animate-spin' : ''" />
            <span class="hidden sm:inline">Refresh</span>
          </button>

          <div class="flex items-center gap-2.5 rounded-full border border-[#e6e8df] bg-white py-1.5 pl-1.5 pr-4">
            <div class="grid h-8 w-8 place-items-center rounded-full bg-flora-light text-xs font-bold text-flora-dark">
              {{ adminInitial }}
            </div>
            <div class="hidden text-left sm:block">
              <p class="max-w-[140px] truncate text-xs font-semibold text-[#252525]">{{ adminName }}</p>
              <p class="text-[10px] uppercase tracking-wider text-flora-green">Admin</p>
            </div>
          </div>
        </div>
      </header>

      <!-- Workspace -->
      <main class="flex-1 px-5 py-7 sm:px-8">
        <!-- Error Notice -->
        <div
          v-if="loadError"
          role="alert"
          class="mb-6 flex items-center gap-2.5 rounded-2xl border border-[#f0d3d3] bg-[#fff5f5] px-4 py-3 text-sm text-[#a64b4b]"
        >
          <AlertCircle :size="18" class="shrink-0" />
          <span>{{ loadError }}</span>
        </div>

        <!-- Overview Tab -->
        <template v-if="activeTab === 'dashboard'">
          <!-- Stats Grid -->
          <section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div class="rounded-[24px] border border-[#ecebe2] bg-white p-6 soft-shadow">
              <div class="flex items-center justify-between">
                <p class="text-xs font-semibold uppercase tracking-[0.12em] text-[#7f8678]">Total Products</p>
                <span class="grid h-10 w-10 place-items-center rounded-xl bg-flora-light text-flora-dark">
                  <Package :size="18" />
                </span>
              </div>
              <p class="serif mt-4 text-3xl font-bold text-flora-dark">
                {{ loadingData ? '—' : products.length }}
              </p>
              <p class="mt-1 text-xs text-[#92978b]">Synced from database</p>
            </div>

            <div class="rounded-[24px] border border-[#ecebe2] bg-white p-6 soft-shadow">
              <div class="flex items-center justify-between">
                <p class="text-xs font-semibold uppercase tracking-[0.12em] text-[#7f8678]">Categories</p>
                <span class="grid h-10 w-10 place-items-center rounded-xl bg-flora-light text-flora-dark">
                  <FolderTree :size="18" />
                </span>
              </div>
              <p class="serif mt-4 text-3xl font-bold text-flora-dark">
                {{ loadingData ? '—' : categories.length }}
              </p>
              <p class="mt-1 text-xs text-[#92978b]">Active flower groups</p>
            </div>

            <div class="rounded-[24px] border border-[#ecebe2] bg-white p-6 soft-shadow">
              <div class="flex items-center justify-between">
                <p class="text-xs font-semibold uppercase tracking-[0.12em] text-[#7f8678]">Avg. Price</p>
                <span class="grid h-10 w-10 place-items-center rounded-xl bg-flora-light text-flora-dark">
                  <ShoppingBag :size="18" />
                </span>
              </div>
              <p class="serif mt-4 text-3xl font-bold text-flora-dark">
                {{ loadingData ? '—' : formatPrice(averagePrice) }}
              </p>
              <p class="mt-1 text-xs text-[#92978b]">Across listed products</p>
            </div>

            <div class="rounded-[24px] border border-[#ecebe2] bg-white p-6 soft-shadow">
              <div class="flex items-center justify-between">
                <p class="text-xs font-semibold uppercase tracking-[0.12em] text-[#7f8678]">Low Stock</p>
                <span class="grid h-10 w-10 place-items-center rounded-xl bg-[#fceeee] text-[#a64b4b]">
                  <AlertCircle :size="18" />
                </span>
              </div>
              <p class="serif mt-4 text-3xl font-bold text-flora-dark">
                {{ loadingData ? '—' : lowStockCount }}
              </p>
              <p class="mt-1 text-xs text-[#92978b]">5 or fewer remaining</p>
            </div>
          </section>

          <!-- Recent Products Table -->
          <section class="mt-7 rounded-[26px] border border-[#ecebe2] bg-white p-5 soft-shadow sm:p-7">
            <div class="mb-5 flex items-center justify-between gap-4">
              <div>
                <h2 class="serif text-xl font-semibold text-[#252525]">Recent Products</h2>
                <p class="mt-0.5 text-xs text-[#7f8678]">Latest items loaded from your catalog</p>
              </div>
              <button
                @click="selectTab('products')"
                class="inline-flex items-center gap-1 text-xs font-semibold text-flora-green transition hover:text-flora-dark"
              >
                View all
                <ArrowUpRight :size="14" />
              </button>
            </div>

            <div v-if="loadingData" class="py-10 text-center text-sm text-[#7f8678]">
              Loading products...
            </div>

            <div v-else-if="!products.length" class="py-10 text-center text-sm text-[#7f8678]">
              No products found in the database.
            </div>

            <div v-else class="overflow-x-auto">
              <table class="w-full min-w-[540px] text-left text-sm">
                <thead>
                  <tr class="border-b border-[#f0f0e9] text-[11px] font-bold uppercase tracking-[0.12em] text-[#92978b]">
                    <th class="pb-3 pr-4">Product</th>
                    <th class="pb-3 pr-4">Category</th>
                    <th class="pb-3 pr-4">Price</th>
                    <th class="pb-3">Stock</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#f5f5ef]">
                  <tr v-for="product in products.slice(0, 6)" :key="product.id || product._id" class="hover:bg-[#fafaf6]">
                    <td class="py-3.5 pr-4">
                      <div class="flex items-center gap-3">
                        <img
                          v-if="product.image || product.image_url"
                          :src="product.image || product.image_url"
                          :alt="product.name || 'Product'"
                          class="h-10 w-10 rounded-xl object-cover bg-flora-light"
                        />
                        <div v-else class="grid h-10 w-10 place-items-center rounded-xl bg-flora-light text-flora-dark">
                          <Leaf :size="16" />
                        </div>
                        <span class="font-medium text-[#252525]">{{ product.name || product.title || 'Untitled' }}</span>
                      </div>
                    </td>
                    <td class="py-3.5 pr-4 text-[#6b7064]">{{ getCategoryName(product) }}</td>
                    <td class="py-3.5 pr-4 font-semibold text-flora-dark">{{ formatPrice(product.price) }}</td>
                    <td class="py-3.5">
                      <span class="inline-flex rounded-full bg-flora-light px-2.5 py-1 text-xs font-semibold text-flora-dark">
                        {{ product.stock ?? product.quantity ?? 'Available' }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </template>

        <!-- Products Tab -->
        <ListProduct
          v-else-if="activeTab === 'products'"
          :products="products"
          :categories="categories"
          :loading="loadingData"
          @refresh="fetchDashboardData"
        />

        <!-- Categories Tab -->
        <ListCategory
          v-else-if="activeTab === 'categories'"
          :categories="categories"
          :products="products"
          :loading="loadingData"
          @refresh="fetchDashboardData"
        />
      </main>
    </div>
  </div>
</template>

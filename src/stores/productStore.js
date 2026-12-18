import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import productService from '../services/productService'

function normalizeProduct(product) {
  if (!product || typeof product !== 'object') return null
  const rawCategory = product.category
  const categoryName =
    typeof rawCategory === 'string' ? rawCategory : rawCategory?.name || ''
  const rawImage =
    product.image ||
    product.image_url ||
    product.imageUrl ||
    (Array.isArray(product.images) ? product.images[0] : '') ||
    ''
  const numericPrice = Number(product.price ?? 0)

  return {
    ...product,
    id: product.id ?? product._id,
    name: product.name || product.title || '',
    price: Number.isFinite(numericPrice) ? numericPrice : 0,
    category: categoryName,
    image: rawImage,
    description: product.description || '',
  }
}

export const useProductStore = defineStore('products', () => {
  const items = ref([])
  const selectedProduct = ref(null)
  const query = ref('')
  const category = ref('All')
  const loading = ref(false)
  const detailLoading = ref(false)
  const loaded = ref(false)
  const error = ref('')

  let fetchPromise = null

  const filteredProducts = computed(() => {
    const search = query.value.trim().toLowerCase()
    const activeCategory = category.value.toLowerCase()

    return items.value.filter((p) => {
      const matchesQuery =
        !search || String(p.name || '').toLowerCase().includes(search)
      const matchesCategory =
        activeCategory === 'all' ||
        String(p.category || '').toLowerCase() === activeCategory
      return matchesQuery && matchesCategory
    })
  })

  const getById = (id) => {
    const target = String(id)
    const fromList = items.value.find((p) => String(p.id) === target)
    if (fromList) return fromList
    if (selectedProduct.value && String(selectedProduct.value.id) === target) {
      return selectedProduct.value
    }
    return null
  }

  async function fetchProducts(force = false) {
    if (loaded.value && !force) return items.value
    if (fetchPromise && !force) return fetchPromise

    loading.value = true
    error.value = ''

    const request = (async () => {
      try {
        const data = await productService.getAllProducts()
        const list = Array.isArray(data)
          ? data
          : data?.products || data?.data || data?.items || []
        items.value = list.map(normalizeProduct).filter(Boolean)
        loaded.value = true
        return items.value
      } catch (err) {
        error.value = err?.message || 'Failed to load products'
        return items.value
      } finally {
        loading.value = false
        fetchPromise = null
      }
    })()

    fetchPromise = request
    return request
  }

  async function fetchProductById(id) {
    if (id == null || id === '') return null
    const existing = getById(id)
    if (existing) {
      selectedProduct.value = existing
      return existing
    }

    detailLoading.value = true
    error.value = ''

    try {
      const data = await productService.getProductById(id)
      const raw = data?.product || data?.data || data
      const normalized = normalizeProduct(raw)
      selectedProduct.value = normalized
      return normalized
    } catch (err) {
      selectedProduct.value = null
      error.value = err?.message || 'Failed to load product'
      return null
    } finally {
      detailLoading.value = false
    }
  }

  function setCategory(value) {
    category.value = value
  }

  return {
    items,
    selectedProduct,
    query,
    category,
    loading,
    detailLoading,
    loaded,
    error,
    filteredProducts,
    getById,
    fetchProducts,
    fetchProductById,
    setCategory,
  }
})
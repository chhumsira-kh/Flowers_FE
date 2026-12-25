import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import productService from '../services/productService'

function normalizeProduct(product) {
  if (!product || typeof product !== 'object') return null
  const rawCategory = product.category
  const categoryName =
    typeof rawCategory === 'string'
      ? rawCategory
      : rawCategory?.name || product.category_name || ''
  const rawCategoryId =
    product.category_id ??
    (typeof rawCategory === 'object' && rawCategory !== null
      ? rawCategory.id ?? rawCategory._id
      : null)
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
    categoryId: rawCategoryId != null ? String(rawCategoryId) : null,
    image: rawImage,
    description: product.description || '',
  }
}

function normalizeCategory(category) {
  if (!category || typeof category !== 'object') return null
  const id = category.id ?? category._id
  const name = category.name || category.title || ''
  if (!name) return null
  const image = category.image || category.image_url || category.imageUrl || ''

  return {
    ...category,
    id,
    key: id != null ? String(id) : name,
    name,
    image,
  }
}

export const useProductStore = defineStore('products', () => {
  const items = ref([])
  const categories = ref([])
  const selectedProduct = ref(null)
  const query = ref('')
  const category = ref('All')
  const loading = ref(false)
  const categoriesLoading = ref(false)
  const detailLoading = ref(false)
  const loaded = ref(false)
  const categoriesLoaded = ref(false)
  const error = ref('')
  const categoriesError = ref('')

  let fetchPromise = null
  let fetchCategoriesPromise = null

  const filteredProducts = computed(() => {
    const search = query.value.trim().toLowerCase()
    const activeCategory = String(category.value ?? 'All')
    const activeLower = activeCategory.toLowerCase()
    const activeCatObj =
      activeLower === 'all'
        ? null
        : categories.value.find(
            (c) =>
              String(c.key) === activeCategory ||
              String(c.name || '').toLowerCase() === activeLower
          )

    return items.value.filter((p) => {
      const matchesQuery =
        !search || String(p.name || '').toLowerCase().includes(search)
      const matchesCategory =
        activeLower === 'all' ||
        (activeCatObj?.id != null &&
          p.categoryId != null &&
          String(p.categoryId) === String(activeCatObj.id)) ||
        (activeCatObj?.name &&
          String(p.category || '').toLowerCase() ===
            String(activeCatObj.name).toLowerCase()) ||
        String(p.category || '').toLowerCase() === activeLower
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

  async function fetchCategories(force = false) {
    if (categoriesLoaded.value && !force) return categories.value
    if (fetchCategoriesPromise && !force) return fetchCategoriesPromise

    categoriesLoading.value = true
    categoriesError.value = ''

    const request = (async () => {
      try {
        const data = await productService.getAllcategory()
        const list = Array.isArray(data)
          ? data
          : data?.categories || data?.data || data?.items || []
        categories.value = list.map(normalizeCategory).filter(Boolean)
        categoriesLoaded.value = true
        return categories.value
      } catch (err) {
        categoriesError.value = err?.message || 'Failed to load categories'
        return categories.value
      } finally {
        categoriesLoading.value = false
        fetchCategoriesPromise = null
      }
    })()

    fetchCategoriesPromise = request
    return request
  }

  function setCategory(value) {
    category.value = value
  }

  return {
    items,
    categories,
    selectedProduct,
    query,
    category,
    loading,
    categoriesLoading,
    detailLoading,
    loaded,
    categoriesLoaded,
    error,
    categoriesError,
    filteredProducts,
    getById,
    fetchProducts,
    fetchCategories,
    fetchProductById,
    setCategory,
  }
})
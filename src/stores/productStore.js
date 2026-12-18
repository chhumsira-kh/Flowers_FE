import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { products as seedProducts } from '../data/products'
export const useProductStore = defineStore('products', () => {
  const items = ref(seedProducts)
  const query = ref('')
  const category = ref('All')
  const filteredProducts = computed(() => items.value.filter(p =>
    p.name.toLowerCase().includes(query.value.trim().toLowerCase()) &&
    (category.value === 'All' || p.category === category.value)
  ))
  const getById = id => items.value.find(p => p.id === Number(id))
  function setCategory(value) { category.value = value }
  return { items, query, category, filteredProducts, getById, setCategory }
})
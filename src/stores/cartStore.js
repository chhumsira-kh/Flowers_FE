import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { useToastStore } from './toastStore'
export const useCartStore = defineStore('cart', () => {
  const items = ref([])
  const count = computed(() => items.value.reduce((sum, item) => sum + item.quantity, 0))
  const subtotal = computed(() => items.value.reduce((sum, item) => sum + item.price * item.quantity, 0))
  const total = computed(() => subtotal.value)
  function persist() { localStorage.setItem('florago-cart', JSON.stringify(items.value)) }
  function load() { try { items.value = JSON.parse(localStorage.getItem('florago-cart') || '[]') } catch { items.value = [] } }
  function add(product) {
    const found = items.value.find(i => i.id === product.id)
    if (found) found.quantity++
    else items.value.push({ ...product, quantity: 1 })
    persist(); useToastStore().show(`${product.name} added to cart`)
  }
  function increase(id) { const item = items.value.find(i => i.id === id); if (item) item.quantity++; persist() }
  function decrease(id) { const item = items.value.find(i => i.id === id); if (item) { item.quantity--; if (item.quantity <= 0) remove(id); else persist() } }
  function remove(id) { items.value = items.value.filter(i => i.id !== id); persist(); useToastStore().show('Item removed', 'info') }
  function clear() { items.value = []; persist() }
  return { items, count, subtotal, total, load, add, increase, decrease, remove, clear }
})
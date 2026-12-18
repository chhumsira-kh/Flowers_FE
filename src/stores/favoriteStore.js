import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { useToastStore } from './toastStore'
export const useFavoriteStore = defineStore('favorites', () => {
  const ids = ref([])
  const count = computed(() => ids.value.length)
  function persist() { localStorage.setItem('florago-favorites', JSON.stringify(ids.value)) }
  function load() { try { ids.value = JSON.parse(localStorage.getItem('florago-favorites') || '[]') } catch { ids.value = [] } }
  function isFavorite(id) { return ids.value.includes(id) }
  function toggle(product) {
    if (isFavorite(product.id)) { ids.value = ids.value.filter(id => id !== product.id); useToastStore().show('Removed from favorites', 'info') }
    else { ids.value.push(product.id); useToastStore().show('Added to favorites') }
    persist()
  }
  return { ids, count, load, isFavorite, toggle }
})
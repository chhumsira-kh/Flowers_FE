import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { useToastStore } from './toastStore'

function normalizeCartItem(item) {
  const numericPrice = Number(item?.price ?? 0)
  const quantity = Math.max(1, Number(item?.quantity ?? 1) || 1)
  return {
    ...item,
    price: Number.isFinite(numericPrice) ? numericPrice : 0,
    quantity,
  }
}


function resolveImageUrl(image) {
  if (typeof image !== 'string') return ''
  const trimmed = image.trim()
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  if (trimmed.startsWith('/') && typeof window !== 'undefined') {
    return `${window.location.origin}${trimmed}`
  }
  return ''
}

export const useCartStore = defineStore('cart', () => {
  const items = ref([])
  const count = computed(() => items.value.reduce((sum, item) => sum + item.quantity, 0))
  const subtotal = computed(() => items.value.reduce((sum, item) => sum + Number(item.price ?? 0) * item.quantity, 0))
  const total = computed(() => subtotal.value)

  function persist() { localStorage.setItem('florago-cart', JSON.stringify(items.value)) }
  function load() {
    try {
      const parsed = JSON.parse(localStorage.getItem('florago-cart') || '[]')
      items.value = Array.isArray(parsed) ? parsed.slice(0, 1).map(normalizeCartItem) : []
    } catch {
      items.value = []
    }
  }
  function add(product) {
    const targetId = String(product.id)
    const found = items.value.find(i => String(i.id) === targetId)
    if (found) {
      found.quantity++
      persist()
      useToastStore().show(`${product.name} added to cart`)
      return true
    }
    if (items.value.length > 0) {
      useToastStore().show(
        `You can only order 1 product at a time. Remove "${items.value[0].name}" from cart first.`,
        'info'
      )
      return false
    }
    items.value.push(normalizeCartItem({ ...product, quantity: 1 }))
    persist()
    useToastStore().show(`${product.name} added to cart`)
    return true
  }
  function increase(id) {
    const targetId = String(id)
    const item = items.value.find(i => String(i.id) === targetId)
    if (item) {
      item.quantity++
      persist()
    }
  }
  function decrease(id) {
    const targetId = String(id)
    const item = items.value.find(i => String(i.id) === targetId)
    if (item) {
      item.quantity--
      if (item.quantity <= 0) remove(id)
      else persist()
    }
  }
  function remove(id) {
    const targetId = String(id)
    items.value = items.value.filter(i => String(i.id) !== targetId)
    persist()
    useToastStore().show('Item removed', 'info')
  }
  function clear() { items.value = []; persist() }

  function buildOrderMessage({ customerName = '', customerUsername = '', note = '' } = {}) {
    const lines = ['Hello! I am interested in this flower:']

    if (customerName || customerUsername) {
      const customer = [customerName, customerUsername ? `@${customerUsername}` : '']
        .filter(Boolean)
        .join(' ')
      lines.push('', `Customer: ${customer}`)
    }

    lines.push('', 'Items:')
    items.value.forEach((item, index) => {
      const lineTotal = (Number(item.price ?? 0) * item.quantity).toFixed(2)
      if (index > 0) lines.push('')
      lines.push(`${index + 1}. ${item.name} x${item.quantity}`)
      lines.push('')
      lines.push(`Price: $${lineTotal}`)
      lines.push('')
      const imageUrl = resolveImageUrl(item.image)
      if (imageUrl) {
        lines.push(`Image: ${imageUrl}`)
      }
    })

    // lines.push(
    //   '',
    //   `Subtotal: $${subtotal.value.toFixed(2)}`,
    //   'Delivery: Free',
    //   `Total: $${total.value.toFixed(2)}`
    // )

    const trimmedNote = note.trim()
    if (trimmedNote) {
      lines.push('', `Note / Address: ${trimmedNote}`)
    }

    return lines.join('\n')
  }

  return {
    items,
    count,
    subtotal,
    total,
    load,
    add,
    increase,
    decrease,
    remove,
    clear,
    buildOrderMessage,
  }
})
<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Minus, Plus, Trash2, ShoppingBag, Send } from 'lucide-vue-next'
import { useAuthStore } from '../stores/authStore'
import { useCartStore } from '../stores/cartStore'
import { useToastStore } from '../stores/toastStore'

const { t } = useI18n()
const cart = useCartStore()
const auth = useAuthStore()
const toast = useToastStore()
const note = ref('')
const isPreparingOrder = ref(false)
const shipping = computed(() => (cart.items.length ? 0 : 0))
const sellerUsername = (import.meta.env.VITE_SELLER_TELEGRAM_USERNAME || 'chhumsira')
  .trim()
  .replace(/^https?:\/\/t\.me\//i, '')
  .replace(/^@/, '')
  .replace(/\/+$/, '')

function sanitizeFileName(name) {
  return (name || 'florago-item')
    .toString()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'florago-item'
}

function getFileExtension(blob) {
  const type = blob?.type || ''
  if (type.includes('png')) return 'png'
  if (type.includes('webp')) return 'webp'
  if (type.includes('gif')) return 'gif'
  return 'jpg'
}

function resolveImageSrc(image) {
  if (typeof image !== 'string') return ''
  const trimmed = image.trim()
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('data:image/')) return trimmed
  if (trimmed.startsWith('/') && typeof window !== 'undefined') {
    return `${window.location.origin}${trimmed}`
  }
  return ''
}

async function fetchImageBlob(imageUrl) {
  const response = await fetch(imageUrl, { mode: 'cors' })
  if (!response.ok) throw new Error('Failed to fetch image')
  return response.blob()
}

function convertBlobToPng(blob) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(blob)
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = img.naturalWidth || img.width
      canvas.height = img.naturalHeight || img.height
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        URL.revokeObjectURL(objectUrl)
        reject(new Error('Canvas context unavailable'))
        return
      }
      ctx.drawImage(img, 0, 0)
      canvas.toBlob((pngBlob) => {
        URL.revokeObjectURL(objectUrl)
        if (pngBlob) resolve(pngBlob)
        else reject(new Error('Failed to convert image to PNG'))
      }, 'image/png')
    }
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('Failed to load image for conversion'))
    }
    img.src = objectUrl
  })
}

async function copyImageToClipboard(blob) {
  if (!navigator.clipboard?.write || typeof window.ClipboardItem === 'undefined') {
    return false
  }
  try {
    const pngBlob = blob.type === 'image/png' ? blob : await convertBlobToPng(blob)
    await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': pngBlob })])
    return true
  } catch {
    return false
  }
}

function downloadImageBlob(blob, baseName) {
  const objectUrl = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = objectUrl
  link.download = `${sanitizeFileName(baseName)}.${getFileExtension(blob)}`
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
}

async function prepareOrderImages() {
  const seen = new Set()
  const uniqueImages = []
  for (const item of cart.items) {
    const src = resolveImageSrc(item.image)
    if (!src || seen.has(src)) continue
    seen.add(src)
    uniqueImages.push({ src, name: item.name })
  }

  if (!uniqueImages.length) return { status: 'none', count: 0 }

  if (uniqueImages.length === 1) {
    const target = uniqueImages[0]
    try {
      const blob = await fetchImageBlob(target.src)
      const copied = await copyImageToClipboard(blob)
      if (copied) return { status: 'copied', count: 1 }
      downloadImageBlob(blob, target.name)
      return { status: 'saved', count: 1 }
    } catch {
      return { status: 'failed', count: 0 }
    }
  }

  let savedCount = 0
  for (const target of uniqueImages) {
    try {
      const blob = await fetchImageBlob(target.src)
      downloadImageBlob(blob, target.name)
      savedCount++
    } catch {
      // Skip images that fail due to CORS or network errors
    }
  }

  if (savedCount > 0) return { status: 'saved', count: savedCount }
  return { status: 'failed', count: 0 }
}

async function sendOrderToTelegram() {
  if (!cart.items.length || isPreparingOrder.value) return
  if (!sellerUsername) {
    toast.show(t('cart.sellerNotConfigured'), 'info')
    return
  }

  isPreparingOrder.value = true
  let imageResult = { status: 'none', count: 0 }
  try {
    imageResult = await prepareOrderImages()
  } finally {
    isPreparingOrder.value = false
  }

  const message = cart.buildOrderMessage({
    customerName: auth.isAuthenticated ? (auth.fullName || auth.user?.first_name || '') : '',
    customerUsername: auth.isAuthenticated ? (auth.user?.username || '') : '',
    note: note.value,
  })
  const url = `https://t.me/${encodeURIComponent(sellerUsername)}?text=${encodeURIComponent(message)}`
  const telegram = window.Telegram?.WebApp

  if (auth.isTelegram && typeof telegram?.openTelegramLink === 'function') {
    telegram.openTelegramLink(url)
  } else {
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  if (imageResult.status === 'copied') {
    toast.show(t('cart.imageCopiedToast'), 'info')
  } else if (imageResult.status === 'saved' && imageResult.count === 1) {
    toast.show(t('cart.imageSavedToast'), 'info')
  } else if (imageResult.status === 'saved' && imageResult.count > 1) {
    toast.show(t('cart.imagesSavedToast', { count: imageResult.count }), 'info')
  } else {
    toast.show(t('cart.openingTelegram'), 'info')
  }
}

function clearCart() {
  cart.clear()
  note.value = ''
  toast.show(t('cart.cartCleared'), 'info')
}
</script>
<template>
  <div>
    <p class="text-[10px] font-bold uppercase tracking-[.2em] text-flora-green">{{ t('cart.eyebrow') }}</p>
    <h1 class="serif mt-1 text-3xl font-semibold">{{ t('cart.title') }} <span class="text-lg font-sans text-[#9a9e92]">({{ cart.count }})</span></h1>
    <div v-if="cart.items.length" class="mt-7 grid gap-8 lg:grid-cols-[1fr_340px]">
      <div class="space-y-4">
        <article v-for="item in cart.items" :key="item.id" class="flex gap-4 rounded-[24px] bg-white p-3 soft-shadow sm:gap-5 sm:p-4">
          <RouterLink :to="`/product/${item.id}`" class="h-28 w-28 shrink-0 overflow-hidden rounded-2xl bg-[#eee] sm:h-32 sm:w-32"><img :src="item.image" :alt="item.name" class="h-full w-full object-cover" /></RouterLink>
          <div class="flex min-w-0 flex-1 flex-col justify-between py-1">
            <div class="flex items-start justify-between gap-2"><div><h3 class="font-semibold">{{ item.name }}</h3><p class="mt-1 text-xs text-[#92978b]">{{ item.category }}</p></div><button @click="cart.remove(item.id)" class="rounded-full p-2 text-[#a3a79d] hover:bg-[#f8eeee] hover:text-rose-500" :aria-label="t('cart.removeItem')"><Trash2 :size="17" /></button></div>
            <div class="flex items-center justify-between gap-2"><div class="flex items-center gap-3 rounded-full bg-flora-light p-1"><button @click="cart.decrease(item.id)" class="grid h-7 w-7 place-items-center rounded-full bg-white text-flora-dark"><Minus :size="14" /></button><span class="min-w-4 text-center text-xs font-semibold">{{ item.quantity }}</span><button @click="cart.increase(item.id)" class="grid h-7 w-7 place-items-center rounded-full bg-white text-flora-dark"><Plus :size="14" /></button></div><span class="font-semibold text-flora-dark">${{ (Number(item.price) * item.quantity).toFixed(2) }}</span></div>
          </div>
        </article>
      </div>
      <aside class="h-fit rounded-[26px] bg-white p-6 soft-shadow">
        <h2 class="serif text-2xl font-semibold">{{ t('cart.orderSummary') }}</h2>
        <div class="mt-6 space-y-4 text-sm"><div class="flex justify-between text-[#858a7e]"><span>{{ t('cart.subtotal') }}</span><span>${{ cart.subtotal.toFixed(2) }}</span></div><div class="flex justify-between text-[#858a7e]"><span>{{ t('cart.delivery') }}</span><span class="font-semibold text-flora-green">{{ t('cart.free') }}</span></div><div class="border-t border-dashed border-[#e2e4dc] pt-4"><div class="flex justify-between text-base font-bold"><span>{{ t('cart.total') }}</span><span class="text-flora-dark">${{ (cart.total + shipping).toFixed(2) }}</span></div></div></div>
        <div class="mt-5">
          <label for="order-note" class="block text-xs font-semibold text-[#6d7565]">{{ t('cart.noteLabel') }}</label>
          <textarea id="order-note" v-model="note" rows="2" :placeholder="t('cart.notePlaceholder')" class="mt-2 w-full resize-none rounded-2xl border border-[#e8e8df] bg-[#faf9f6] px-3.5 py-2.5 text-xs outline-none transition focus:border-flora-green"></textarea>
        </div>
        <button @click="sendOrderToTelegram" :disabled="isPreparingOrder" class="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-flora-dark px-5 py-4 text-sm font-semibold text-white transition hover:bg-flora-green disabled:cursor-not-allowed disabled:opacity-70"><Send :size="17" />{{ isPreparingOrder ? t('cart.preparingOrder') : t('cart.sendOrder') }}</button>
        <button @click="clearCart" class="mt-2 w-full py-2 text-xs font-semibold text-[#9a9e92] transition hover:text-[#a66f70]">{{ t('cart.clearCart') }}</button>
        <p class="mt-2 text-center text-[10px] leading-5 text-[#9a9e92]">{{ t('cart.telegramHint') }}</p>
      </aside>
    </div>
    <div v-else class="mt-8 rounded-[28px] bg-white px-6 py-16 text-center soft-shadow"><span class="mx-auto grid h-16 w-16 place-items-center rounded-full bg-flora-light text-flora-green"><ShoppingBag :size="28" /></span><h2 class="serif mt-5 text-2xl font-semibold">{{ t('cart.emptyTitle') }}</h2><p class="mt-2 text-sm text-[#858a7e]">{{ t('cart.emptyDesc') }}</p><RouterLink to="/" class="mt-6 inline-flex rounded-full bg-flora-dark px-6 py-3 text-sm font-semibold text-white">{{ t('cart.continueShopping') }}</RouterLink></div>
  </div>
</template>
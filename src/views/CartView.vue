<script setup>
import { computed } from 'vue'
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-vue-next'
import { useCartStore } from '../stores/cartStore'
import { useToastStore } from '../stores/toastStore'
const cart = useCartStore()
const shipping = computed(() => cart.items.length ? 0 : 0)
function checkout() { useToastStore().show('Order placed! Thank you for choosing FloraGo.'); cart.clear() }
</script>
<template>
  <div>
    <p class="text-[10px] font-bold uppercase tracking-[.2em] text-flora-green">Almost yours</p>
    <h1 class="serif mt-1 text-3xl font-semibold">Shopping cart <span class="text-lg font-sans text-[#9a9e92]">({{ cart.count }})</span></h1>
    <div v-if="cart.items.length" class="mt-7 grid gap-8 lg:grid-cols-[1fr_340px]">
      <div class="space-y-4">
        <article v-for="item in cart.items" :key="item.id" class="flex gap-4 rounded-[24px] bg-white p-3 soft-shadow sm:gap-5 sm:p-4">
          <RouterLink :to="`/product/${item.id}`" class="h-28 w-28 shrink-0 overflow-hidden rounded-2xl bg-[#eee] sm:h-32 sm:w-32"><img :src="item.image" :alt="item.name" class="h-full w-full object-cover" /></RouterLink>
          <div class="flex min-w-0 flex-1 flex-col justify-between py-1">
            <div class="flex items-start justify-between gap-2"><div><h3 class="font-semibold">{{ item.name }}</h3><p class="mt-1 text-xs text-[#92978b]">{{ item.category }}</p></div><button @click="cart.remove(item.id)" class="rounded-full p-2 text-[#a3a79d] hover:bg-[#f8eeee] hover:text-rose-500" aria-label="Remove item"><Trash2 :size="17" /></button></div>
            <div class="flex items-center justify-between gap-2"><div class="flex items-center gap-3 rounded-full bg-[#f5f6f0] p-1"><button @click="cart.decrease(item.id)" class="grid h-7 w-7 place-items-center rounded-full bg-white text-flora-dark"><Minus :size="14" /></button><span class="min-w-4 text-center text-xs font-semibold">{{ item.quantity }}</span><button @click="cart.increase(item.id)" class="grid h-7 w-7 place-items-center rounded-full bg-white text-flora-dark"><Plus :size="14" /></button></div><span class="font-semibold text-flora-dark">${{ (item.price * item.quantity).toFixed(2) }}</span></div>
          </div>
        </article>
      </div>
      <aside class="h-fit rounded-[26px] bg-white p-6 soft-shadow">
        <h2 class="serif text-2xl font-semibold">Order summary</h2>
        <div class="mt-6 space-y-4 text-sm"><div class="flex justify-between text-[#858a7e]"><span>Subtotal</span><span>${{ cart.subtotal.toFixed(2) }}</span></div><div class="flex justify-between text-[#858a7e]"><span>Delivery</span><span class="font-semibold text-flora-green">Free</span></div><div class="border-t border-dashed border-[#e2e4dc] pt-4"><div class="flex justify-between text-base font-bold"><span>Total</span><span class="text-flora-dark">${{ (cart.total + shipping).toFixed(2) }}</span></div></div></div>
        <button @click="checkout" class="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-flora-dark px-5 py-4 text-sm font-semibold text-white transition hover:bg-flora-green">Place order <ArrowRight :size="17" /></button>
        <p class="mt-3 text-center text-[10px] leading-5 text-[#9a9e92]">Demo checkout · No payment will be collected</p>
      </aside>
    </div>
    <div v-else class="mt-8 rounded-[28px] bg-white px-6 py-16 text-center soft-shadow"><span class="mx-auto grid h-16 w-16 place-items-center rounded-full bg-flora-light text-flora-green"><ShoppingBag :size="28" /></span><h2 class="serif mt-5 text-2xl font-semibold">Your cart is blooming empty</h2><p class="mt-2 text-sm text-[#858a7e]">Find something beautiful to send or keep.</p><RouterLink to="/" class="mt-6 inline-flex rounded-full bg-flora-dark px-6 py-3 text-sm font-semibold text-white">Continue shopping</RouterLink></div>
  </div>
</template>
<script setup>
import { computed, ref } from 'vue'
import { Languages, Bell, MessageCircle, ChevronRight, LogOut, Leaf } from 'lucide-vue-next'
import { useAuthStore } from '../stores/authStore'
import { useToastStore } from '../stores/toastStore'
const notifications = ref(true)
const language = ref('English')
const auth = useAuthStore()
const toast = useToastStore()
const defaultAvatar = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=180&h=180&fit=crop&crop=faces'
const displayName = computed(() => auth.fullName || 'Flora Friend')
const displayHandle = computed(() => {
  if (auth.user?.username) return `@${auth.user.username}`
  if (auth.user?.telegram_id) return `Telegram ID: ${auth.user.telegram_id}`
  return 'Open via Telegram bot to sign in'
})
function support() { toast.show('Supports chat will be available soon.', 'info') }
function signOut() {
  auth.logout()
  toast.show('You are signed out.', 'info')
}
</script>
<template>
  <div class="mx-auto max-w-2xl">
    <p class="text-[10px] font-bold uppercase tracking-[.2em] text-flora-green">Your space</p><h1 class="serif mt-1 text-3xl font-semibold">Profile & settings</h1>
    <section class="mt-7 flex items-center gap-4 rounded-[26px] bg-white p-5 soft-shadow sm:p-7">
      <img :src="auth.user?.photo_url || defaultAvatar" alt="Profile avatar" class="h-20 w-20 rounded-full object-cover" />
      <div><h2 class="serif text-2xl font-semibold">{{ displayName }}</h2><p class="mt-1 text-sm text-[#92978b]">{{ displayHandle }}</p><span class="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-flora-green"><Leaf :size="12" />{{ auth.isAuthenticated ? 'Telegram verified' : 'Guest mode' }}</span></div>
    </section>
    <section class="mt-7 rounded-[26px] bg-white p-5 soft-shadow sm:p-7">
      <h2 class="mb-4 text-xs font-bold uppercase tracking-[.16em] text-[#9a9e92]">Preferences</h2>
      <div class="flex items-center gap-4 border-b border-[#f0f0e9] py-4"><span class="grid h-10 w-10 place-items-center rounded-xl bg-flora-light text-flora-dark"><Languages :size="19" /></span><div class="flex-1"><p class="text-sm font-semibold">App language</p><p class="mt-1 text-xs text-[#999e92]">Choose your preferred language</p></div><select v-model="language" class="rounded-lg bg-[#f7f8f3] px-2 py-2 text-xs outline-none"><option>English</option><option>Khmer</option></select></div>
      <div class="flex items-center gap-4 border-b border-[#f0f0e9] py-4"><span class="grid h-10 w-10 place-items-center rounded-xl bg-flora-light text-flora-dark"><Bell :size="19" /></span><div class="flex-1"><p class="text-sm font-semibold">Notifications</p><p class="mt-1 text-xs text-[#999e92]">Receive updates about your orders</p></div><button @click="notifications = !notifications" class="relative h-6 w-11 rounded-full transition" :class="notifications ? 'bg-flora-green' : 'bg-[#d8dcd1]'" :aria-label="notifications ? 'Disable notifications' : 'Enable notifications'"><span class="absolute top-1 h-4 w-4 rounded-full bg-white transition-all" :class="notifications ? 'left-6' : 'left-1'"></span></button></div>
      <button @click="support" class="flex w-full items-center gap-4 py-4 text-left"><span class="grid h-10 w-10 place-items-center rounded-xl bg-flora-light text-flora-dark"><MessageCircle :size="19" /></span><span class="flex-1"><span class="block text-sm font-semibold">Support chat</span><span class="mt-1 block text-xs text-[#999e92]">We’re happy to help</span></span><ChevronRight :size="18" class="text-[#a4aa9b]" /></button>
    </section>
    <button @click="signOut" class="mt-6 flex w-full items-center justify-center gap-2 rounded-full border border-[#eadbd7] bg-white py-4 text-sm font-semibold text-[#a66f70] transition hover:bg-[#fff5f3]"><LogOut :size="17" />Sign out</button>
    <p class="mt-6 text-center text-[10px] tracking-wider text-[#b1b4aa]">FLORAGO · BLOOM WITH LOVE</p>
  </div>
</template>

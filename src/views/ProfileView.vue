<script setup>
import { computed, ref, watch } from 'vue'
import { Languages, Moon, Sun, MessageCircle, ChevronRight, ChevronDown, LogOut, Leaf, User } from 'lucide-vue-next'
import { useAuthStore } from '../stores/authStore'
import { useToastStore } from '../stores/toastStore'
import { useThemeStore } from '../stores/themeStore'
import { useI18n } from "vue-i18n";
import { setLanguage } from "../i18n";
import { Switch } from '@/components/ui/switch'

const { t, locale } = useI18n();

const changeLanguage = (lang) => {
  setLanguage(lang);
};
const themeStore = useThemeStore()
const avatarFailed = ref(false)
const auth = useAuthStore()
const toast = useToastStore()
const profile = computed(() => (auth.isAuthenticated ? auth.user : null))
const displayName = computed(() => {
  if (!profile.value) return ''
  return auth.fullName || profile.value.first_name || profile.value.username || ''
})
const displayHandle = computed(() => {
  if (!profile.value) return ''
  if (profile.value.username) return `@${profile.value.username}`
  if (profile.value.telegram_id) return t('profile.telegramId', { id: profile.value.telegram_id })
  return ''
})
const showAvatarImage = computed(() => Boolean(profile.value?.photo_url && !avatarFailed.value))
const avatarInitial = computed(() => displayName.value ? displayName.value.charAt(0).toUpperCase() : '')
watch(() => profile.value?.photo_url, () => { avatarFailed.value = false })
function support() { toast.show(t('profile.supportSoon'), 'info') }
function signOut() {
  auth.logout()
  toast.show(t('profile.signedOut'), 'info')
}
</script>
<template>
  <div class="mx-auto max-w-2xl">
    <p class="text-[10px] font-bold uppercase tracking-[.2em] text-flora-green">{{ t('profile.eyebrow') }}</p><h1 class="serif mt-1 text-3xl font-semibold">{{ t('profile.title') }}</h1>
    <section v-if="auth.loading" class="mt-7 flex items-center gap-4 rounded-[26px] bg-white p-5 soft-shadow sm:p-7">
      <div class="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-flora-light text-[#8b9682]"><User :size="28" /></div>
      <p class="text-sm text-[#7f8678]">{{ t('profile.connecting') }}</p>
    </section>
    <section v-else-if="profile" class="mt-7 flex items-center gap-4 rounded-[26px] bg-white p-5 soft-shadow sm:p-7">
      <img v-if="showAvatarImage" :src="profile.photo_url" :alt="displayName || t('profile.avatarAlt')" class="h-20 w-20 shrink-0 rounded-full object-cover" @error="avatarFailed = true" />
      <div v-else class="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-flora-light text-2xl font-semibold text-flora-dark">
        <span v-if="avatarInitial">{{ avatarInitial }}</span>
        <User v-else :size="28" />
      </div>
      <div>
        <h2 v-if="displayName" class="serif text-2xl font-semibold">{{ displayName }}</h2>
        <p v-if="displayHandle" class="mt-1 text-sm text-[#92978b]">{{ displayHandle }}</p>
        <span class="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-flora-green"><Leaf :size="12" />{{ t('profile.telegramVerified') }}</span>
      </div>
    </section>
    <section v-else class="mt-7 flex items-center gap-4 rounded-[26px] bg-white p-5 soft-shadow sm:p-7">
      <div class="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-[#f3f4ef] text-[#9aa092]"><User :size="28" /></div>
      <div>
        <h2 class="serif text-2xl font-semibold text-[#6b7064]">{{ t('profile.signin') }}</h2>
        <p class="mt-1 text-sm text-[#92978b]">{{ t('profile.openViaTelegram') }}</p>
        <div v-if="auth.error && auth.isTelegram" class="mt-2 flex items-center gap-2 text-xs text-[#a66f70]">
          <span>{{ auth.error }}</span>
          <button @click="auth.retryAuth()" class="shrink-0 font-semibold text-flora-dark underline">{{ t('profile.retry') }}</button>
        </div>
      </div>
    </section>
    <section class="mt-7 rounded-[26px] bg-white p-5 soft-shadow sm:p-7">
      <h2 class="mb-4 text-xs font-bold uppercase tracking-[.16em] text-[#9a9e92]">{{ t('profile.preferences') }}</h2>
      <div class="flex items-center gap-4 border-b border-[#f0f0e9] py-4">
        <span class="grid h-10 w-10 place-items-center rounded-xl bg-flora-light text-flora-dark">
          <Languages :size="19" />
        </span><div class="flex-1">
          <p class="text-sm font-semibold">{{ t('profile.appLanguage') }}</p>
          <p class="mt-1 text-xs text-[#999e92]">{{ t('profile.chooseLanguage') }}</p>
        </div>
        <div class="relative">
          <select
            :value="locale"
            @change="changeLanguage($event.target.value)"
            :aria-label="t('profile.appLanguage')"
            class="cursor-pointer appearance-none rounded-xl border border-[#e6e8df] bg-[#f7f8f3] py-2 pl-3 pr-8 text-xs font-medium text-[#3d4238] outline-none transition hover:border-flora-green focus:border-flora-green"
          >
            <option value="en">{{ t('profile.english') }}</option>
            <option value="km">{{ t('profile.khmer') }}</option>
          </select>
          <ChevronDown :size="14" class="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7f8578]" />
        </div>
      </div>
      <div class="flex items-center gap-4 border-b border-[#f0f0e9] py-4">
        <span class="grid h-10 w-10 place-items-center rounded-xl bg-flora-light text-flora-dark">
          <Moon v-if="themeStore.isDark" :size="19" />
          <Sun v-else :size="19" />
        </span>
        <div class="flex-1">
          <p class="text-sm font-semibold">
            {{ t('profile.darkmode') }}
          </p>
          <p class="mt-1 text-xs text-[#999e92]">
            {{ themeStore.isDark ? 'Dark mode' : 'Light mode' }}
          </p>
        </div>
        <Switch
          :model-value="themeStore.isDark"
          :aria-label="t('profile.darkmode')"
          @update:model-value="themeStore.setDark"
          class="data-[state=checked]:bg-flora-green data-[state=unchecked]:bg-[#dfe3d7]"
        />
      </div>
      <button @click="support" class="flex w-full items-center gap-4 py-4 text-left">
        <span class="grid h-10 w-10 place-items-center rounded-xl bg-flora-light text-flora-dark">
          <MessageCircle :size="19" />
        </span>
        <span class="flex-1">
          <span class="block text-sm font-semibold">
            {{ t('profile.supportChat') }}
          </span>
          <span class="mt-1 block text-xs text-[#999e92]">
            {{ t('profile.supportChatDesc') }}
          </span>
        </span>
        <ChevronRight :size="18" class="text-[#a4aa9b]" />
      </button>
    </section>
    <button v-if="profile" @click="signOut" class="mt-6 flex w-full items-center justify-center gap-2 rounded-full border border-[#eadbd7] bg-white py-4 text-sm font-semibold text-[#a66f70] transition hover:bg-[#fff5f3]">
      <LogOut :size="17" />
      {{ t('profile.signOut') }}
    </button>
    <p class="mt-6 text-center text-[10px] tracking-wider text-[#b1b4aa]">
      {{ t('profile.tagline') }}
    </p>
  </div>
</template>

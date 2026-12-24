<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { AlertCircle, ArrowLeft, Eye, EyeOff, Leaf, Loader2, Lock, Mail } from 'lucide-vue-next'
import { useAuthStore } from '../../stores/authStore'
import { useToastStore } from '../../stores/toastStore'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()
const toast = useToastStore()

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const formError = ref('')
const submitting = ref(false)

function validate() {
  const trimmedEmail = email.value.trim()
  if (!trimmedEmail) {
    formError.value = 'Please enter your email address.'
    return false
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    formError.value = 'Please enter a valid email address.'
    return false
  }
  if (!password.value) {
    formError.value = 'Please enter your password.'
    return false
  }
  formError.value = ''
  return true
}

async function handleSubmit() {
  if (submitting.value || !validate()) return

  submitting.value = true
  formError.value = ''

  try {
    const result = await auth.loginWithEmail(email.value.trim(), password.value)
    const displayName = result?.user?.name || result?.user?.first_name || result?.user?.email || 'Admin'
    toast.show(`Welcome back, ${displayName}!`, 'success')

    if (auth.isAdmin) {
      const redirect = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/admin')
        ? route.query.redirect
        : '/admin'
      await router.replace(redirect)
    } else {
      await router.replace('/')
    }
  } catch (err) {
    formError.value = err?.message || 'Unable to sign in. Please check your credentials.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="relative flex min-h-screen flex-col items-center justify-center bg-flora-cream px-5 py-10">
    <!-- Decorative soft botanical blobs -->
    <div class="pointer-events-none absolute inset-0 overflow-hidden">
      <div class="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-flora-light/80 blur-3xl"></div>
      <div class="absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-flora-pink/35 blur-3xl"></div>
    </div>

    <div class="relative z-10 w-full max-w-md">
      <!-- Brand Header -->
      <div class="mb-8 flex flex-col items-center text-center">
        <div class="grid h-14 w-14 place-items-center rounded-2xl bg-flora-light text-flora-dark soft-shadow">
          <Leaf :size="28" />
        </div>
        <h1 class="serif mt-4 text-3xl font-bold tracking-tight text-flora-dark">
          FloraGo<span class="text-flora-green">.</span>
        </h1>
        <p class="mt-1 text-xs font-semibold uppercase tracking-[0.2em] text-flora-green">
          Admin Portal
        </p>
      </div>

      <!-- Login Card -->
      <div class="rounded-[28px] border border-[#ecebe2] bg-white p-7 soft-shadow sm:p-9">
        <div class="mb-6">
          <h2 class="serif text-2xl font-semibold text-[#252525]">Sign in</h2>
          <p class="mt-1 text-sm text-[#7f8678]">
            Enter your admin email and password to continue.
          </p>
        </div>

        <!-- Error Alert -->
        <div
          v-if="formError"
          role="alert"
          class="mb-5 flex items-start gap-2.5 rounded-2xl border border-[#f0d3d3] bg-[#fff5f5] px-4 py-3 text-sm text-[#a64b4b]"
        >
          <AlertCircle :size="18" class="mt-0.5 shrink-0" />
          <span>{{ formError }}</span>
        </div>

        <form @submit.prevent="handleSubmit" novalidate class="space-y-4">
          <!-- Email Field -->
          <div>
            <label for="admin-email" class="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-[#6b7064]">
              Email
            </label>
            <div class="flex items-center rounded-2xl border border-[#e6e8df] bg-[#fafaf6] px-4 py-3 transition focus-within:border-flora-green focus-within:bg-white focus-within:ring-2 focus-within:ring-flora-light">
              <Mail :size="18" class="shrink-0 text-[#89917e]" />
              <input
                id="admin-email"
                v-model="email"
                type="email"
                name="email"
                autocomplete="email"
                placeholder="admin@florago.com"
                :disabled="submitting"
                class="ml-3 w-full bg-transparent text-sm text-[#252525] outline-none placeholder:text-[#a3a69c] disabled:opacity-60"
                @input="formError = ''"
              />
            </div>
          </div>

          <!-- Password Field -->
          <div>
            <label for="admin-password" class="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-[#6b7064]">
              Password
            </label>
            <div class="flex items-center rounded-2xl border border-[#e6e8df] bg-[#fafaf6] px-4 py-3 transition focus-within:border-flora-green focus-within:bg-white focus-within:ring-2 focus-within:ring-flora-light">
              <Lock :size="18" class="shrink-0 text-[#89917e]" />
              <input
                id="admin-password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                name="password"
                autocomplete="current-password"
                placeholder="Enter your password"
                :disabled="submitting"
                class="ml-3 w-full bg-transparent text-sm text-[#252525] outline-none placeholder:text-[#a3a69c] disabled:opacity-60"
                @input="formError = ''"
              />
              <button
                type="button"
                @click="showPassword = !showPassword"
                :aria-label="showPassword ? 'Hide password' : 'Show password'"
                class="ml-2 text-[#89917e] transition hover:text-flora-dark"
              >
                <EyeOff v-if="showPassword" :size="18" />
                <Eye v-else :size="18" />
              </button>
            </div>
          </div>

          <!-- Submit Button -->
          <button
            type="submit"
            :disabled="submitting"
            class="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-flora-dark px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-flora-green focus:outline-none focus:ring-2 focus:ring-flora-green focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
          >
            <Loader2 v-if="submitting" :size="18" class="animate-spin" />
            <span>{{ submitting ? 'Signing in...' : 'Sign in' }}</span>
          </button>
        </form>
      </div>

      <!-- Back to store link -->
      <div class="mt-6 text-center">
        <RouterLink
          to="/"
          class="inline-flex items-center gap-1.5 text-xs font-medium text-[#7f8678] transition hover:text-flora-dark"
        >
          <ArrowLeft :size="14" />
          Back to store
        </RouterLink>
      </div>
    </div>
  </div>
</template>

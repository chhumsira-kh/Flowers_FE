import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { TOKEN_STORAGE_KEY } from '../services/api'
import authService from '../services/authService'
import { useToastStore } from './toastStore'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const token = ref(localStorage.getItem(TOKEN_STORAGE_KEY) || '')
  const loading = ref(false)
  const initialized = ref(false)
  const error = ref('')
  const isTelegram = ref(false)

  let initPromise = null

  const isAuthenticated = computed(() => Boolean(token.value && user.value))
  const isAdmin = computed(() => {
    if (!user.value) return false
    const role = String(user.value.role || user.value.user_role || '').toLowerCase()
    if (role === 'admin' || role === 'superadmin') return true
    if (user.value.is_admin === true || user.value.isAdmin === true) return true
    if (Array.isArray(user.value.roles)) {
      return user.value.roles.some((r) => String(r?.name || r).toLowerCase() === 'admin')
    }
    return false
  })
  const fullName = computed(() => {
    if (!user.value) return ''
    return [user.value.first_name, user.value.last_name].filter(Boolean).join(' ')
  })

  function setSession(nextToken, nextUser) {
    token.value = nextToken || ''
    user.value = nextUser || null
    if (nextToken) {
      localStorage.setItem(TOKEN_STORAGE_KEY, nextToken)
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY)
    }
  }

  function clearSession() {
    setSession('', null)
  }

  async function loginWithTelegram(initData) {
    if (!initData) {
      throw new Error('Telegram initData is missing')
    }
    const result = await authService.loginWithTelegram(initData)
    if (!result?.token || !result?.user) {
      throw new Error(result?.message || 'Invalid authentication response')
    }
    setSession(result.token, result.user)
    return result
  }

  async function loginWithEmail(email, password) {
    loading.value = true
    error.value = ''
    try {
      const result = await authService.loginWithEmail(email, password)
      const payload = result?.data && typeof result.data === 'object' ? result.data : result
      const nextToken = payload?.token || payload?.access_token || payload?.accessToken
      const nextUser = payload?.user || payload?.admin || null

      if (!nextToken) {
        throw new Error(result?.message || 'Invalid login response from server')
      }

      setSession(nextToken, nextUser)
      initialized.value = true
      return { token: nextToken, user: nextUser }
    } catch (err) {
      error.value = err?.message || 'Invalid email or password'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function fetchCurrentUser() {
    if (!token.value) return null
    const result = await authService.getMe()
    user.value = result?.user || null
    return user.value
  }

  /**
   * Automatically authenticates when launched from the Telegram bot Mini App,
   * or restores an existing JWT session when available.
   */
  async function initAuth() {
    if (initialized.value) return user.value
    if (initPromise) return initPromise

    initPromise = (async () => {
      loading.value = true
      error.value = ''

      const telegram = window.Telegram?.WebApp
      if (telegram) {
        telegram.ready()
        telegram.expand()
      }

      const initData = telegram?.initData || ''
      isTelegram.value = Boolean(initData)

      try {
        if (initData) {
          await loginWithTelegram(initData)
        } else if (token.value) {
          await fetchCurrentUser()
        }
      } catch (err) {
        error.value = err?.message || 'Telegram authentication failed'
        clearSession()
        if (initData) {
          useToastStore().show(error.value, 'info')
        }
      } finally {
        loading.value = false
        initialized.value = true
        initPromise = null
      }

      return user.value
    })()

    return initPromise
  }

  async function retryAuth() {
    initialized.value = false
    return initAuth()
  }

  function logout() {
    clearSession()
    error.value = ''
  }

  return {
    user,
    token,
    loading,
    initialized,
    error,
    isTelegram,
    isAuthenticated,
    isAdmin,
    fullName,
    initAuth,
    retryAuth,
    loginWithTelegram,
    loginWithEmail,
    fetchCurrentUser,
    logout,
  }
})

import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

const THEME_STORAGE_KEY = 'florago-theme'

function applyThemeClass(mode) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  if (mode === 'dark') {
    root.classList.add('dark')
  } else {
    root.classList.remove('dark')
  }
}

export const useThemeStore = defineStore('theme', () => {
  const theme = ref('light')

  const isDark = computed(() => theme.value === 'dark')

  function setTheme(mode) {
    const next = mode === 'dark' ? 'dark' : 'light'
    theme.value = next
    applyThemeClass(next)
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      // Ignore storage errors (e.g. restricted webview)
    }
  }

  function setDark(enabled) {
    setTheme(enabled ? 'dark' : 'light')
  }

  function toggleTheme() {
    setDark(!isDark.value)
  }

  function initTheme() {
    let saved = null
    try {
      saved = localStorage.getItem(THEME_STORAGE_KEY)
    } catch {
      saved = null
    }
    if (saved === 'dark' || saved === 'light') {
      setTheme(saved)
    } else {
      setTheme('light')
    }
  }

  return {
    theme,
    isDark,
    setTheme,
    setDark,
    toggleTheme,
    initTheme,
  }
})

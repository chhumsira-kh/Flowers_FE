import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { useThemeStore } from './stores/themeStore'
import './style.css'
import i18n from "./i18n";

const pinia = createPinia()
const app = createApp(App)

app.use(i18n).use(pinia).use(router)
useThemeStore(pinia).initTheme()
app.mount('#app')
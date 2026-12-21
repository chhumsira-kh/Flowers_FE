import { createI18n } from "vue-i18n";

import en from "../locales/en.json";
import km from "../locales/km.json";

const savedLanguage = localStorage.getItem("language") || "en";
document.documentElement.lang = savedLanguage;

const i18n = createI18n({
  legacy: false,
  locale: savedLanguage,
  fallbackLocale: "en",
  messages: {
    en,
    km,
  },
});

export function setLanguage(lang) {
  i18n.global.locale.value = lang;
  localStorage.setItem("language", lang);
  document.documentElement.lang = lang;
}

export default i18n;
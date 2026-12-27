import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import App from './App.vue'
import { reportError } from './globalErrors'
import { appMessages } from './locales'
import { darkTheme } from './theme'

const app = createApp(App)
app.config.errorHandler = reportError // Vueのエラーをグローバルに報告する
window.addEventListener('error', (event) => reportError(event.error ?? event.message)) // グローバルなエラーを報告
window.addEventListener('unhandledrejection', (event) => reportError(event.reason)) // 処理されなかったPromiseのエラーを報告

const requestedLocale = window.sheetList
  ? localStorage.getItem('language')
  : new URLSearchParams(window.location.search).get('lang')
const locale =
  requestedLocale === 'ja' || requestedLocale === 'en'
    ? requestedLocale
    : navigator.language.toLowerCase().startsWith('ja')
      ? 'ja'
      : 'en'
const vuetify = createVuetify({
  components,
  directives,
  locale: {
    locale,
    fallback: 'en',
    messages: appMessages,
  },
  theme: {
    defaultTheme: 'dark',
    themes: {
      dark: darkTheme,
    },
  },
  icons: {
    defaultSet: 'mdi', // 入れないとラジオボタンのアイコンが出ないため
  },
})

document.documentElement.lang = vuetify.locale.current.value // HTMLドキュメントのlang属性を今のロケールに設定

app.use(createPinia())
app.use(vuetify)

app.mount('#app')

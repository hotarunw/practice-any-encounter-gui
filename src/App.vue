<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useLocale } from 'vuetify'
import { repository } from '../package.json'
import EncounterSelector from './components/EncounterSelector.vue'
import { dismissError, errorMessages } from './globalErrors'

const isLoading = ref(false)
const baseUrl = import.meta.env.BASE_URL
const { current } = useLocale()

const syncLocaleFromUrl = () => {
  const requestedLocale = new URLSearchParams(window.location.search).get('lang')
  current.value =
    requestedLocale === 'ja' || requestedLocale === 'en'
      ? requestedLocale
      : navigator.language.toLowerCase().startsWith('ja')
        ? 'ja'
        : 'en'
  document.documentElement.lang = current.value
}

const toggleLanguage = () => {
  current.value = current.value === 'ja' ? 'en' : 'ja'
  document.documentElement.lang = current.value
  if (window.sheetList) {
    localStorage.setItem('language', current.value)
  } else {
    const url = new URL(window.location.href)
    url.searchParams.set('lang', current.value)
    window.history.pushState({}, '', url)
  }
}

onMounted(() => {
  if (!window.sheetList) window.addEventListener('popstate', syncLocaleFromUrl)
})
onUnmounted(() => window.removeEventListener('popstate', syncLocaleFromUrl))
</script>

<template>
  <v-app>
    <!-- ローディングダイアログ -->
    <v-dialog aria-label="Loading" :model-value="isLoading" persistent width="auto">
      <v-progress-circular aria-label="Loading" color="primary" indeterminate />
    </v-dialog>

    <!-- エラーダイアログ -->
    <v-dialog aria-label="Error" max-width="600" :model-value="errorMessages.length > 0" persistent>
      <v-card title="Error">
        <v-card-text
          v-for="(message, index) in errorMessages"
          :key="index"
          style="white-space: pre-wrap"
        >
          {{ message }}
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn @click="dismissError">Close</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- トップバー -->
    <v-app-bar>
      <img alt="" class="ms-4 me-2" height="24" :src="`${baseUrl}favicon.ico`" width="24" />
      <v-app-bar-title class="flex-0-0 ml-0">Practice Any Encounter GUI</v-app-bar-title>
      <v-btn href="#base-game" size="small" variant="text">Base Game</v-btn>
      <v-btn href="#extra" size="small" variant="text">Extra</v-btn>
      <v-btn href="#history" size="small" variant="text">History</v-btn>
      <template #append>
        <!-- button要素はVuetifyのリセットCSSで文字サイズを継承するため、sizeの指定を明示的に適用 -->
        <v-btn
          :aria-label="current === 'ja' ? 'Switch to English' : '日本語に切り替え'"
          size="small"
          style="font-size: var(--v-btn-size)"
          variant="text"
          @click="toggleLanguage"
        >
          {{ current === 'ja' ? 'en' : 'ja' }}
        </v-btn>
        <v-btn
          href="https://steamcommunity.com/sharedfiles/filedetails/?id=3433886304"
          rel="noopener noreferrer"
          size="small"
          target="_blank"
          variant="text"
        >
          Practice Any Encounter
        </v-btn>
        <v-btn
          aria-label="GitHub"
          :href="repository.url"
          icon="mdi-github"
          rel="noopener noreferrer"
          size="small"
          target="_blank"
        />
      </template>
    </v-app-bar>

    <v-main>
      <v-container class="pt-0">
        <EncounterSelector v-model:isLoading="isLoading" />
      </v-container>
    </v-main>
  </v-app>
</template>

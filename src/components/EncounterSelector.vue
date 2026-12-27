<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { useAutoRandom } from '@/composables/useAutoRandom'
import { useEncounterSelection } from '@/composables/useEncounterSelection'
import { useSheetListFile } from '@/composables/useSheetListFile'
import { encounters } from '@/encounters'
import type { EncounterName } from '@/encounters'
import { useAppT, useEncounterNameT } from '@/locales'
import { useEncounterHistoryStore } from '@/stores/encounterHistory'

const loading = defineModel<boolean>('isLoading', { required: true })
const isWebDemo = !window.sheetList
const baseUrl = import.meta.env.BASE_URL
const workshopPath = String.raw`C:\Program Files (x86)\Steam\steamapps\workshop\content\2132850\3433886304`
const encounterHistory = useEncounterHistoryStore()
const appT = useAppT()
const encounterT = useEncounterNameT()
const {
  handle: SheetListHandle,
  needsPermission,
  pick: pickSheetList,
  restore: restoreSheetList,
  clear: clearSheetList,
  write: writeSheetList,
} = useSheetListFile()
const { encounterName, selectedEncounter, selectedHistoryEncounter, selectRandomEncounter } =
  useEncounterSelection(writeSheetList, () => SheetListHandle.value !== null)
const autoRandom = useAutoRandom(
  selectRandomEncounter,
  () => SheetListHandle.value !== null && !loading.value,
)
watch(SheetListHandle, (handle) => {
  if (!handle) autoRandom.value = false
})

// 関数

/** エンカウンター選択用ラジオボタンの属性を生成する。色はencounters.tsの定義を使う */
const radioProps = (name: EncounterName) => {
  const color = encounters.find((encounter) => encounter.name === name)?.color
  return { baseColor: color, color, label: encounterT(name), value: name }
}

/** ファイル選択ダイアログを開き、選択されたファイルを保存して読み込む */
const getFile = async () => {
  loading.value = true
  try {
    const name = await pickSheetList()
    if (name) encounterName.value = name
  } finally {
    loading.value = false
  }
}

/** ファイルハンドルをクリアする */
const clearHandle = async () => {
  loading.value = true
  try {
    await clearSheetList()
    autoRandom.value = false
    encounterName.value = undefined
  } finally {
    loading.value = false
  }
}

const copyWorkshopPath = async () => {
  if (window.sheetList) {
    await window.sheetList.copyText(workshopPath)
  } else {
    await navigator.clipboard.writeText(workshopPath)
  }
}

// ライフサイクル
onMounted(async () => {
  // ハンドラの初期化
  const name = await restoreSheetList()
  if (name) {
    encounterName.value = name
  }
})
</script>

<template>
  <v-sheet
    class="position-sticky encounter-toolbar pt-4 pb-2 d-flex align-center flex-wrap gc-2"
    color="background"
  >
    <span class="flex-0-0" style="width: 256px">
      {{ appT('encounter') }}:
      {{ encounterName ? encounterT(encounterName) : appT('notSelected') }}
    </span>

    <v-btn
      color="reflecting"
      :disabled="SheetListHandle == null || loading"
      @click="selectRandomEncounter"
    >
      {{ appT('random') }}
    </v-btn>
    <v-checkbox
      v-model="autoRandom"
      base-color="reflecting"
      color="reflecting"
      density="compact"
      :disabled="SheetListHandle == null || loading"
      hide-details
      :label="appT('repeatRandom')"
    />
    <v-btn v-if="SheetListHandle == null" color="moonlit" :disabled="loading" @click="getFile()">
      {{ appT('selectFile') }}
    </v-btn>
    <v-btn
      v-if="SheetListHandle != null || needsPermission"
      color="moonlit"
      :disabled="loading"
      @click="clearHandle"
    >
      {{ appT('clear') }}
    </v-btn>
    <div v-if="SheetListHandle == null">
      <v-btn
        aria-label="copy path"
        color="moonlit"
        density="comfortable"
        :disabled="loading"
        icon="mdi-content-copy"
        rounded
        title="copy path"
        @click="copyWorkshopPath"
      />
      <span v-if="SheetListHandle == null">
        {{ workshopPath }}
      </span>
    </div>
  </v-sheet>

  <v-alert v-if="isWebDemo" class="my-2" type="info" variant="tonal">
    Web demo: This page uses the browser's File System Access API (showOpenFilePicker()). Browser
    security restrictions prevent it from accessing protected folders such as Steam's Program Files
    Workshop folder, so it cannot update the mod's SheetList.csv. Use the Windows desktop app to
    change the mod.
  </v-alert>

  <v-form
    :aria-disabled="SheetListHandle == null"
    :class="{ 'opacity-50': SheetListHandle == null }"
    :disabled="SheetListHandle == null"
    @submit.prevent
  >
    <!-- 一括非活性化のためv-formを使用 -->
    <v-sheet id="base-game">
      <!-- エリアの順番はロビーの表示順、エンカウンターの順番はTitles_Enemy.csv順 -->
      <!-- Base Game -->
      <div class="d-flex align-center area-row pa-1">
        <v-img
          alt="Kingdom Outskirts"
          class="area-image"
          :src="`${baseUrl}stage_title_en_0000.png`"
          width="128"
        />
        <v-radio-group v-model="selectedEncounter" hide-details inline>
          <v-radio v-bind="radioProps('bella0')" />
          <v-radio v-bind="radioProps('bella1')" />
          <v-radio v-bind="radioProps('bella2')" />
          <v-radio v-bind="radioProps('sohko0')" />
          <v-radio v-bind="radioProps('sohko1')" />
          <v-radio v-bind="radioProps('sohko2')" />
          <v-radio v-bind="radioProps('pinelta0')" />
          <v-radio v-bind="radioProps('pinelta1')" />
          <v-radio v-bind="radioProps('pinelta2')" />
          <v-radio v-bind="radioProps('rem0')" />
          <v-radio v-bind="radioProps('rem1')" />
          <v-radio v-bind="radioProps('rem2')" />
          <v-radio v-bind="radioProps('maxi0')" />
          <v-radio v-bind="radioProps('maxi1')" />
          <v-radio v-bind="radioProps('maxi2')" />
        </v-radio-group>
      </div>

      <div class="d-flex align-center area-row pa-1">
        <v-img
          alt="Scholar's Nest"
          class="area-image"
          :src="`${baseUrl}stage_title_en_0001.png`"
          width="128"
        />
        <v-radio-group v-model="selectedEncounter" hide-details inline>
          <v-radio v-bind="radioProps('menna0')" />
          <v-radio v-bind="radioProps('menna1')" />
          <v-radio v-bind="radioProps('azel0')" />
          <v-radio v-bind="radioProps('azel1')" />
          <v-radio v-bind="radioProps('saya0')" />
          <v-radio v-bind="radioProps('twili0')" />
          <v-radio v-bind="radioProps('twili1')" />
        </v-radio-group>
      </div>

      <div class="d-flex align-center area-row pa-1">
        <v-img
          alt="King's Arsenal"
          class="area-image"
          :src="`${baseUrl}stage_title_en_0002.png`"
          width="128"
        />
        <v-radio-group v-model="selectedEncounter" hide-details inline>
          <v-radio v-bind="radioProps('mink0')" />
          <v-radio v-bind="radioProps('mink1')" />
          <v-radio v-bind="radioProps('ranxin0')" />
          <v-radio v-bind="radioProps('ranxin1')" />
          <v-radio v-bind="radioProps('tassha0')" />
          <v-radio v-bind="radioProps('merran0')" />
          <v-radio v-bind="radioProps('merran1')" />
        </v-radio-group>
      </div>

      <div class="d-flex align-center area-row pa-1">
        <v-img
          alt="The Red Darkhouse"
          class="area-image"
          :src="`${baseUrl}stage_title_en_0003.png`"
          width="128"
        />
        <v-radio-group v-model="selectedEncounter" hide-details inline>
          <v-radio v-bind="radioProps('karsi0')" />
          <v-radio v-bind="radioProps('kuupi0')" />
          <v-radio v-bind="radioProps('kuupi1')" />
          <v-radio v-bind="radioProps('illie0')" />
          <v-radio v-bind="radioProps('illie1')" />
          <v-radio v-bind="radioProps('ranalie0')" />
          <v-radio v-bind="radioProps('ranalie1')" />
        </v-radio-group>
      </div>

      <div class="d-flex align-center area-row pa-1">
        <v-img
          alt="Churchmouse Streets"
          class="area-image"
          :src="`${baseUrl}stage_title_en_0004.png`"
          width="128"
        />
        <v-radio-group v-model="selectedEncounter" hide-details inline>
          <v-radio v-bind="radioProps('orn0')" />
          <v-radio v-bind="radioProps('orn1')" />
          <v-radio v-bind="radioProps('nimiaus0')" />
          <v-radio v-bind="radioProps('nimiaus1')" />
          <v-radio v-bind="radioProps('megvaro0')" />
          <v-radio v-bind="radioProps('matti0')" />
          <v-radio v-bind="radioProps('matti1')" />
        </v-radio-group>
      </div>

      <div class="d-flex align-center area-row pa-1">
        <v-img
          alt="Emerald Lakeside"
          class="area-image"
          :src="`${baseUrl}stage_title_en_0005.png`"
          width="128"
        />
        <v-radio-group v-model="selectedEncounter" hide-details inline>
          <v-radio v-bind="radioProps('mav0')" />
          <v-radio v-bind="radioProps('mav1')" />
          <v-radio v-bind="radioProps('jaylette0')" />
          <v-radio v-bind="radioProps('jaylette1')" />
          <v-radio v-bind="radioProps('blush0')" />
          <v-radio v-bind="radioProps('avy0')" />
          <v-radio v-bind="radioProps('avy1')" />
        </v-radio-group>
      </div>

      <div class="d-flex align-center area-row pa-1">
        <v-img
          alt="The Pale Keep"
          class="area-image"
          :src="`${baseUrl}stage_title_en_0006.png`"
          width="128"
        />
        <v-radio-group v-model="selectedEncounter" hide-details inline>
          <v-radio v-bind="radioProps('staff0')" />
          <v-radio v-bind="radioProps('knives0')" />
          <v-radio v-bind="radioProps('axe0')" />
          <v-radio v-bind="radioProps('spearshield0')" />
          <v-radio v-bind="radioProps('harp0')" />
        </v-radio-group>
      </div>

      <div class="d-flex align-center area-row pa-1">
        <v-img
          alt="Moonlit Pinnacle"
          class="area-image"
          :src="`${baseUrl}stage_title_en_0007.png`"
          width="128"
        />
        <v-radio-group v-model="selectedEncounter" hide-details inline>
          <v-radio v-bind="radioProps('shira0')" />
          <v-radio v-bind="radioProps('shira1')" />
        </v-radio-group>
      </div>
    </v-sheet>

    <v-sheet id="extra" class="mt-2">
      <!-- Extra -->
      <div class="d-flex align-center area-row pa-1">
        <v-img
          alt="Crack in the Geode"
          class="area-image"
          :src="`${baseUrl}stage_title_en_0008.png`"
          width="128"
        />
        <v-radio-group v-model="selectedEncounter" hide-details inline>
          <v-radio v-bind="radioProps('plee0')" />
          <v-radio v-bind="radioProps('plee1')" />
          <v-radio v-bind="radioProps('plee2')" />
          <v-radio v-bind="radioProps('whit0')" />
          <v-radio v-bind="radioProps('whit1')" />
          <v-radio v-bind="radioProps('whit2')" />
          <v-radio v-bind="radioProps('tap0')" />
          <v-radio v-bind="radioProps('tap1')" />
          <v-radio v-bind="radioProps('tap2')" />
        </v-radio-group>
      </div>

      <div class="d-flex align-center area-row pa-1">
        <v-img
          alt="Darkhouse Depths"
          class="area-image"
          :src="`${baseUrl}stage_title_en_0010.png`"
          width="128"
        />
        <v-radio-group v-model="selectedEncounter" hide-details inline>
          <v-radio v-bind="radioProps('laiza0')" />
          <v-radio v-bind="radioProps('laiza1')" />
          <v-radio v-bind="radioProps('taurus0')" />
          <v-radio v-bind="radioProps('taurus1')" />
          <v-radio v-bind="radioProps('arinae0')" />
          <v-radio v-bind="radioProps('farrah0')" />
          <v-radio v-bind="radioProps('farrah1')" />
        </v-radio-group>
      </div>

      <div class="d-flex align-center area-row pa-1">
        <v-img
          alt="Subterra Sanctum"
          class="area-image"
          :src="`${baseUrl}stage_title_en_0009.png`"
          width="128"
        />
        <v-radio-group v-model="selectedEncounter" hide-details inline>
          <v-radio v-bind="radioProps('rih0')" />
          <v-radio v-bind="radioProps('rih1')" />
          <v-radio v-bind="radioProps('capricorn0')" />
          <v-radio v-bind="radioProps('capricorn1')" />
          <v-radio v-bind="radioProps('bloom0')" />
          <v-radio v-bind="radioProps('mell0')" />
          <v-radio v-bind="radioProps('mell1')" />
        </v-radio-group>
      </div>

      <div class="d-flex align-center area-row pa-1">
        <v-img
          alt="Atelier Aurum"
          class="area-image"
          :src="`${baseUrl}stage_title_en_0011.png`"
          width="128"
        />
        <v-radio-group v-model="selectedEncounter" hide-details inline>
          <v-radio v-bind="radioProps('stella0')" />
          <v-radio v-bind="radioProps('stella1')" />
          <v-radio v-bind="radioProps('scorpio0')" />
          <v-radio v-bind="radioProps('scorpio1')" />
          <v-radio v-bind="radioProps('spell0')" />
          <v-radio v-bind="radioProps('asha0')" />
          <v-radio v-bind="radioProps('asha1')" />
        </v-radio-group>
      </div>

      <div class="d-flex align-center area-row pa-1">
        <v-img
          alt="Looping Hallway"
          class="area-image"
          :src="`${baseUrl}stage_title_en_0012.png`"
          width="128"
        />
        <v-radio-group v-model="selectedEncounter" hide-details inline>
          <v-radio v-bind="radioProps('tetrahedron0')" />
          <v-radio v-bind="radioProps('hexahedron0')" />
          <v-radio v-bind="radioProps('octahedron0')" />
          <v-radio v-bind="radioProps('dodecahedron0')" />
          <v-radio v-bind="radioProps('icosahedron0')" />
        </v-radio-group>
      </div>

      <div class="d-flex align-center area-row pa-1">
        <v-img
          alt="Reflecting Pool"
          class="area-image"
          :src="`${baseUrl}stage_title_en_0013.png`"
          width="128"
        />
        <v-radio-group v-model="selectedEncounter" hide-details inline>
          <v-radio v-bind="radioProps('witch0')" />
          <v-radio v-bind="radioProps('witch1')" />
        </v-radio-group>
      </div>
    </v-sheet>
    <v-sheet id="history" class="mt-2">
      <!-- Extra -->
      <div class="d-flex align-center area-row pa-1">
        <!-- valueはエンカウンター名のため、履歴内の同じ名前がすべて選択状態になるのは許容する -->
        <v-radio-group v-model="selectedHistoryEncounter" hide-details>
          <v-radio
            v-for="(item, index) in encounterHistory.history"
            :key="`${index}-${item}`"
            v-bind="radioProps(item)"
            :label="`${index + 1}. ${encounterT(item)}`"
          />
        </v-radio-group>
      </div>
    </v-sheet>
  </v-form>
</template>

<style scoped>
/* 固定ヘッダーの上に配置するためのスタイル */
.encounter-toolbar {
  top: var(--v-layout-top);
  z-index: 1;
}

/* 選択されているエリアの背景色を変更 Historyは除く */
.area-row:not(#history .area-row):has(:deep(input:checked)) {
  background-color: rgba(var(--v-theme-on-surface), 0.08);
}

/* エリア間に線を引く */
/* ファイル名はstageだが、ゲーム内ではareaと呼ばれている */
.area-row + .area-row {
  border-top: thin solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.area-image {
  flex: 0 0 200px;
}

/* 固定ヘッダーと操作欄に隠れないようにする */
#base-game,
#extra,
#history {
  scroll-margin-top: calc(var(--v-layout-top) + 96px);
}
</style>

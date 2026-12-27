import { computed, ref } from 'vue'
import { encounters, getSheetListText } from '@/encounters'
import type { EncounterName } from '@/encounters'
import { useEncounterHistoryStore } from '@/stores/encounterHistory'

/** エンカウンターの選択状態を管理し、選択内容を書き込む */
export const useEncounterSelection = (
  writeSheetList: (text: string) => Promise<void>,
  isFileAvailable: () => boolean,
) => {
  const encounterName = ref<EncounterName | undefined>(undefined)
  const encounterHistory = useEncounterHistoryStore()

  /** 選択状態を先に更新してスプレッドシートへ書き込む。失敗した場合は元に戻す */
  const selectEncounter = async (name: EncounterName, addHistory: boolean) => {
    if (encounterName.value === name) return
    const previousName = encounterName.value
    encounterName.value = name
    try {
      await writeSheetList(getSheetListText(name))
    } catch (error) {
      encounterName.value = isFileAvailable() ? previousName : undefined
      throw error
    }
    if (addHistory) encounterHistory.add(name)
  }

  const selectedEncounter = computed({
    get: () => encounterName.value,
    set: (name: EncounterName | undefined) => {
      if (name) selectEncounter(name, true)
    },
  })

  /** 履歴から選択した場合は履歴を変更しない */
  const selectedHistoryEncounter = computed({
    get: () => encounterName.value,
    set: (name: EncounterName | undefined) => {
      if (name) selectEncounter(name, false)
    },
  })

  /** ランダムでエンカウンターを選択する 現在以外の候補から */
  const selectRandomEncounter = () => {
    const candidates = encounters.filter((encounter) => encounter.name !== encounterName.value)
    const selected = candidates[Math.floor(Math.random() * candidates.length)]
    if (!selected) throw new Error(`No encounters available in ${candidates}`)
    selectEncounter(selected.name, true)
  }

  return {
    encounterName,
    selectEncounter,
    selectedEncounter,
    selectedHistoryEncounter,
    selectRandomEncounter,
  }
}

import { ref } from 'vue'
import { defineStore } from 'pinia'
import { getStorageKey } from '@/consts'
import { encounters } from '@/encounters'
import type { EncounterName } from '@/encounters'

const KEY = getStorageKey('encounter-history')
const MAX_HISTORY = 100

const isEncounterName = (value: unknown): value is EncounterName =>
  typeof value === 'string' && encounters.some((encounter) => encounter.name === value)

/** 保存された履歴を読み込む。JSONが壊れている場合は履歴なしとして扱う */
const readSavedHistory = (): unknown => {
  const saved = localStorage.getItem(KEY)
  if (saved === null) return []

  try {
    return JSON.parse(saved)
  } catch (error) {
    console.warn('Broken encounter history JSON. Ignoring it.', error)
    return []
  }
}

export const useEncounterHistoryStore = defineStore('encounterHistory', () => {
  const parsed = readSavedHistory()
  const history = ref<EncounterName[]>([])
  // JSON.parseの結果が配列でないか、配列の要素がすべてEncounterNameでない場合は無効
  if (!Array.isArray(parsed) || !parsed.every(isEncounterName)) {
    localStorage.removeItem(KEY)
    throw new Error('Invalid encounter history. Removed it from localStorage.')
  }
  history.value = parsed
    .filter((name, index) => index === 0 || name !== parsed[index - 1])
    .slice(0, MAX_HISTORY)

  const add = (name: EncounterName) => {
    if (history.value[0] === name) return

    const updated = [name, ...history.value].slice(0, MAX_HISTORY)
    localStorage.setItem(KEY, JSON.stringify(updated))
    history.value = updated
  }

  return { history, add }
})

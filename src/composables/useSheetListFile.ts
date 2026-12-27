import { computed, readonly, shallowRef } from 'vue'
import { useWebSheetListFile } from './useWebSheetListFile'

export const useSheetListFile = () => {
  const desktop = window.sheetList
  if (!desktop) return useWebSheetListFile()

  const handle = shallowRef<true | null>(null)
  const needsPermission = computed(() => false)
  let selectionVersion = 0

  const pick = async () => {
    const version = ++selectionVersion
    const name = await desktop.pick()
    if (version !== selectionVersion || !name) return null
    handle.value = true
    return name
  }

  const restore = async () => {
    const version = selectionVersion
    const name = await desktop.restore()
    if (version !== selectionVersion || !name) return null
    handle.value = true
    return name
  }

  const clear = async () => {
    selectionVersion++
    await desktop.clear()
    handle.value = null
  }

  const write = async (text: string) => {
    if (!handle.value) throw new Error('No file selected')
    try {
      await desktop.write(text)
    } catch (error) {
      handle.value = null
      throw error
    }
  }

  return { handle: readonly(handle), needsPermission, pick, restore, clear, write }
}

import { computed, readonly, shallowRef } from 'vue'
import { getStorageKey } from '@/consts'
import { getEncounterName } from '@/encounters'
import { clearFileHandle, loadFileHandle, saveFileHandle } from '@/storage/fileHandleStorage'

export const useWebSheetListFile = () => {
  const handle = shallowRef<FileSystemFileHandle | null>(null)
  const pendingHandle = shallowRef<FileSystemFileHandle | null>(null)
  const needsPermission = computed(() => pendingHandle.value !== null)
  let selectionVersion = 0

  const readEncounter = async (fileHandle: FileSystemFileHandle) => {
    if (fileHandle.name !== 'SheetList.csv') throw new Error('Please select a SheetList.csv')
    const file = await fileHandle.getFile()
    return getEncounterName(await file.text())
  }

  const pick = async () => {
    selectionVersion++
    const [fileHandle] = await window.showOpenFilePicker({
      id: getStorageKey('csv'),
      types: [{ description: 'CSV files', accept: { 'text/csv': ['.csv'] } }],
      excludeAcceptAllOption: true,
    })
    if (!fileHandle) throw new Error('No file selected')

    let permission = await fileHandle.queryPermission({ mode: 'readwrite' })
    if (permission !== 'granted') {
      permission = await fileHandle.requestPermission({ mode: 'readwrite' })
    }
    if (permission !== 'granted') throw new Error('Permission denied')

    const encounterName = await readEncounter(fileHandle)
    await saveFileHandle(fileHandle)
    handle.value = fileHandle
    pendingHandle.value = null
    return encounterName
  }

  const restore = async () => {
    const version = selectionVersion
    const fileHandle = await loadFileHandle()
    if (!fileHandle) return null
    const permission = await fileHandle.queryPermission({ mode: 'readwrite' })
    if (version !== selectionVersion) return null
    if (permission !== 'granted') {
      pendingHandle.value = fileHandle
      return null
    }
    const encounterName = await readEncounter(fileHandle)
    if (version !== selectionVersion) return null
    handle.value = fileHandle
    return encounterName
  }

  const clear = async () => {
    selectionVersion++
    await clearFileHandle()
    handle.value = null
    pendingHandle.value = null
  }

  const write = async (text: string) => {
    const current = handle.value
    if (!current) throw new Error('No file handle available')
    const permission = await current.queryPermission({ mode: 'readwrite' })
    if (permission !== 'granted') {
      if (handle.value === current) {
        selectionVersion++
        pendingHandle.value = current
        handle.value = null
      }
      throw new Error('Permission denied')
    }
    const writable = await current.createWritable()
    await writable.write(text)
    await writable.close()
  }

  return { handle: readonly(handle), needsPermission, pick, restore, clear, write }
}

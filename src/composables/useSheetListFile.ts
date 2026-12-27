import { computed, readonly, shallowRef } from 'vue'
import { getStorageKey } from '@/consts'
import { getEncounterName } from '@/encounters'
import { clearFileHandle, loadFileHandle, saveFileHandle } from '@/storage/fileHandleStorage'

/** スプレッドシートファイルの選択、復元、解除、読み書きを扱う */
export const useSheetListFile = () => {
  const handle = shallowRef<FileSystemFileHandle | null>(null)
  const pendingHandle = shallowRef<FileSystemFileHandle | null>(null)
  const needsPermission = computed(() => pendingHandle.value !== null)
  let selectionVersion = 0

  const readEncounter = async (fileHandle: FileSystemFileHandle) => {
    if (fileHandle.name !== 'SheetList.csv') {
      throw new Error('Please select a SheetList.csv')
    }

    const file = await fileHandle.getFile()
    return getEncounterName(await file.text())
  }

  /** ファイル選択ダイアログを開き、選択されたファイルを保存する */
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

  /** 保存済みのファイルハンドルを復元し、エンカウンター名を返す */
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

  /** 保留中のファイルハンドルに対してアクセス権を要求し、エンカウンター名を返す */
  const requestAccess = async () => {
    const fileHandle = pendingHandle.value
    if (!fileHandle) throw new Error('No file handle available')

    const version = ++selectionVersion
    const permission = await fileHandle.requestPermission({ mode: 'readwrite' })
    if (permission !== 'granted') throw new Error('Permission denied')

    const encounterName = await readEncounter(fileHandle)
    if (version !== selectionVersion) return null
    handle.value = fileHandle
    pendingHandle.value = null
    return encounterName
  }

  /** ファイルハンドルをクリアする */
  const clear = async () => {
    selectionVersion++
    await clearFileHandle()
    handle.value = null
    pendingHandle.value = null
  }

  /** ファイルにテキストを書き込む */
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

  return { handle: readonly(handle), needsPermission, pick, restore, requestAccess, clear, write }
}

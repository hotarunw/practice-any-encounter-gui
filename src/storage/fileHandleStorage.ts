import { getStorageKey } from '@/consts'

const DATABASE_NAME = getStorageKey('file-handles')
const STORE_NAME = 'handles'
const HANDLE_KEY = 'SheetList'

/** IndexedDBのファイルハンドル保存用データベースを開く */
const openDatabase = (): Promise<IDBDatabase | null> => {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null)
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, 1)

    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) {
        request.result.createObjectStore(STORE_NAME)
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

/** ファイルハンドルをIndexedDBに保存する */
export const saveFileHandle = async (handle: FileSystemFileHandle): Promise<void> => {
  const database = await openDatabase()
  if (!database) {
    return
  }

  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite')
      transaction.objectStore(STORE_NAME).put(handle, HANDLE_KEY)
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => reject(transaction.error)
      transaction.onabort = () =>
        reject(transaction.error ?? new Error('IndexedDB Transaction aborted'))
    })
  } finally {
    database.close()
  }
}

/** IndexedDBから保存済みのファイルハンドルを削除する */
export const clearFileHandle = async (): Promise<void> => {
  const database = await openDatabase()
  if (!database) {
    return
  }

  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite')
      transaction.objectStore(STORE_NAME).delete(HANDLE_KEY)
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => reject(transaction.error)
      transaction.onabort = () => reject(transaction.error ?? new Error('Transaction aborted'))
    })
  } finally {
    database.close()
  }
}

/** IndexedDBから保存済みのファイルハンドルを読み込む */
export const loadFileHandle = async (): Promise<FileSystemFileHandle | null> => {
  const database = await openDatabase()
  if (!database) {
    return null
  }

  try {
    return await new Promise<FileSystemFileHandle | null>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readonly')
      const request = transaction.objectStore(STORE_NAME).get(HANDLE_KEY)
      request.onsuccess = () => resolve(request.result as FileSystemFileHandle | null)
      request.onerror = () => reject(request.error)
    })
  } finally {
    database.close()
  }
}

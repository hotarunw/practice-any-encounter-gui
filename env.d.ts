/// <reference types="vite/client" />

interface OpenFilePickerOptions {
  id?: string
  multiple?: boolean
  excludeAcceptAllOption?: boolean
  types?: Array<{
    description?: string
    accept: Record<string, string[]>
  }>
}

interface Window {
  showOpenFilePicker(options?: OpenFilePickerOptions): Promise<FileSystemFileHandle[]>
  sheetList?: {
    pick(): Promise<import('./src/encounters').EncounterName | null>
    restore(): Promise<import('./src/encounters').EncounterName | null>
    clear(): Promise<void>
    write(text: string): Promise<void>
    copyText(text: string): Promise<void>
  }
}

interface FileSystemHandle {
  queryPermission(options?: { mode?: 'read' | 'readwrite' }): Promise<PermissionState>
  requestPermission(options?: { mode?: 'read' | 'readwrite' }): Promise<PermissionState>
}

import { app, BrowserWindow, clipboard, dialog, ipcMain, shell } from 'electron'
import { randomUUID } from 'node:crypto'
import { open, readFile, rename, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { getEncounterName } from '../src/encounters.js'

let selectedPath: string | null = null
let mainWindow: BrowserWindow
let operation = Promise.resolve()

const serialize = <T>(fn: () => Promise<T>): Promise<T> => {
  const result = operation.then(fn)
  operation = result.then(
    () => undefined,
    () => undefined,
  )
  return result
}

const storagePath = () => path.join(app.getPath('userData'), 'sheet-list.json')

const readEncounter = async (filePath: string) => {
  if (path.basename(filePath) !== 'SheetList.csv') {
    throw new Error('Please select a SheetList.csv')
  }
  const file = await open(filePath, 'r+')
  try {
    if (!(await file.stat()).isFile()) throw new Error('Please select a file')
    return getEncounterName(await file.readFile({ encoding: 'utf8' }))
  } finally {
    await file.close()
  }
}

const loadSavedPath = async () => {
  let contents: string
  try {
    contents = await readFile(storagePath(), 'utf8')
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null
    throw error
  }
  const value: unknown = JSON.parse(contents)
  if (typeof value !== 'string' || !path.isAbsolute(value)) {
    throw new Error('Invalid saved file path')
  }
  return value
}

const registerHandlers = () => {
  ipcMain.handle('sheet-list:pick', (event) => {
    if (event.sender !== mainWindow.webContents) throw new Error('Invalid sender')
    return serialize(async () => {
      const result = await dialog.showOpenDialog(mainWindow, {
        properties: ['openFile'],
        filters: [{ name: 'CSV files', extensions: ['csv'] }],
      })
      if (result.canceled) return null
      const filePath = result.filePaths[0]
      if (!filePath) throw new Error('No file selected')
      const name = await readEncounter(filePath)
      await writeFile(storagePath(), JSON.stringify(filePath), 'utf8')
      selectedPath = filePath
      return name
    })
  })

  ipcMain.handle('sheet-list:restore', (event) => {
    if (event.sender !== mainWindow.webContents) throw new Error('Invalid sender')
    return serialize(async () => {
      const filePath = await loadSavedPath()
      if (!filePath) return null
      const name = await readEncounter(filePath)
      selectedPath = filePath
      return name
    })
  })

  ipcMain.handle('sheet-list:clear', (event) => {
    if (event.sender !== mainWindow.webContents) throw new Error('Invalid sender')
    return serialize(async () => {
      await rm(storagePath(), { force: true })
      selectedPath = null
    })
  })

  ipcMain.handle('sheet-list:write', (event, text: unknown) => {
    if (event.sender !== mainWindow.webContents) throw new Error('Invalid sender')
    return serialize(async () => {
      if (typeof text !== 'string') throw new Error('Invalid file content')
      getEncounterName(text)
      if (!selectedPath) throw new Error('No file selected')
      const filePath = selectedPath
      const temporaryPath = path.join(path.dirname(filePath), `.sheet-list-${randomUUID()}.tmp`)
      try {
        await readEncounter(filePath)
        await writeFile(temporaryPath, text, { encoding: 'utf8', flag: 'wx' })
        await rename(temporaryPath, filePath)
      } catch (error) {
        selectedPath = null
        throw error
      } finally {
        await rm(temporaryPath, { force: true })
      }
    })
  })

  ipcMain.handle('clipboard:write-text', (event, text: unknown) => {
    if (event.sender !== mainWindow.webContents || typeof text !== 'string') {
      throw new Error('Invalid clipboard request')
    }
    clipboard.writeText(text)
  })
}

const createWindow = async () => {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 900,
    icon: path.join(app.getAppPath(), 'electron', 'icon.ico'),
    webPreferences: {
      preload: path.join(app.getAppPath(), 'electron', 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  })

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    const parsed = new URL(url)
    if (
      parsed.protocol === 'https:' &&
      ['github.com', 'steamcommunity.com'].includes(parsed.hostname)
    ) {
      void shell.openExternal(url).catch(console.error)
    }
    return { action: 'deny' }
  })
  mainWindow.webContents.on('will-navigate', (event) => event.preventDefault())
  await mainWindow.loadFile(path.join(app.getAppPath(), 'dist', 'index.html'))
}

if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (mainWindow.isMinimized()) mainWindow.restore()
    mainWindow.focus()
  })
  app
    .whenReady()
    .then(async () => {
      registerHandlers()
      await createWindow()
    })
    .catch((error: unknown) => {
      dialog.showErrorBox('Application error', String(error))
      app.quit()
    })
}

app.on('window-all-closed', () => app.quit())

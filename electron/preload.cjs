const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('sheetList', {
  pick: () => ipcRenderer.invoke('sheet-list:pick'),
  restore: () => ipcRenderer.invoke('sheet-list:restore'),
  clear: () => ipcRenderer.invoke('sheet-list:clear'),
  write: (text) => ipcRenderer.invoke('sheet-list:write', text),
  copyText: (text) => ipcRenderer.invoke('clipboard:write-text', text),
})

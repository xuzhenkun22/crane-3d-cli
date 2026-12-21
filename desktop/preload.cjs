const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('craneDesktop', {
  saveExport: (filename, bytes) => ipcRenderer.invoke('export:save', filename, bytes),
})

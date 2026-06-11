const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  loadContent: () => ipcRenderer.invoke('load-content'),
  saveContent: (content) => ipcRenderer.invoke('save-content', content),
  openFileDialog: () => ipcRenderer.invoke('open-file-dialog'),
  saveFileDialog: (content, defaultPath) => ipcRenderer.invoke('save-file-dialog', content, defaultPath),
  writeFile: (filePath, content) => ipcRenderer.invoke('write-file', filePath, content),
  exportPdf: (htmlContent) => ipcRenderer.invoke('export-pdf', htmlContent),
  selectFolder: () => ipcRenderer.invoke('select-folder'),
  readFolder: (folderPath) => ipcRenderer.invoke('read-folder', folderPath),
  getSystemPlaces: () => ipcRenderer.invoke('get-system-places'),
  createNewFile: (folderPath, fileName) => ipcRenderer.invoke('create-new-file', folderPath, fileName),
  readFileByPath: (filePath) => ipcRenderer.invoke('read-file-by-path', filePath),
  openInBrowserWindow: (url) => ipcRenderer.send('open-in-browser-window', url),
  scanAllNotes: (rootPath) => ipcRenderer.invoke('scan-all-notes', rootPath),
  moveToBin: (filePath, rootPath) => ipcRenderer.invoke('move-to-bin', filePath, rootPath),
  getBinFiles: (rootPath) => ipcRenderer.invoke('get-bin-files', rootPath),
  restoreFile: (id, rootPath) => ipcRenderer.invoke('restore-file', id, rootPath),
  deletePermanently: (id, rootPath) => ipcRenderer.invoke('delete-permanently', id, rootPath),
  emptyBin: (rootPath) => ipcRenderer.invoke('empty-bin', rootPath),
  cleanOldBinFiles: (rootPath) => ipcRenderer.invoke('clean-old-bin-files', rootPath),
  getDefaultNotesDirectory: () => ipcRenderer.invoke('get-default-notes-directory'),
  window: {
    minimize: () => ipcRenderer.send('window-minimize'),
    maximize: () => ipcRenderer.send('window-maximize'),
    close: () => ipcRenderer.send('window-close')
  }
});

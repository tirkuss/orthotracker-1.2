import { contextBridge, ipcRenderer } from 'electron'

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  readPatients: () => ipcRenderer.invoke('read-patients'),
  writePatients: (patients: any) => ipcRenderer.invoke('write-patients', patients),
  selectAndSavePhoto: (patientId: string) => ipcRenderer.invoke('select-and-save-photo', patientId),
  getPhotoUrl: (filePath: string) => ipcRenderer.invoke('get-photo-url', filePath),
  deletePhoto: (filePath: string) => ipcRenderer.invoke('delete-photo', filePath),
  exportData: (data: any, fileName: string) => ipcRenderer.invoke('export-data', data, fileName),
  importData: () => ipcRenderer.invoke('import-data'),
})

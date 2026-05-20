import { app, BrowserWindow, ipcMain, dialog, protocol, net } from 'electron'
import path from 'node:path'
import fs from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// process.env.DIST = path.join(__dirname, '../dist')
// process.env.VITE_PUBLIC = app.isPackaged ? process.env.DIST : path.join(process.env.DIST, '../public')

let win: BrowserWindow | null

// Register a custom protocol for loading local photos safely
protocol.registerSchemesAsPrivileged([
  { scheme: 'photo', privileges: { bypassCSP: true, standard: true, secure: true, supportFetchAPI: true } }
])

function createWindow() {
  win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.mjs'),
      webSecurity: true,
    },
  })

  protocol.handle('photo', (request) => {
    const url = request.url.replace('photo://', '')
    return net.fetch(`file://${url}`)
  })

  if (process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL)
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'))
  }
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
    win = null
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

app.whenReady().then(createWindow)

// IPC handlers for storage and photo management
const STORAGE_PATH = path.join(app.getPath('userData'), 'patients.json')
const PHOTOS_DIR = path.join(app.getPath('userData'), 'patient-photos')

async function ensurePhotosDir() {
  try {
    await fs.access(PHOTOS_DIR)
  } catch {
    await fs.mkdir(PHOTOS_DIR, { recursive: true })
  }
}

ipcMain.handle('read-patients', async () => {
  try {
    const data = await fs.readFile(STORAGE_PATH, 'utf-8')
    return JSON.parse(data)
  } catch {
    return []
  }
})

ipcMain.handle('write-patients', async (_, patients) => {
  await fs.writeFile(STORAGE_PATH, JSON.stringify(patients, null, 2))
})

ipcMain.handle('select-and-save-photo', async (_, patientId) => {
  const result = await dialog.showOpenDialog({
    properties: ['openFile'],
    filters: [{ name: 'Images', extensions: ['jpg', 'png', 'jpeg', 'webp'] }]
  })

  if (result.canceled || result.filePaths.length === 0) return null

  await ensurePhotosDir()
  const srcPath = result.filePaths[0]
  const ext = path.extname(srcPath)
  const fileName = `${patientId}_${Date.now()}${ext}`
  const destPath = path.join(PHOTOS_DIR, fileName)

  await fs.copyFile(srcPath, destPath)
  return destPath
})

ipcMain.handle('get-photo-url', async (_, filePath) => {
  // Convert absolute path to our custom photo:// protocol
  return `photo://${filePath.replace(/\\/g, '/')}`
})

ipcMain.handle('delete-photo', async (_, filePath) => {
  try {
    await fs.unlink(filePath)
  } catch {
    // ignore
  }
})

ipcMain.handle('export-data', async (_, data, fileName) => {
  const result = await dialog.showSaveDialog({
    defaultPath: fileName,
    filters: [{ name: 'JSON', extensions: ['json'] }]
  })
  if (!result.canceled && result.filePath) {
    await fs.writeFile(result.filePath, JSON.stringify(data, null, 2))
    return true
  }
  return false
})

ipcMain.handle('import-data', async () => {
  const result = await dialog.showOpenDialog({
    filters: [{ name: 'JSON', extensions: ['json'] }]
  })
  if (!result.canceled && result.filePaths.length > 0) {
    const data = await fs.readFile(result.filePaths[0], 'utf-8')
    return JSON.parse(data)
  }
  return null
})

const { app, BrowserWindow, Menu, dialog, ipcMain, net, protocol, session } = require('electron')
const { writeFile } = require('node:fs/promises')
const { extname, join } = require('node:path')
const { pathToFileURL } = require('node:url')

const page = 'app://crane/index.html'
const dist = join(__dirname, '..', 'dist')
const exportTypes = new Map([['.json', 'JSON'], ['.png', 'PNG'], ['.gif', 'GIF']])
const csp = [
  "default-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "object-src 'none'",
  "base-uri 'none'",
  "frame-src 'none'",
  "form-action 'none'",
].join('; ')

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } },
])

async function serveApp(request) {
  const { host, pathname } = new URL(request.url)
  const bundledFile = pathname === '/index.html' || pathname === '/mark.svg' ||
    /^\/assets\/[a-z0-9][a-z0-9_.-]*$/i.test(pathname)
  if (request.method !== 'GET' || host !== 'crane' || !bundledFile) {
    return new Response(null, { status: 404 })
  }
  try {
    const file = await net.fetch(pathToFileURL(join(dist, pathname.slice(1))).href)
    if (pathname !== '/index.html') return file
    const headers = new Headers(file.headers)
    headers.set('Content-Security-Policy', csp)
    return new Response(file.body, { status: file.status, headers })
  } catch {
    return new Response(null, { status: 404 })
  }
}

let saving = false
async function saveExport(event, filename, bytes) {
  const contents = event.sender
  const sender = event.senderFrame
  const owner = BrowserWindow.fromWebContents(contents)
  if (!owner || !sender || sender !== contents.mainFrame || sender.url !== page) {
    throw new Error('不允许从此页面导出文件')
  }
  const extension = typeof filename === 'string' ? extname(filename).toLowerCase() : ''
  const type = exportTypes.get(extension)
  if (!type || filename.length > 160 || /[<>:"/\\|?*\x00-\x1f]/.test(filename) ||
      !(bytes instanceof ArrayBuffer) || bytes.byteLength === 0 || bytes.byteLength > 128 * 1024 * 1024) {
    throw new Error('导出文件的格式、名称或大小不受支持')
  }
  if (saving) return false
  saving = true
  try {
    const { canceled, filePath } = await dialog.showSaveDialog(owner, {
      title: '另存为',
      defaultPath: join(app.getPath('downloads'), filename),
      filters: [{ name: `${type} 文件`, extensions: [extension.slice(1)] }],
    })
    if (canceled || !filePath) return false
    if (extname(filePath).toLowerCase() !== extension) throw new Error(`请保留 ${extension} 文件扩展名`)
    try {
      await writeFile(filePath, Buffer.from(bytes))
    } catch {
      throw new Error('未能写入导出文件，请选择有写入权限的位置后重试')
    }
    return true
  } finally {
    saving = false
  }
}

async function openWindow() {
  const window = new BrowserWindow({
    title: '起重机 3D 选型',
    width: 1440,
    height: 900,
    minWidth: 680,
    minHeight: 540,
    backgroundColor: '#0e1115',
    webPreferences: {
      preload: join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
  })
  window.on('page-title-updated', event => event.preventDefault())
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  window.webContents.on('will-navigate', event => event.preventDefault())
  await window.loadURL(page)
}

app.whenReady().then(async () => {
  Menu.setApplicationMenu(null)
  protocol.handle('app', serveApp)
  session.defaultSession.setPermissionRequestHandler((_contents, _permission, callback) => callback(false))
  session.defaultSession.setPermissionCheckHandler(() => false)
  ipcMain.handle('export:save', saveExport)
  await openWindow()
}).catch(error => {
  dialog.showErrorBox('无法启动起重机 3D 选型', error.message)
  app.quit()
})

app.on('window-all-closed', () => app.quit())

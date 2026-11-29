// Zen Drop for Windows – a standalone app (no browser needed).
// The game page lives in %APPDATA%\Zen Drop\game\index.html; on every start the app quietly fetches the newest
// version from GitHub (the same one the phone gets) and keeps the old one if there is no internet.
const { app, BrowserWindow, Menu, net, shell } = require('electron');
const path = require('path'), fs = require('fs');
const SRC = 'https://raw.githubusercontent.com/2kalxx/ascend-app/main/zen/web/index.html';
const ver = t => +((String(t).match(/ZEN_WEB_VERSION = (\d+)/) || [])[1] || 0);

if (!app.requestSingleInstanceLock()) app.quit();
app.setAppUserModelId('com.junii.zendrop');
let win = null;
const gameDir = () => path.join(app.getPath('userData'), 'game');
const gameFile = () => path.join(gameDir(), 'index.html');
const read = f => { try { return fs.readFileSync(f, 'utf8'); } catch (e) { return ''; } };
function install(text) { fs.mkdirSync(gameDir(), { recursive: true }); fs.writeFileSync(gameFile() + '.tmp', text); fs.renameSync(gameFile() + '.tmp', gameFile()); }

function bootstrap() { // copy the bundled game if there is none yet (or the bundled one is newer)
  const bundled = read(path.join(__dirname, 'game.html'));
  if (bundled && ver(bundled) > ver(read(gameFile()))) install(bundled);
}
async function update() {
  try {
    const r = await net.fetch(SRC + '?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) return false;
    const t = await r.text();
    if (t.length < 100000 || !ver(t)) return false;
    if (ver(t) > ver(read(gameFile()))) { install(t); return true; }
  } catch (e) {}
  return false;
}
function shortcuts() { // first start: desktop + start menu shortcut
  if (process.platform !== 'win32' || !app.isPackaged) return;
  const flag = path.join(app.getPath('userData'), 'shortcuts.done');
  if (fs.existsSync(flag)) return;
  const opts = { target: process.execPath, cwd: path.dirname(process.execPath), icon: process.execPath, iconIndex: 0, description: 'Zen Drop', appUserModelId: 'com.junii.zendrop' };
  try { shell.writeShortcutLink(path.join(app.getPath('desktop'), 'Zen Drop.lnk'), 'create', opts); } catch (e) {}
  try { shell.writeShortcutLink(path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Zen Drop.lnk'), 'create', opts); } catch (e) {}
  try { fs.writeFileSync(flag, '1'); } catch (e) {}
}

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(async () => {
  Menu.setApplicationMenu(null);
  bootstrap(); shortcuts();
  await Promise.race([update(), new Promise(r => setTimeout(r, 4000))]); // at most 4 s
  win = new BrowserWindow({
    width: 1920, height: 1080, fullscreen: true, backgroundColor: '#2a2c31', title: 'Zen Drop', show: false,
    icon: path.join(__dirname, 'zendrop.ico'), autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, devTools: false, backgroundThrottling: false }
  });
  win.once('ready-to-show', () => win.show());
  win.on('page-title-updated', e => e.preventDefault());
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); shell.openExternal(url); } });
  win.webContents.on('before-input-event', (e, i) => {
    if (i.type !== 'keyDown') return;
    if (i.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    if ((i.control || i.meta) && ['r', 'R', 'w', 'W'].includes(i.key)) e.preventDefault(); // no accidental reload/close
  });
  win.loadFile(gameFile());
  // while playing: check for a newer version every 30 minutes; it is used on the next start
  setInterval(async () => { if (await update() && win) win.webContents.executeJavaScript('window.ascendToast&&window.ascendToast("🆕 Zen Drop update ready – restart the app")').catch(() => {}); }, 30 * 60 * 1000);
});
app.on('window-all-closed', () => app.quit());

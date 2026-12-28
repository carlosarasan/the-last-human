// Janela do jogo para Windows (Electron) + servidor da sala multijogador.
const { app, BrowserWindow, Menu, ipcMain } = require('electron');
const path = require('path');
const os = require('os');
const { WebSocketServer } = require('ws');

let win = null;

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 640,
    minHeight: 360,
    fullscreen: true,
    backgroundColor: '#000000',
    title: 'THE LAST HUMAN',
    icon: path.join(__dirname, 'icon.ico'),
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, backgroundThrottling: false, preload: path.join(__dirname, 'preload.js') },
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, '..', 'index.html'));

  // F11 liga/desliga tela cheia (ESC fica para o menu de pausa do jogo)
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') {
      win.setFullScreen(!win.isFullScreen());
      event.preventDefault();
    }
  });
  win.on('closed', () => { win = null; stopServer(); });
}

// ---------------- sala multijogador (rede local) ----------------
let wss = null;
const clients = new Map();
let nextId = 1;

function localIPs() {
  const out = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const a of list || []) if (a.family === 'IPv4' && !a.internal) out.push(a.address);
  }
  // endereços de Wi-Fi/roteador doméstico primeiro
  return out.sort((a, b) => (b.startsWith('192.168.') ? 1 : 0) - (a.startsWith('192.168.') ? 1 : 0));
}
function emit(ev) { if (win && !win.isDestroyed()) win.webContents.send('lan:event', ev); }
function stopServer() {
  if (!wss) return;
  for (const ws of clients.values()) { try { ws.close(); } catch (e) { } }
  clients.clear();
  try { wss.close(); } catch (e) { }
  wss = null;
}

ipcMain.handle('lan:start', (_e, port = 7777) => new Promise((resolve) => {
  if (wss) { resolve({ ok: true, port, ips: localIPs() }); return; }
  const server = new WebSocketServer({ port, maxPayload: 1 << 20 });
  server.on('listening', () => { wss = server; resolve({ ok: true, port, ips: localIPs() }); });
  server.on('error', (err) => { resolve({ ok: false, error: err.code || String(err) }); try { server.close(); } catch (e) { } });
  server.on('connection', (ws) => {
    const id = nextId++;
    try { ws._socket.setNoDelay(true); ws._socket.setKeepAlive(true, 5000); } catch (e) { }
    clients.set(id, ws);
    emit({ type: 'join', id });
    ws.on('message', (data) => emit({ type: 'msg', id, data: data.toString() }));
    ws.on('close', () => { clients.delete(id); emit({ type: 'leave', id }); });
    ws.on('error', () => { });
  });
}));
ipcMain.handle('lan:stop', () => { stopServer(); return true; });
ipcMain.on('lan:send', (_e, id, msg) => { const ws = clients.get(id); if (ws && ws.readyState === 1) ws.send(msg); });
// drop = estado do jogo (pode ser pulado se o aparelho estiver atrasado); avisos nunca são pulados
ipcMain.on('lan:broadcast', (_e, msg, drop) => {
  for (const ws of clients.values()) if (ws.readyState === 1 && !(drop && ws.bufferedAmount > 64 * 1024)) ws.send(msg);
});
ipcMain.on('lan:kick', (_e, id) => { const ws = clients.get(id); if (ws) { clients.delete(id); try { ws.terminate(); } catch (e) { } } });

app.whenReady().then(createWindow);
app.on('window-all-closed', () => { stopServer(); app.quit(); });

// Dá ao jogo (página) acesso seguro ao servidor da sala multijogador.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('lan', {
  start: (port) => ipcRenderer.invoke('lan:start', port),
  stop: () => ipcRenderer.invoke('lan:stop'),
  send: (id, msg) => ipcRenderer.send('lan:send', id, msg),
  broadcast: (msg, drop) => ipcRenderer.send('lan:broadcast', msg, !!drop),
  kick: (id) => ipcRenderer.send('lan:kick', id),
  onEvent: (cb) => ipcRenderer.on('lan:event', (_e, ev) => cb(ev)),
});

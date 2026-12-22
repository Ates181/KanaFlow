const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('kanaflowDesktop', {
  minimize: () => ipcRenderer.send('kanaflow:minimize'),
  quit: () => ipcRenderer.send('kanaflow:quit'),
  setFullscreen: (flag) => ipcRenderer.send('kanaflow:setFullscreen', Boolean(flag)),
  getFullscreen: () => ipcRenderer.invoke('kanaflow:getFullscreen'),
  onFullscreenChange: (callback) => {
    const handler = (_event, flag) => callback(Boolean(flag));
    ipcRenderer.on('kanaflow:fullscreenChanged', handler);
    return () => ipcRenderer.removeListener('kanaflow:fullscreenChanged', handler);
  },
});

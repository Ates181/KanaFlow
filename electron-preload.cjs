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
  setTitleBarTheme: (palette) => ipcRenderer.send('kanaflow:setTitleBarTheme', palette),
  onRequestExit: (callback) => {
    const handler = () => callback();
    ipcRenderer.on('kanaflow:requestExit', handler);
    return () => ipcRenderer.removeListener('kanaflow:requestExit', handler);
  },
});

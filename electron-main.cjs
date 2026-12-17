const { app, BrowserWindow, dialog, ipcMain } = require('electron');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const PORT = Number(process.env.PORT) || 3000;
const BASE_DIR = __dirname;

let mainWindow = null;
let serverProcess = null;
let serverErrorOutput = '';
let desiredFullscreen = false;

function resolveNodeExecutable() {
  const bundledNode = path.join(BASE_DIR, 'runtime', 'node', 'node.exe');
  if (fs.existsSync(bundledNode)) {
    return bundledNode;
  }
  return 'node';
}

function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const ping = () => {
      const req = http.get(url, (res) => {
        res.resume();
        if (res.statusCode && res.statusCode < 500) {
          resolve();
        } else if (Date.now() - start > timeoutMs) {
          reject(new Error('Local KanaFlow server timed out.'));
        } else {
          setTimeout(ping, 45);
        }
      });
      req.on('error', () => {
        if (Date.now() - start > timeoutMs) {
          reject(new Error('Local KanaFlow server failed to respond.'));
        } else {
          setTimeout(ping, 45);
        }
      });
      req.setTimeout(800, () => req.destroy());
    };
    ping();
  });
}

function startLocalServer() {
  const nodeExe = resolveNodeExecutable();
  const tsxCli = path.join(BASE_DIR, 'node_modules', 'tsx', 'dist', 'cli.mjs');
  const args = fs.existsSync(tsxCli)
    ? [tsxCli, 'server.ts']
    : ['--experimental-strip-types', 'server.ts'];

  serverProcess = spawn(nodeExe, args, {
    cwd: BASE_DIR,
    env: {
      ...process.env,
      NODE_ENV: 'production',
      PORT: String(PORT),
    },
    windowsHide: true,
    stdio: ['ignore', 'ignore', 'pipe'],
  });

  if (serverProcess.stderr) {
    serverProcess.stderr.on('data', (chunk) => {
      serverErrorOutput += String(chunk);
      if (serverErrorOutput.length > 2000) {
        serverErrorOutput = serverErrorOutput.slice(-2000);
      }
    });
  }
}

function createDesktopWindow() {
  const iconPath = fs.existsSync(path.join(BASE_DIR, 'icon.ico'))
    ? path.join(BASE_DIR, 'icon.ico')
    : path.join(BASE_DIR, 'src', 'assets', 'images', 'kanaflow_brush_icon.png');

  mainWindow = new BrowserWindow({
    width: 1220,
    height: 820,
    minWidth: 920,
    minHeight: 620,
    title: 'KanaFlow',
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    backgroundColor: '#181825',
    autoHideMenuBar: true,
    show: true,
    webPreferences: {
      preload: path.join(BASE_DIR, 'electron-preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.setMenuBarVisibility(false);

  mainWindow.on('enter-full-screen', () => {
    desiredFullscreen = true;
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('kanaflow:fullscreenChanged', true);
    }
  });

  mainWindow.on('leave-full-screen', () => {
    if (mainWindow && !mainWindow.isDestroyed() && !mainWindow.isMinimized()) {
      desiredFullscreen = false;
      mainWindow.webContents.send('kanaflow:fullscreenChanged', false);
    }
  });

  mainWindow.on('restore', () => {
    if (desiredFullscreen && mainWindow && !mainWindow.isDestroyed()) {
      setTimeout(() => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.setFullScreen(true);
          mainWindow.webContents.send('kanaflow:fullscreenChanged', true);
        }
      }, 40);
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

ipcMain.on('kanaflow:minimize', () => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    if (mainWindow.isFullScreen()) {
      desiredFullscreen = true;
    }
    mainWindow.minimize();
  }
});

ipcMain.on('kanaflow:setFullscreen', (_event, flag) => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    desiredFullscreen = Boolean(flag);
    mainWindow.setFullScreen(desiredFullscreen);
    mainWindow.webContents.send('kanaflow:fullscreenChanged', desiredFullscreen);
  }
});

ipcMain.on('kanaflow:quit', () => {
  app.quit();
});

app.whenReady().then(async () => {
  startLocalServer();
  createDesktopWindow();
  try {
    await waitForServer(`http://127.0.0.1:${PORT}/api/lofi-library`);
  } catch (err) {
    if (serverErrorOutput.trim()) {
      dialog.showErrorBox(
        'KanaFlow Server Error',
        `${err instanceof Error ? err.message : 'Failed to start server.'}\n\n${serverErrorOutput.trim()}`
      );
    }
  }
  if (mainWindow && !mainWindow.isDestroyed()) {
    let loadRetries = 0;
    mainWindow.webContents.on('did-fail-load', () => {
      if (loadRetries < 6 && mainWindow && !mainWindow.isDestroyed()) {
        loadRetries += 1;
        setTimeout(() => {
          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.loadURL(`http://127.0.0.1:${PORT}`);
          }
        }, 300);
      }
    });
    mainWindow.loadURL(`http://127.0.0.1:${PORT}`);
  }
});

app.on('window-all-closed', () => {
  app.quit();
});

app.on('will-quit', () => {
  if (serverProcess && !serverProcess.killed) {
    try {
      serverProcess.kill();
    } catch {
      // ignore
    }
  }
});

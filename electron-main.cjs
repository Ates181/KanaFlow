const { app, BrowserWindow, dialog, ipcMain, screen } = require('electron');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const PORT = Number(process.env.PORT) || 3000;
const BASE_DIR = __dirname;
const WINDOW_STATE_PATH = path.join(BASE_DIR, 'kanaflow_window_state.json');

let mainWindow = null;
let serverProcess = null;
let serverErrorOutput = '';
let desiredFullscreen = false;
let isQuitting = false;
let saveBoundsTimer = null;
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const DEFAULT_TITLE_BAR = {
  color: '#fbf7ef',
  symbolColor: '#2c221b',
};
let windowState = {
  mode: 'maximized',
  bounds: { width: 1280, height: 820 },
  titleBar: { ...DEFAULT_TITLE_BAR },
};

function sanitizeHexColor(val, fallback) {
  return typeof val === 'string' && HEX_COLOR_RE.test(val) ? val : fallback;
}

function applyTitleBarTheme(color, symbolColor) {
  const safeColor = sanitizeHexColor(color, DEFAULT_TITLE_BAR.color);
  const safeSymbol = sanitizeHexColor(symbolColor, DEFAULT_TITLE_BAR.symbolColor);
  windowState.titleBar = { color: safeColor, symbolColor: safeSymbol };

  if (!mainWindow || mainWindow.isDestroyed()) return;

  try {
    mainWindow.setBackgroundColor(safeColor);
  } catch {
    // ignore unsupported platform error
  }

  if (process.platform === 'win32' && typeof mainWindow.setTitleBarOverlay === 'function') {
    try {
      mainWindow.setTitleBarOverlay({
        color: safeColor,
        symbolColor: safeSymbol,
        height: 55,
      });
    } catch {
      // ignore on older Electron builds
    }
  }
}

function sanitizeBounds(rawBounds) {
  const fallback = { width: 1280, height: 820 };
  if (!rawBounds || typeof rawBounds !== 'object') return fallback;

  const width = Number.isFinite(rawBounds.width) ? Math.max(920, Math.round(rawBounds.width)) : fallback.width;
  const height = Number.isFinite(rawBounds.height) ? Math.max(620, Math.round(rawBounds.height)) : fallback.height;
  const hasCoords = Number.isFinite(rawBounds.x) && Number.isFinite(rawBounds.y);

  if (!hasCoords) {
    return { width, height };
  }

  const x = Math.round(rawBounds.x);
  const y = Math.round(rawBounds.y);

  try {
    const displays = screen.getAllDisplays();
    const visible = displays.some((d) => {
      const area = d.workArea;
      return (
        x + width > area.x + 80 &&
        x < area.x + area.width - 80 &&
        y + height > area.y + 80 &&
        y < area.y + area.height - 80
      );
    });
    if (visible) {
      return { x, y, width, height };
    }
  } catch {
    // fallback without coords
  }

  return { width, height };
}

function loadWindowState() {
  try {
    if (fs.existsSync(WINDOW_STATE_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(WINDOW_STATE_PATH, 'utf-8'));
      const mode =
        parsed?.mode === 'fullscreen' || parsed?.mode === 'maximized' || parsed?.mode === 'normal'
          ? parsed.mode
          : 'maximized';
      return {
        mode,
        bounds: sanitizeBounds(parsed?.bounds),
        titleBar: {
          color: sanitizeHexColor(parsed?.titleBar?.color, DEFAULT_TITLE_BAR.color),
          symbolColor: sanitizeHexColor(parsed?.titleBar?.symbolColor, DEFAULT_TITLE_BAR.symbolColor),
        },
      };
    }
  } catch {
    // ignore corrupt state
  }
  return {
    mode: 'maximized',
    bounds: { width: 1280, height: 820 },
    titleBar: { ...DEFAULT_TITLE_BAR },
  };
}

function persistWindowStateNow() {
  if (mainWindow && !mainWindow.isDestroyed()) {
    try {
      const isFs = desiredFullscreen || mainWindow.isFullScreen();
      const isMax = mainWindow.isMaximized();
      const normalBounds = mainWindow.getNormalBounds ? mainWindow.getNormalBounds() : mainWindow.getBounds();
      if (normalBounds && normalBounds.width >= 920 && normalBounds.height >= 620) {
        windowState.bounds = {
          x: normalBounds.x,
          y: normalBounds.y,
          width: normalBounds.width,
          height: normalBounds.height,
        };
      }
      if (isFs) {
        windowState.mode = 'fullscreen';
      } else if (isMax) {
        windowState.mode = 'maximized';
      } else if (!mainWindow.isMinimized()) {
        windowState.mode = 'normal';
      }
    } catch {
      // ignore read failure
    }
  }

  try {
    fs.writeFileSync(WINDOW_STATE_PATH, JSON.stringify(windowState, null, 2), 'utf-8');
  } catch {
    // ignore write failure
  }
}

function scheduleSaveWindowState() {
  if (saveBoundsTimer) {
    clearTimeout(saveBoundsTimer);
  }
  saveBoundsTimer = setTimeout(() => {
    saveBoundsTimer = null;
    persistWindowStateNow();
  }, 220);
}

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
  windowState = loadWindowState();
  desiredFullscreen = windowState.mode === 'fullscreen';

  const iconPath = fs.existsSync(path.join(BASE_DIR, 'icon.ico'))
    ? path.join(BASE_DIR, 'icon.ico')
    : path.join(BASE_DIR, 'src', 'assets', 'images', 'kanaflow_brush_icon.png');

  const initialTitleColor = sanitizeHexColor(windowState.titleBar?.color, DEFAULT_TITLE_BAR.color);
  const initialSymbolColor = sanitizeHexColor(
    windowState.titleBar?.symbolColor,
    DEFAULT_TITLE_BAR.symbolColor
  );

  mainWindow = new BrowserWindow({
    width: windowState.bounds.width,
    height: windowState.bounds.height,
    x: windowState.bounds.x,
    y: windowState.bounds.y,
    minWidth: 920,
    minHeight: 620,
    fullscreen: desiredFullscreen,
    title: 'KanaFlow',
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    backgroundColor: initialTitleColor,
    autoHideMenuBar: true,
    ...(process.platform === 'win32'
      ? {
          titleBarStyle: 'hidden',
          titleBarOverlay: {
            color: initialTitleColor,
            symbolColor: initialSymbolColor,
            height: 55,
          },
        }
      : {}),
    show: windowState.mode !== 'maximized',
    webPreferences: {
      preload: path.join(BASE_DIR, 'electron-preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.setMenuBarVisibility(false);

  if (windowState.mode === 'maximized') {
    mainWindow.maximize();
    mainWindow.show();
  }

  mainWindow.webContents.on('did-finish-load', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('kanaflow:fullscreenChanged', desiredFullscreen);
    }
  });

  mainWindow.on('resize', () => {
    if (mainWindow && !mainWindow.isMaximized() && !mainWindow.isFullScreen() && !mainWindow.isMinimized()) {
      scheduleSaveWindowState();
    }
  });

  mainWindow.on('move', () => {
    if (mainWindow && !mainWindow.isMaximized() && !mainWindow.isFullScreen() && !mainWindow.isMinimized()) {
      scheduleSaveWindowState();
    }
  });

  mainWindow.on('maximize', () => {
    if (!desiredFullscreen) {
      windowState.mode = 'maximized';
      persistWindowStateNow();
    }
  });

  mainWindow.on('unmaximize', () => {
    if (!desiredFullscreen && mainWindow && !mainWindow.isMinimized()) {
      windowState.mode = 'normal';
      scheduleSaveWindowState();
    }
  });

  mainWindow.on('enter-full-screen', () => {
    desiredFullscreen = true;
    windowState.mode = 'fullscreen';
    persistWindowStateNow();
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('kanaflow:fullscreenChanged', true);
    }
  });

  mainWindow.on('leave-full-screen', () => {
    if (mainWindow && !mainWindow.isDestroyed() && !mainWindow.isMinimized()) {
      desiredFullscreen = false;
      windowState.mode = mainWindow.isMaximized() ? 'maximized' : 'normal';
      persistWindowStateNow();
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

  mainWindow.on('close', (event) => {
    persistWindowStateNow();
    if (!isQuitting && mainWindow && !mainWindow.isDestroyed()) {
      event.preventDefault();
      if (mainWindow.isMinimized()) {
        mainWindow.restore();
      }
      mainWindow.focus();
      mainWindow.webContents.send('kanaflow:requestExit');
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

ipcMain.handle('kanaflow:getFullscreen', () => desiredFullscreen);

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
    windowState.mode = desiredFullscreen
      ? 'fullscreen'
      : mainWindow.isMaximized()
        ? 'maximized'
        : 'normal';
    mainWindow.setFullScreen(desiredFullscreen);
    persistWindowStateNow();
    mainWindow.webContents.send('kanaflow:fullscreenChanged', desiredFullscreen);
  }
});

ipcMain.on('kanaflow:setTitleBarTheme', (_event, palette) => {
  if (palette && typeof palette === 'object') {
    applyTitleBarTheme(palette.bg, palette.fg);
    scheduleSaveWindowState();
  }
});

ipcMain.on('kanaflow:quit', () => {
  isQuitting = true;
  persistWindowStateNow();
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
  persistWindowStateNow();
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

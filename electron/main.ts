import { app, BrowserWindow, ipcMain, nativeImage, net, protocol } from 'electron';
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const APP_USER_MODEL_ID = 'com.balagaming.bggaming';
const APP_ORIGIN = 'app://bg-gaming';

// Must be called before app is ready
protocol.registerSchemesAsPrivileged([
  {
    scheme: 'app',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true,
    },
  },
]);

if (process.platform === 'win32') {
  app.setAppUserModelId(APP_USER_MODEL_ID);
}
app.setName('BG Gaming');

let mainWindow: BrowserWindow | null = null;

function getDistDir(): string {
  // Packaged or compiled into dist-electron/main.cjs -> ../dist
  return path.resolve(__dirname, '../dist');
}

function getDefaultIconPath(): string {
  const candidates = [
    path.resolve(__dirname, '../build/icon.png'),
    path.resolve(__dirname, '../public/pwa-512x512.png'),
    path.resolve(process.resourcesPath || '', 'build/icon.png'),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return '';
}

function getCustomIconStoragePath(): string {
  return path.join(app.getPath('userData'), 'custom-bg-icon.png');
}

function resolveInitialWindowIcon(): Electron.NativeImage | undefined {
  try {
    const customPath = getCustomIconStoragePath();
    if (fs.existsSync(customPath)) {
      const customImg = nativeImage.createFromPath(customPath);
      if (!customImg.isEmpty()) return customImg;
    }
    const defaultPath = getDefaultIconPath();
    if (defaultPath) {
      const defImg = nativeImage.createFromPath(defaultPath);
      if (!defImg.isEmpty()) return defImg;
    }
  } catch {
    // Fallback gracefully to executable resource icon
  }
  return undefined;
}

function registerAppProtocol(): void {
  const distDir = getDistDir();

  protocol.handle('app', (request) => {
    const url = new URL(request.url);
    let relPath = decodeURIComponent(url.pathname);
    if (relPath === '/' || relPath === '') {
      relPath = '/index.html';
    }

    const safeTarget = path.resolve(distDir, relPath.replace(/^\/+/, ''));
    const insideDist =
      safeTarget === distDir || safeTarget.startsWith(distDir + path.sep);

    const filePath =
      insideDist && fs.existsSync(safeTarget) && fs.statSync(safeTarget).isFile()
        ? safeTarget
        : path.join(distDir, 'index.html');

    return net.fetch(pathToFileURL(filePath).toString());
  });
}

function createMainWindow(): void {
  const preloadPath = path.resolve(__dirname, 'preload.cjs');
  const iconImage = resolveInitialWindowIcon();

  mainWindow = new BrowserWindow({
    title: 'BG – BALA GAMING',
    width: 1366,
    height: 860,
    minWidth: 400,
    minHeight: 600,
    backgroundColor: '#07090F',
    show: false,
    autoHideMenuBar: true,
    icon: iconImage,
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
    },
  });

  // Security: deny external window popups and restrict navigation
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  mainWindow.webContents.on('will-navigate', (event, targetUrl) => {
    const devUrl = process.env.ELECTRON_DEV_URL || 'http://localhost:3000';
    if (!targetUrl.startsWith(APP_ORIGIN) && !targetUrl.startsWith(devUrl)) {
      event.preventDefault();
    }
  });

  mainWindow.once('ready-to-show', () => {
    if (!mainWindow) return;
    mainWindow.maximize();
    mainWindow.show();
  });

  mainWindow.on('enter-full-screen', () => {
    mainWindow?.webContents.send('bg:fullscreen-changed', true);
  });
  mainWindow.on('leave-full-screen', () => {
    mainWindow?.webContents.send('bg:fullscreen-changed', false);
  });
  mainWindow.on('maximize', () => {
    mainWindow?.webContents.send('bg:maximized-changed', true);
  });
  mainWindow.on('unmaximize', () => {
    mainWindow?.webContents.send('bg:maximized-changed', false);
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  const devUrl = process.env.ELECTRON_DEV_URL;
  if (devUrl) {
    void mainWindow.loadURL(devUrl);
  } else {
    void mainWindow.loadURL(`${APP_ORIGIN}/index.html`);
  }
}

// Single-instance lock so Windows taskbar pin focuses existing window
const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    registerAppProtocol();
    createMainWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createMainWindow();
      }
    });
  });
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Secure IPC Handlers
ipcMain.handle('bg:is-fullscreen', () => {
  return mainWindow ? mainWindow.isFullScreen() : false;
});

ipcMain.handle('bg:toggle-fullscreen', () => {
  if (!mainWindow) return false;
  const next = !mainWindow.isFullScreen();
  mainWindow.setFullScreen(next);
  return next;
});

ipcMain.handle('bg:set-fullscreen', (_event, enabled: boolean) => {
  if (!mainWindow) return false;
  mainWindow.setFullScreen(Boolean(enabled));
  return mainWindow.isFullScreen();
});

ipcMain.handle('bg:is-maximized', () => {
  return mainWindow ? mainWindow.isMaximized() : false;
});

ipcMain.handle('bg:toggle-maximize', () => {
  if (!mainWindow) return false;
  if (mainWindow.isMaximized()) {
    mainWindow.unmaximize();
  } else {
    mainWindow.maximize();
  }
  return mainWindow.isMaximized();
});

ipcMain.handle('bg:set-window-icon', (_event, dataUrl: string) => {
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
    return false;
  }
  try {
    const img = nativeImage.createFromDataURL(dataUrl);
    if (img.isEmpty()) return false;
    const resized = img.resize({ width: 256, height: 256 });
    fs.writeFileSync(getCustomIconStoragePath(), resized.toPNG());
    if (mainWindow) {
      mainWindow.setIcon(resized);
    }
    return true;
  } catch {
    return false;
  }
});

ipcMain.handle('bg:reset-window-icon', () => {
  try {
    const customPath = getCustomIconStoragePath();
    if (fs.existsSync(customPath)) {
      fs.unlinkSync(customPath);
    }
    const defaultPath = getDefaultIconPath();
    if (defaultPath && mainWindow) {
      const defImg = nativeImage.createFromPath(defaultPath);
      if (!defImg.isEmpty()) {
        mainWindow.setIcon(defImg);
      }
    }
    return true;
  } catch {
    return false;
  }
});

var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// electron/main.ts
var import_electron = require("electron");
var import_fs = __toESM(require("fs"), 1);
var import_path = __toESM(require("path"), 1);
var import_url = require("url");
var APP_USER_MODEL_ID = "com.balagaming.bggaming";
var APP_ORIGIN = "app://bg-gaming";
import_electron.protocol.registerSchemesAsPrivileged([
  {
    scheme: "app",
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true
    }
  }
]);
if (process.platform === "win32") {
  import_electron.app.setAppUserModelId(APP_USER_MODEL_ID);
}
import_electron.app.setName("BG Gaming");
var mainWindow = null;
function getDistDir() {
  return import_path.default.resolve(__dirname, "../dist");
}
function getDefaultIconPath() {
  const candidates = [
    import_path.default.resolve(__dirname, "../build/icon.png"),
    import_path.default.resolve(__dirname, "../public/pwa-512x512.png"),
    import_path.default.resolve(process.resourcesPath || "", "build/icon.png")
  ];
  for (const candidate of candidates) {
    if (import_fs.default.existsSync(candidate)) {
      return candidate;
    }
  }
  return "";
}
function getCustomIconStoragePath() {
  return import_path.default.join(import_electron.app.getPath("userData"), "custom-bg-icon.png");
}
function resolveInitialWindowIcon() {
  try {
    const customPath = getCustomIconStoragePath();
    if (import_fs.default.existsSync(customPath)) {
      const customImg = import_electron.nativeImage.createFromPath(customPath);
      if (!customImg.isEmpty()) return customImg;
    }
    const defaultPath = getDefaultIconPath();
    if (defaultPath) {
      const defImg = import_electron.nativeImage.createFromPath(defaultPath);
      if (!defImg.isEmpty()) return defImg;
    }
  } catch {
  }
  return void 0;
}
function registerAppProtocol() {
  const distDir = getDistDir();
  import_electron.protocol.handle("app", (request) => {
    const url = new URL(request.url);
    let relPath = decodeURIComponent(url.pathname);
    if (relPath === "/" || relPath === "") {
      relPath = "/index.html";
    }
    const safeTarget = import_path.default.resolve(distDir, relPath.replace(/^\/+/, ""));
    const insideDist = safeTarget === distDir || safeTarget.startsWith(distDir + import_path.default.sep);
    const filePath = insideDist && import_fs.default.existsSync(safeTarget) && import_fs.default.statSync(safeTarget).isFile() ? safeTarget : import_path.default.join(distDir, "index.html");
    return import_electron.net.fetch((0, import_url.pathToFileURL)(filePath).toString());
  });
}
function createMainWindow() {
  const preloadPath = import_path.default.resolve(__dirname, "preload.cjs");
  const iconImage = resolveInitialWindowIcon();
  mainWindow = new import_electron.BrowserWindow({
    title: "BG \u2013 BALA GAMING",
    width: 1366,
    height: 860,
    minWidth: 400,
    minHeight: 600,
    backgroundColor: "#07090F",
    show: false,
    autoHideMenuBar: true,
    icon: iconImage,
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false
    }
  });
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  mainWindow.webContents.on("will-navigate", (event, targetUrl) => {
    const devUrl2 = process.env.ELECTRON_DEV_URL || "http://localhost:3000";
    if (!targetUrl.startsWith(APP_ORIGIN) && !targetUrl.startsWith(devUrl2)) {
      event.preventDefault();
    }
  });
  mainWindow.once("ready-to-show", () => {
    if (!mainWindow) return;
    mainWindow.maximize();
    mainWindow.show();
  });
  mainWindow.on("enter-full-screen", () => {
    mainWindow?.webContents.send("bg:fullscreen-changed", true);
  });
  mainWindow.on("leave-full-screen", () => {
    mainWindow?.webContents.send("bg:fullscreen-changed", false);
  });
  mainWindow.on("maximize", () => {
    mainWindow?.webContents.send("bg:maximized-changed", true);
  });
  mainWindow.on("unmaximize", () => {
    mainWindow?.webContents.send("bg:maximized-changed", false);
  });
  mainWindow.on("closed", () => {
    mainWindow = null;
  });
  const devUrl = process.env.ELECTRON_DEV_URL;
  if (devUrl) {
    void mainWindow.loadURL(devUrl);
  } else {
    void mainWindow.loadURL(`${APP_ORIGIN}/index.html`);
  }
}
var gotSingleInstanceLock = import_electron.app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  import_electron.app.quit();
} else {
  import_electron.app.on("second-instance", () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
  import_electron.app.whenReady().then(() => {
    registerAppProtocol();
    createMainWindow();
    import_electron.app.on("activate", () => {
      if (import_electron.BrowserWindow.getAllWindows().length === 0) {
        createMainWindow();
      }
    });
  });
}
import_electron.app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    import_electron.app.quit();
  }
});
import_electron.ipcMain.handle("bg:is-fullscreen", () => {
  return mainWindow ? mainWindow.isFullScreen() : false;
});
import_electron.ipcMain.handle("bg:toggle-fullscreen", () => {
  if (!mainWindow) return false;
  const next = !mainWindow.isFullScreen();
  mainWindow.setFullScreen(next);
  return next;
});
import_electron.ipcMain.handle("bg:set-fullscreen", (_event, enabled) => {
  if (!mainWindow) return false;
  mainWindow.setFullScreen(Boolean(enabled));
  return mainWindow.isFullScreen();
});
import_electron.ipcMain.handle("bg:is-maximized", () => {
  return mainWindow ? mainWindow.isMaximized() : false;
});
import_electron.ipcMain.handle("bg:toggle-maximize", () => {
  if (!mainWindow) return false;
  if (mainWindow.isMaximized()) {
    mainWindow.unmaximize();
  } else {
    mainWindow.maximize();
  }
  return mainWindow.isMaximized();
});
import_electron.ipcMain.handle("bg:set-window-icon", (_event, dataUrl) => {
  if (typeof dataUrl !== "string" || !dataUrl.startsWith("data:image/")) {
    return false;
  }
  try {
    const img = import_electron.nativeImage.createFromDataURL(dataUrl);
    if (img.isEmpty()) return false;
    const resized = img.resize({ width: 256, height: 256 });
    import_fs.default.writeFileSync(getCustomIconStoragePath(), resized.toPNG());
    if (mainWindow) {
      mainWindow.setIcon(resized);
    }
    return true;
  } catch {
    return false;
  }
});
import_electron.ipcMain.handle("bg:reset-window-icon", () => {
  try {
    const customPath = getCustomIconStoragePath();
    if (import_fs.default.existsSync(customPath)) {
      import_fs.default.unlinkSync(customPath);
    }
    const defaultPath = getDefaultIconPath();
    if (defaultPath && mainWindow) {
      const defImg = import_electron.nativeImage.createFromPath(defaultPath);
      if (!defImg.isEmpty()) {
        mainWindow.setIcon(defImg);
      }
    }
    return true;
  } catch {
    return false;
  }
});

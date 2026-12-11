var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// electron/preload.ts
var preload_exports = {};
module.exports = __toCommonJS(preload_exports);
var import_electron = require("electron");
var api = {
  isElectron: true,
  platform: process.platform,
  isFullscreen: () => import_electron.ipcRenderer.invoke("bg:is-fullscreen"),
  toggleFullscreen: () => import_electron.ipcRenderer.invoke("bg:toggle-fullscreen"),
  setFullscreen: (enabled) => import_electron.ipcRenderer.invoke("bg:set-fullscreen", enabled),
  isMaximized: () => import_electron.ipcRenderer.invoke("bg:is-maximized"),
  toggleMaximize: () => import_electron.ipcRenderer.invoke("bg:toggle-maximize"),
  setWindowIcon: (dataUrl) => import_electron.ipcRenderer.invoke("bg:set-window-icon", dataUrl),
  resetWindowIcon: () => import_electron.ipcRenderer.invoke("bg:reset-window-icon"),
  onFullscreenChanged: (callback) => {
    const handler = (_event, value) => callback(value);
    import_electron.ipcRenderer.on("bg:fullscreen-changed", handler);
    return () => import_electron.ipcRenderer.removeListener("bg:fullscreen-changed", handler);
  },
  onMaximizedChanged: (callback) => {
    const handler = (_event, value) => callback(value);
    import_electron.ipcRenderer.on("bg:maximized-changed", handler);
    return () => import_electron.ipcRenderer.removeListener("bg:maximized-changed", handler);
  }
};
import_electron.contextBridge.exposeInMainWorld("electronAPI", api);

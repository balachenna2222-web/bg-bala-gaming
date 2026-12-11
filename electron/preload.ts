import { contextBridge, ipcRenderer } from 'electron';

export interface ElectronBridgeAPI {
  isElectron: true;
  platform: NodeJS.Platform;
  isFullscreen: () => Promise<boolean>;
  toggleFullscreen: () => Promise<boolean>;
  setFullscreen: (enabled: boolean) => Promise<boolean>;
  isMaximized: () => Promise<boolean>;
  toggleMaximize: () => Promise<boolean>;
  setWindowIcon: (dataUrl: string) => Promise<boolean>;
  resetWindowIcon: () => Promise<boolean>;
  onFullscreenChanged: (callback: (isFullscreen: boolean) => void) => () => void;
  onMaximizedChanged: (callback: (isMaximized: boolean) => void) => () => void;
}

const api: ElectronBridgeAPI = {
  isElectron: true,
  platform: process.platform,
  isFullscreen: () => ipcRenderer.invoke('bg:is-fullscreen'),
  toggleFullscreen: () => ipcRenderer.invoke('bg:toggle-fullscreen'),
  setFullscreen: (enabled: boolean) => ipcRenderer.invoke('bg:set-fullscreen', enabled),
  isMaximized: () => ipcRenderer.invoke('bg:is-maximized'),
  toggleMaximize: () => ipcRenderer.invoke('bg:toggle-maximize'),
  setWindowIcon: (dataUrl: string) => ipcRenderer.invoke('bg:set-window-icon', dataUrl),
  resetWindowIcon: () => ipcRenderer.invoke('bg:reset-window-icon'),
  onFullscreenChanged: (callback) => {
    const handler = (_event: Electron.IpcRendererEvent, value: boolean) => callback(value);
    ipcRenderer.on('bg:fullscreen-changed', handler);
    return () => ipcRenderer.removeListener('bg:fullscreen-changed', handler);
  },
  onMaximizedChanged: (callback) => {
    const handler = (_event: Electron.IpcRendererEvent, value: boolean) => callback(value);
    ipcRenderer.on('bg:maximized-changed', handler);
    return () => ipcRenderer.removeListener('bg:maximized-changed', handler);
  },
};

contextBridge.exposeInMainWorld('electronAPI', api);

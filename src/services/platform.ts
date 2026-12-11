export type RuntimePlatform = 'web' | 'pwa' | 'electron' | 'capacitor';

export interface ElectronWindowAPI {
  isElectron: true;
  platform: string;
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

function getElectronAPI(): ElectronWindowAPI | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as unknown as { electronAPI?: ElectronWindowAPI }).electronAPI;
}

export function detectRuntimePlatform(): RuntimePlatform {
  if (typeof window === 'undefined') return 'web';

  const win = window as unknown as {
    electronAPI?: ElectronWindowAPI;
    Capacitor?: { isNativePlatform?: () => boolean };
  };

  if (win.electronAPI?.isElectron) {
    return 'electron';
  }
  if (win.Capacitor?.isNativePlatform?.()) {
    return 'capacitor';
  }
  const isStandalone =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true;

  return isStandalone ? 'pwa' : 'web';
}

export function isFullscreenSupported(): boolean {
  if (getElectronAPI()) return true;
  if (typeof document === 'undefined') return false;
  return Boolean(document.documentElement.requestFullscreen);
}

export function isCurrentlyFullscreen(): boolean {
  if (typeof document === 'undefined') return false;
  return Boolean(document.fullscreenElement);
}

export async function getDesktopFullscreenState(): Promise<boolean> {
  const api = getElectronAPI();
  if (api) {
    return api.isFullscreen();
  }
  return isCurrentlyFullscreen();
}

export async function toggleFullscreen(): Promise<boolean> {
  const api = getElectronAPI();
  if (api) {
    return api.toggleFullscreen();
  }
  if (typeof document === 'undefined') return false;
  try {
    if (!document.fullscreenElement) {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
        return true;
      }
    } else if (document.exitFullscreen) {
      await document.exitFullscreen();
      return false;
    }
  } catch {
    // Fullscreen blocked by iframe permissions or browser policy
  }
  return Boolean(document.fullscreenElement);
}

export function subscribeFullscreenChange(callback: (isFullscreen: boolean) => void): () => void {
  const api = getElectronAPI();
  if (api) {
    return api.onFullscreenChanged(callback);
  }
  if (typeof document === 'undefined') return () => {};
  const handler = () => callback(Boolean(document.fullscreenElement));
  document.addEventListener('fullscreenchange', handler);
  return () => document.removeEventListener('fullscreenchange', handler);
}

export async function syncDesktopWindowIcon(dataUrl: string | null): Promise<void> {
  const api = getElectronAPI();
  if (!api) return;
  if (dataUrl) {
    await api.setWindowIcon(dataUrl);
  } else {
    await api.resetWindowIcon();
  }
}

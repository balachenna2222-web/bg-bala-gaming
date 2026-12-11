# BG – BALA GAMING — Windows Desktop & Installer Guide

## Application Identity
- **Application Name**: `BG Gaming`
- **Product Name**: `BG – BALA GAMING`
- **Installer Output**: `release/BG-Gaming-Setup.exe` (Windows 64-bit NSIS)

## Development Commands
1. **Run Vite Web/PWA Dev Server**:
   ```bash
   npm run dev
   ```
2. **Run Electron Desktop + Vite Dev Together**:
   ```bash
   npm run electron:dev
   ```

## Customizing Your Windows Application Icon
- The default icon is generated at `build/icon.ico` and `build/icon.png`.
- Inside the running desktop app, uploading your custom BG logo in **Profile** or on the **Home Hero** automatically updates the live Windows window and taskbar icon and saves it locally.
- To bake a custom `.ico` file permanently into the `.exe` installer, replace `build/icon.ico` (256x256 multi-res `.ico`) and `build/icon.png` (512x512 `.png`) before building.

## Building the Windows 64-bit Installer (`BG-Gaming-Setup.exe`)
```bash
npm run electron:win
```
The signed/packaged Windows installer will be generated at:
```text
release/BG-Gaming-Setup.exe
```

## Security & Persistence Architecture
- `contextIsolation: true` and `nodeIntegration: false` with `sandbox: true`
- Strict `contextBridge` API in `electron/preload.ts`
- Custom `app://bg-gaming` origin serving `dist/` so `localStorage` scores, achievements, settings, and custom logos persist reliably across sessions and app updates
- Single-instance lock and `AppUserModelId` (`com.balagaming.bggaming`) for clean Windows taskbar pinning and desktop shortcut creation

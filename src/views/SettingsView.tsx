import React, { useState } from 'react';
import {
  Maximize2,
  Minimize2,
  Music,
  Palette,
  Smartphone,
  Trash2,
  Volume2,
} from 'lucide-react';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { detectRuntimePlatform } from '../services/platform';
import { AppSettings, ThemeMode } from '../types/gaming';

interface SettingsViewProps {
  settings: AppSettings;
  isFullscreen: boolean;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  onToggleFullscreen: () => void;
  onResetProgress: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  isFullscreen,
  onUpdateSettings,
  onToggleFullscreen,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const platform = detectRuntimePlatform();

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Audio, Display & Platform Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Tailor sound, theme, controls, and app installation preferences.
        </p>
      </div>

      {/* Audio Settings */}
      <section className="rounded-2xl bg-white dark:bg-[#0E131F] border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">
          <Volume2 className="w-5 h-5 text-sky-400" />
          <span>Sound & Music</span>
        </h2>

        <div className="flex items-center justify-between gap-4 py-2">
          <div className="flex items-center gap-3">
            <Music className="w-4 h-4 text-purple-400" />
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                Background Synth Music
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Ambient futuristic synth loop synthesized locally.
              </div>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.musicEnabled}
            onClick={() => onUpdateSettings({ musicEnabled: !settings.musicEnabled })}
            className={`min-h-[36px] min-w-[60px] px-3 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              settings.musicEnabled
                ? 'bg-sky-500 text-slate-950'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {settings.musicEnabled ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 py-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <Volume2 className="w-4 h-4 text-amber-400" />
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                Game Sound Effects
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Arcade blips, bat cracks, card flips, and victory chimes.
              </div>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.sfxEnabled}
            onClick={() => onUpdateSettings({ sfxEnabled: !settings.sfxEnabled })}
            className={`min-h-[36px] min-w-[60px] px-3 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              settings.sfxEnabled
                ? 'bg-sky-500 text-slate-950'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {settings.sfxEnabled ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between text-sm mb-2">
            <label htmlFor="master-volume" className="font-semibold text-slate-900 dark:text-white">
              Master Volume
            </label>
            <span className="font-mono-num text-xs font-bold text-sky-500">
              {Math.round(settings.volume * 100)}%
            </span>
          </div>
          <input
            id="master-volume"
            type="range"
            min={0}
            max={100}
            value={Math.round(settings.volume * 100)}
            onChange={(e) => onUpdateSettings({ volume: Number(e.target.value) / 100 })}
            className="w-full accent-sky-500 cursor-pointer"
          />
        </div>
      </section>

      {/* Theme & Display */}
      <section className="rounded-2xl bg-white dark:bg-[#0E131F] border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">
          <Palette className="w-5 h-5 text-purple-400" />
          <span>Appearance & Controls</span>
        </h2>

        <div>
          <p className="text-sm font-semibold text-slate-900 dark:text-white mb-2.5">
            Interface Theme
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {(
              [
                { id: 'obsidian-neon', label: 'Obsidian Neon (Dark)' },
                { id: 'cyber-amethyst', label: 'Electric Amethyst (Dark)' },
                { id: 'platinum-light', label: 'Platinum Silver (Light)' },
              ] as Array<{ id: ThemeMode; label: string }>
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onUpdateSettings({ theme: opt.id })}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  settings.theme === opt.id
                    ? 'bg-sky-500 text-slate-950 border-sky-400'
                    : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
          <p className="text-sm font-semibold text-slate-900 dark:text-white mb-2.5">
            On-Screen Touch Controls
          </p>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'auto', label: 'Auto Detect' },
                { id: 'always', label: 'Always Show' },
                { id: 'keyboard-only', label: 'Hide Touch Pads' },
              ] as Array<{ id: AppSettings['touchControlsMode']; label: string }>
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => onUpdateSettings({ touchControlsMode: mode.id })}
                className={`min-h-[42px] px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  settings.touchControlsMode === mode.id
                    ? 'bg-purple-600 text-white border-purple-500'
                    : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              Fullscreen Arena Mode
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Expand BG – BALA GAMING across your entire display.
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleFullscreen}
            className="min-h-[42px] inline-flex items-center gap-2 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white text-xs font-semibold cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            <span>{isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}</span>
          </button>
        </div>
      </section>

      {/* PWA & Packaging Info + Data Reset */}
      <section className="rounded-2xl bg-white dark:bg-[#0E131F] border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Smartphone className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                App Installation & Storage
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Active Runtime: <span className="uppercase font-semibold">{platform}</span> · Electron & Capacitor Ready
              </p>
            </div>
          </div>
          <PWAInstallButton />
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              Reset Local Progress
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Clears local high scores, match history, XP, and unlocked achievements.
            </div>
          </div>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="min-h-[42px] inline-flex items-center gap-1.5 px-4 rounded-xl border border-red-500/40 text-red-500 hover:bg-red-500/10 text-xs font-semibold cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Reset Data</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="min-h-[40px] px-3.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[40px] px-3.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

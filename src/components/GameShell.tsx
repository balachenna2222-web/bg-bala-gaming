import React from 'react';
import {
  ArrowLeft,
  Info,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
  Award,
} from 'lucide-react';
import { AchievementDefinition, GameDefinition } from '../types/gaming';

interface GameShellProps {
  game: GameDefinition;
  score: number;
  highScore: number;
  statusLabel?: string;
  isPaused: boolean;
  canPause?: boolean;
  isGameOver: boolean;
  outcomeTitle?: string;
  outcomeSubtitle?: string;
  xpEarned?: number;
  isNewHighScore?: boolean;
  newlyUnlocked?: AchievementDefinition[];
  sfxEnabled: boolean;
  isFullscreen: boolean;
  onExit: () => void;
  onTogglePause: () => void;
  onRestart: () => void;
  onToggleSfx: () => void;
  onToggleFullscreen: () => void;
  onShowInstructions: () => void;
  children: React.ReactNode;
}

export const GameShell: React.FC<GameShellProps> = ({
  game,
  score,
  highScore,
  statusLabel,
  isPaused,
  canPause = true,
  isGameOver,
  outcomeTitle = 'Match Complete',
  outcomeSubtitle,
  xpEarned = 0,
  isNewHighScore = false,
  newlyUnlocked = [],
  sfxEnabled,
  isFullscreen,
  onExit,
  onTogglePause,
  onRestart,
  onToggleSfx,
  onToggleFullscreen,
  onShowInstructions,
  children,
}) => {
  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] lg:min-h-[calc(100vh-2rem)] rounded-2xl overflow-hidden bg-white dark:bg-[#0B0F1A] border border-slate-200 dark:border-slate-800 shadow-xl">
      {/* Unified Arena Top HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-slate-50 dark:bg-[#0E131F] border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onExit}
            className="min-h-[42px] min-w-[42px] inline-flex items-center justify-center gap-1.5 px-3 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-400/50 text-xs font-semibold transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Hub</span>
          </button>

          <div className="min-w-0">
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
              {game.title}
            </h2>
            {statusLabel && (
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{statusLabel}</p>
            )}
          </div>
        </div>

        {/* Live Score & Controls */}
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          <div className="flex items-center gap-3 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="text-right">
              <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                Score
              </div>
              <div className="font-mono-num text-sm sm:text-base font-bold text-sky-600 dark:text-sky-400">
                {score.toLocaleString()}
              </div>
            </div>
            <div className="h-6 w-px bg-slate-200 dark:bg-slate-800" />
            <div className="text-right">
              <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                Best
              </div>
              <div className="font-mono-num text-sm sm:text-base font-bold text-amber-500">
                {Math.max(score, highScore).toLocaleString()}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {canPause && !isGameOver && (
              <button
                type="button"
                onClick={onTogglePause}
                aria-label={isPaused ? 'Resume game' : 'Pause game'}
                className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:border-sky-400/50 cursor-pointer"
              >
                {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              </button>
            )}
            <button
              type="button"
              onClick={onRestart}
              aria-label="Restart game"
              className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:border-sky-400/50 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onShowInstructions}
              aria-label="Game instructions"
              className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:border-sky-400/50 cursor-pointer"
            >
              <Info className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onToggleSfx}
              aria-label={sfxEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:border-sky-400/50 cursor-pointer"
            >
              {sfxEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onToggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              className="hidden sm:flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:border-sky-400/50 cursor-pointer"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Main Playable Viewport */}
      <div className="relative flex-1 flex flex-col justify-center p-3 sm:p-5">
        {children}

        {/* Pause Overlay */}
        {isPaused && !isGameOver && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/75 p-4">
            <div className="w-full max-w-sm rounded-2xl bg-[#0E131F] border border-slate-700 p-6 text-center shadow-2xl">
              <h3 className="font-display text-2xl font-bold text-white">Game Paused</h3>
              <p className="mt-1.5 text-sm text-slate-400">{game.title}</p>
              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={onTogglePause}
                  className="min-h-[44px] w-full rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
                >
                  Resume Match
                </button>
                <button
                  type="button"
                  onClick={onRestart}
                  className="min-h-[44px] w-full rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm border border-slate-700 transition-colors cursor-pointer"
                >
                  Restart
                </button>
                <button
                  type="button"
                  onClick={onExit}
                  className="min-h-[44px] w-full rounded-xl text-slate-400 hover:text-white text-sm font-medium transition-colors cursor-pointer"
                >
                  Return to Gaming Hub
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Game Over / Match Summary Overlay */}
        {isGameOver && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/80 p-4">
            <div className="w-full max-w-md rounded-2xl bg-[#0E131F] border border-slate-700 p-6 text-center shadow-2xl">
              <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-500/20 to-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-400">
                <Trophy className="w-7 h-7" />
              </div>

              <h3 className="mt-4 font-display text-2xl font-bold text-white">{outcomeTitle}</h3>
              {outcomeSubtitle && (
                <p className="mt-1 text-sm text-slate-300">{outcomeSubtitle}</p>
              )}

              <div className="mt-5 grid grid-cols-2 gap-3 text-left">
                <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3.5">
                  <div className="text-xs text-slate-400">Final Score</div>
                  <div className="mt-0.5 font-mono-num text-xl font-bold text-sky-400">
                    {score.toLocaleString()}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3.5">
                  <div className="text-xs text-slate-400">XP Earned</div>
                  <div className="mt-0.5 font-mono-num text-xl font-bold text-purple-400">
                    +{xpEarned} XP
                  </div>
                </div>
              </div>

              {isNewHighScore && (
                <div className="mt-3 text-xs font-semibold text-amber-400">
                  New Personal Record Set
                </div>
              )}

              {newlyUnlocked.length > 0 && (
                <div className="mt-4 rounded-xl bg-amber-500/10 border border-amber-400/30 p-3 text-left">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                    <Award className="w-4 h-4" />
                    <span>Achievement Unlocked</span>
                  </div>
                  <div className="mt-1.5 space-y-1">
                    {newlyUnlocked.map((ach) => (
                      <div key={ach.id} className="text-xs text-slate-200">
                        {ach.title} (+{ach.xpReward} XP)
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={onRestart}
                  className="flex-1 min-h-[44px] rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
                >
                  Play Again
                </button>
                <button
                  type="button"
                  onClick={onExit}
                  className="flex-1 min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm border border-slate-700 transition-colors cursor-pointer"
                >
                  Back to Hub
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

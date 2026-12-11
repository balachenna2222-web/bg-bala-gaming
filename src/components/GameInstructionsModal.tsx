import React from 'react';
import { X, Play, Keyboard, Smartphone, BookOpen } from 'lucide-react';
import { GameDefinition } from '../types/gaming';

interface GameInstructionsModalProps {
  game: GameDefinition | null;
  onClose: () => void;
  onPlay: (game: GameDefinition) => void;
}

export const GameInstructionsModal: React.FC<GameInstructionsModalProps> = ({
  game,
  onClose,
  onPlay,
}) => {
  if (!game) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
    >
      <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#0E131F] border border-slate-200 dark:border-slate-800 p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-sky-500">
              {game.is3D ? '3D WebGL Experience' : 'Game Briefing & Controls'}
            </p>
            <h2
              id="guide-modal-title"
              className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white"
            >
              {game.title}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{game.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close instructions"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
              <BookOpen className="w-4 h-4 text-sky-400" />
              <span>How to Play</span>
            </h3>
            <ul className="mt-2.5 space-y-2 text-sm text-slate-600 dark:text-slate-300">
              {game.instructions.map((step, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="font-mono-num text-xs font-bold text-amber-500 mt-0.5">
                    0{idx + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800">
            <div>
              <h4 className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-200">
                <Keyboard className="w-4 h-4 text-purple-400" />
                <span>Keyboard Controls</span>
              </h4>
              <dl className="mt-2.5 space-y-2 text-xs">
                {game.keyboardControls.map((ctrl, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-2">
                    <dt className="font-mono-num font-semibold text-sky-600 dark:text-sky-400">
                      {ctrl.input}
                    </dt>
                    <dd className="text-slate-600 dark:text-slate-400 text-right">{ctrl.action}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div>
              <h4 className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-200">
                <Smartphone className="w-4 h-4 text-amber-400" />
                <span>Touch & Mobile Controls</span>
              </h4>
              <dl className="mt-2.5 space-y-2 text-xs">
                {game.touchControls.map((ctrl, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-2">
                    <dt className="font-semibold text-amber-600 dark:text-amber-400">
                      {ctrl.input}
                    </dt>
                    <dd className="text-slate-600 dark:text-slate-400 text-right">{ctrl.action}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onPlay(game);
            }}
            className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Launch Game</span>
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { Play, Info, Box } from 'lucide-react';
import { GameDefinition } from '../types/gaming';
import { GAME_CATEGORIES } from '../data/gamesCatalog';

interface GameCardProps {
  game: GameDefinition;
  highScore?: number;
  onPlay: (game: GameDefinition) => void;
  onInspect: (game: GameDefinition) => void;
  compact?: boolean;
}

export const GameCard: React.FC<GameCardProps> = ({
  game,
  highScore = 0,
  onPlay,
  onInspect,
  compact = false,
}) => {
  const [imgError, setImgError] = useState(false);

  const primaryCat = GAME_CATEGORIES.find((c) => c.id === game.primaryCategory);

  return (
    <article className="group flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-[#0E131F] border border-slate-200 dark:border-slate-800/90 hover:border-sky-400/50 transition-all duration-200 shadow-sm hover:shadow-xl hover:shadow-sky-500/10">
      {/* Visual Cover Slot */}
      <div
        onClick={() => onPlay(game)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onPlay(game);
          }
        }}
        className={`relative w-full overflow-hidden bg-slate-950 cursor-pointer ${
          compact ? 'aspect-[16/10]' : 'aspect-[4/3]'
        }`}
      >
        {game.coverImage && !imgError ? (
          <img
            src={game.coverImage}
            alt={game.title}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          /* Bespoke inline SVG tactical board visual for Tic-Tac-Toe / fallback */
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#0B1120] via-[#131B31] to-[#1D1234] p-6">
            {game.id === 'tic-tac-toe' ? (
              <svg viewBox="0 0 180 140" className="w-40 h-32" fill="none" aria-hidden="true">
                <line x1="65" y1="15" x2="65" y2="125" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
                <line x1="115" y1="15" x2="115" y2="125" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
                <line x1="20" y1="52" x2="160" y2="52" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
                <line x1="20" y1="88" x2="160" y2="88" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
                {/* X Marks */}
                <path d="M32 24L52 44M52 24L32 44" stroke="#38BDF8" strokeWidth="4.5" strokeLinecap="round" />
                <path d="M80 60L100 80M100 60L80 80" stroke="#38BDF8" strokeWidth="4.5" strokeLinecap="round" />
                <path d="M128 96L148 116M148 96L128 116" stroke="#38BDF8" strokeWidth="4.5" strokeLinecap="round" />
                {/* O Marks */}
                <circle cx="138" cy="34" r="11" stroke="#FBBF24" strokeWidth="4.5" />
                <circle cx="42" cy="106" r="11" stroke="#A855F7" strokeWidth="4.5" />
                {/* Winning Diagonal */}
                <line x1="26" y1="18" x2="154" y2="122" stroke="#FBBF24" strokeWidth="2.5" strokeDasharray="5 4" />
              </svg>
            ) : (
              <div className="flex flex-col items-center gap-2 text-slate-400">
                <Box className="w-9 h-9 text-sky-400" />
                <span className="font-display font-bold text-sm text-slate-200">{game.title}</span>
              </div>
            )}
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#07090F]/85 via-transparent to-transparent pointer-events-none" />

        {game.is3D && (
          <span className="absolute top-3 right-3 px-2 py-0.5 rounded-md bg-[#07090F]/85 border border-sky-400/40 text-[11px] font-bold tracking-wide text-sky-300">
            3D WebGL
          </span>
        )}
      </div>

      {/* Card Body — Zero-Pill Unboxed Metadata */}
      <div className="flex-1 flex flex-col p-4 sm:p-5">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-medium text-sky-600 dark:text-sky-400">
            {primaryCat?.label.replace(' Games', '') ?? game.primaryCategory}
          </span>
          <span aria-hidden="true">·</span>
          <span>{game.playersLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-num">Best {highScore.toLocaleString()}</span>
        </div>

        <h3 className="mt-1.5 font-display text-lg font-bold text-slate-900 dark:text-white leading-snug">
          {game.title}
        </h3>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 line-clamp-2 flex-1">
          {game.description}
        </p>

        <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onPlay(game)}
            className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <Play className="w-4 h-4 fill-current shrink-0" />
            <span>Play Now</span>
          </button>
          <button
            type="button"
            onClick={() => onInspect(game)}
            aria-label={`View instructions for ${game.title}`}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            <Info className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Guide</span>
          </button>
        </div>
      </div>
    </article>
  );
};

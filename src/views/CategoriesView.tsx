import React from 'react';
import { GAME_CATEGORIES, GAMES_CATALOG } from '../data/gamesCatalog';
import { GameCard } from '../components/GameCard';
import { GameCategoryId, GameDefinition, PlayerProfile } from '../types/gaming';

interface CategoriesViewProps {
  profile: PlayerProfile;
  selectedCategory: GameCategoryId | 'all';
  onSelectCategory: (cat: GameCategoryId | 'all') => void;
  onPlayGame: (game: GameDefinition) => void;
  onInspectGame: (game: GameDefinition) => void;
}

export const CategoriesView: React.FC<CategoriesViewProps> = ({
  profile,
  selectedCategory,
  onSelectCategory,
  onPlayGame,
  onInspectGame,
}) => {
  const visibleCategories =
    selectedCategory === 'all'
      ? GAME_CATEGORIES
      : GAME_CATEGORIES.filter((c) => c.id === selectedCategory);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Game Categories
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Every section below contains real, immediately playable titles with full keyboard and mobile touch support.
        </p>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onSelectCategory('all')}
          className={`min-h-[40px] px-4 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            selectedCategory === 'all'
              ? 'bg-sky-500 text-slate-950'
              : 'bg-white dark:bg-[#0E131F] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-sky-400/50'
          }`}
        >
          All Sections (A–H)
        </button>

        {GAME_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelectCategory(cat.id)}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              selectedCategory === cat.id
                ? 'bg-sky-500 text-slate-950'
                : 'bg-white dark:bg-[#0E131F] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-sky-400/50'
            }`}
          >
            {cat.code}. {cat.label.replace(' Games', '')}
          </button>
        ))}
      </div>

      {/* Separate Category Sections A–H */}
      <div className="space-y-10">
        {visibleCategories.map((cat) => {
          const games = GAMES_CATALOG.filter((g) => g.categories.includes(cat.id));
          return (
            <section
              key={cat.id}
              className="pt-6 border-t border-slate-200 dark:border-slate-800/80 first:pt-0 first:border-t-0"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    {cat.code}. {cat.label}
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{cat.description}</p>
                </div>
                <span className="font-mono-num text-xs text-slate-500 dark:text-slate-400">
                  {games.length} Playable {games.length === 1 ? 'Title' : 'Titles'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {games.map((game) => (
                  <GameCard
                    key={`${cat.id}-${game.id}`}
                    game={game}
                    highScore={profile.highScores[game.id] ?? 0}
                    onPlay={onPlayGame}
                    onInspect={onInspectGame}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};

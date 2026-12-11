import React, { useState } from 'react';
import { ArrowRight, Play, Sparkles, Trophy, Award, Gamepad2 } from 'lucide-react';
import { ACHIEVEMENTS_CATALOG, getLevelInfo } from '../data/achievements';
import { GAME_CATEGORIES, GAMES_CATALOG, getGameById } from '../data/gamesCatalog';
import { BrandLogo } from '../components/BrandLogo';
import { GameCard } from '../components/GameCard';
import { GameCategoryId, GameDefinition, NavSection, PlayerProfile } from '../types/gaming';

interface DashboardViewProps {
  profile: PlayerProfile;
  searchQuery: string;
  onPlayGame: (game: GameDefinition) => void;
  onInspectGame: (game: GameDefinition) => void;
  onNavigate: (section: NavSection, categoryFilter?: GameCategoryId) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  searchQuery,
  onPlayGame,
  onInspectGame,
  onNavigate,
}) => {
  const [heroImgError, setHeroImgError] = useState(false);
  const { level, rankTitle, progressPct } = getLevelInfo(profile.xp);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const searchResults = normalizedQuery
    ? GAMES_CATALOG.filter(
        (g) =>
          g.title.toLowerCase().includes(normalizedQuery) ||
          g.subtitle.toLowerCase().includes(normalizedQuery) ||
          g.description.toLowerCase().includes(normalizedQuery) ||
          g.categories.some((c) => c.toLowerCase().includes(normalizedQuery))
      )
    : null;

  const featuredGames = GAMES_CATALOG.filter((g) => g.featured);
  const popularGames = GAMES_CATALOG.filter((g) => g.popular);
  const recentGames =
    profile.recentlyPlayed.length > 0
      ? profile.recentlyPlayed.map((id) => getGameById(id))
      : [];

  if (searchResults) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Search Results
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {searchResults.length} playable {searchResults.length === 1 ? 'game' : 'games'} matching "{searchQuery}"
            </p>
          </div>
        </div>

        {searchResults.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {searchResults.map((game) => (
              <GameCard
                key={game.id}
                game={game}
                highScore={profile.highScores[game.id] ?? 0}
                onPlay={onPlayGame}
                onInspect={onInspectGame}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-white dark:bg-[#0E131F] border border-slate-200 dark:border-slate-800 p-10 text-center">
            <p className="font-display text-lg font-bold text-slate-900 dark:text-white">
              No matching games found
            </p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Try searching for Racing, Cricket, Snake, Memory, Tic-Tac-Toe, or 3D.
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Welcome Hero Banner */}
      <section className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-[#0A0F1D] shadow-xl">
        {!heroImgError && (
          <img
            src="/src/assets/images/bg_gaming_hero_1796947274965.jpg"
            alt="BG – BALA GAMING Arena"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgError(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#07090F]/95 via-[#07090F]/80 to-[#07090F]/55" />

        <div className="relative z-10 p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-5">
            {/* Dedicated Brand Logo */}
            <div className="flex flex-wrap items-center gap-4">
              <BrandLogo
                customLogoUrl={profile.customLogoDataUrl}
                size="lg"
              />
            </div>

            <div>
              <p className="text-xs sm:text-sm font-semibold tracking-[0.22em] text-amber-400">
                PLAY • EXPLORE • ENJOY
              </p>
              <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white text-balance">
                Welcome to BG – BALA GAMING
              </h1>
              <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
                Jump directly into high-speed racing, floodlight cricket, tactical strategy, memory duels, cyber arcade action, and real-time 3D WebGL worlds — zero login barriers, saved locally across every screen.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onPlayGame(getGameById('car-racing'))}
                className="min-h-[46px] inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Play Featured Game</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('three-d')}
                className="min-h-[46px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/20 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Explore 3D Arena</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Compact Player Readiness Card */}
          <div className="w-full lg:w-72 rounded-2xl bg-[#0B101E]/90 border border-slate-700/80 p-5 shrink-0 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400">Active Player</p>
                <p className="font-display text-lg font-bold text-white truncate">
                  {profile.nickname}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-amber-400 font-semibold">Level {level}</p>
                <p className="text-[11px] text-slate-400">{rankTitle}</p>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-400 mb-1.5">
                <span>Level Progress</span>
                <span className="font-mono-num">{progressPct}%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-sky-400 via-purple-500 to-amber-400 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-800">
              <div>
                <p className="text-[11px] text-slate-400">Career Score</p>
                <p className="font-mono-num text-base font-bold text-sky-400">
                  {profile.totalScore.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Achievements</p>
                <p className="font-mono-num text-base font-bold text-amber-400">
                  {profile.unlockedAchievements.length}/{ACHIEVEMENTS_CATALOG.length}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Quick Stats Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#0E131F] border border-slate-200 dark:border-slate-800 p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-500 flex items-center justify-center shrink-0">
            <Gamepad2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Playable Titles</div>
            <div className="font-mono-num text-xl font-bold text-slate-900 dark:text-white">
              {GAMES_CATALOG.length} Ready
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#0E131F] border border-slate-200 dark:border-slate-800 p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center shrink-0">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Matches Played</div>
            <div className="font-mono-num text-xl font-bold text-slate-900 dark:text-white">
              {profile.gamesPlayed}
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#0E131F] border border-slate-200 dark:border-slate-800 p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Trophies Earned</div>
            <div className="font-mono-num text-xl font-bold text-slate-900 dark:text-white">
              {profile.unlockedAchievements.length} / {ACHIEVEMENTS_CATALOG.length}
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#0E131F] border border-slate-200 dark:border-slate-800 p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-400 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Player XP</div>
            <div className="font-mono-num text-xl font-bold text-slate-900 dark:text-white">
              {profile.xp.toLocaleString()}
            </div>
          </div>
        </div>
      </section>

      {/* Recently Played Games (Shown once user has played or with quick prompt) */}
      {recentGames.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Recently Played
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Pick up right where you left off.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {recentGames.slice(0, 3).map((game) => (
              <GameCard
                key={`recent-${game.id}`}
                game={game}
                highScore={profile.highScores[game.id] ?? 0}
                onPlay={onPlayGame}
                onInspect={onInspectGame}
                compact
              />
            ))}
          </div>
        </section>
      )}

      {/* Featured Games */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Featured Experiences
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Flagship racing, stadium cricket, and real-time 3D WebGL action.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('categories')}
            className="text-sm font-semibold text-sky-500 hover:text-sky-400 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <span>All Categories</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {featuredGames.map((game) => (
            <GameCard
              key={game.id}
              game={game}
              highScore={profile.highScores[game.id] ?? 0}
              onPlay={onPlayGame}
              onInspect={onInspectGame}
            />
          ))}
        </div>
      </section>

      {/* Popular Games (All 6 Real Playable Titles) */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            Popular Games
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Every title is 100% playable offline and online with keyboard and mobile touch support.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {popularGames.map((game) => (
            <GameCard
              key={`pop-${game.id}`}
              game={game}
              highScore={profile.highScores[game.id] ?? 0}
              onPlay={onPlayGame}
              onInspect={onInspectGame}
            />
          ))}
        </div>
      </section>

      {/* Browse All 8 Categories (A–H) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Game Categories
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Explore all 8 dedicated genres across BG – BALA GAMING.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {GAME_CATEGORIES.map((cat) => {
            const count = GAMES_CATALOG.filter((g) => g.categories.includes(cat.id)).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onNavigate('categories', cat.id)}
                className="text-left rounded-2xl bg-white dark:bg-[#0E131F] border border-slate-200 dark:border-slate-800 hover:border-sky-400/50 p-4 transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono-num font-bold text-amber-500">
                    Section {cat.code}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {count} {count === 1 ? 'Game' : 'Games'}
                  </span>
                </div>
                <h3 className="mt-1.5 font-display text-base font-bold text-slate-900 dark:text-white group-hover:text-sky-400 transition-colors">
                  {cat.label}
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                  {cat.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};

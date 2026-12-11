import React, { useEffect, useState } from 'react';
import { Trophy } from 'lucide-react';
import { GAMES_CATALOG } from '../data/gamesCatalog';
import { leaderboardService } from '../services/leaderboard';
import { GameId, LeaderboardEntry, PlayerProfile } from '../types/gaming';

interface LeaderboardViewProps {
  profile: PlayerProfile;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({ profile }) => {
  const [filterGame, setFilterGame] = useState<GameId | 'global'>('global');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    leaderboardService.getTopScores(filterGame, profile).then((rows) => {
      if (active) {
        setEntries(rows);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [filterGame, profile]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Arena Leaderboard
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Compare your local personal records against Season 1 Arena benchmarks. Ready for future online sync.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setFilterGame('global')}
          className={`min-h-[40px] px-4 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            filterGame === 'global'
              ? 'bg-amber-500 text-slate-950'
              : 'bg-white dark:bg-[#0E131F] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
          }`}
        >
          Global Career Score
        </button>

        {GAMES_CATALOG.map((game) => (
          <button
            key={game.id}
            type="button"
            onClick={() => setFilterGame(game.id)}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              filterGame === game.id
                ? 'bg-sky-500 text-slate-950'
                : 'bg-white dark:bg-[#0E131F] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            {game.title}
          </button>
        ))}
      </div>

      {/* Rankings Table */}
      <div className="overflow-x-auto rounded-2xl bg-white dark:bg-[#0E131F] border border-slate-200 dark:border-slate-800">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Loading rankings...
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-3.5 px-4 font-semibold">Rank</th>
                <th className="py-3.5 px-4 font-semibold">Player</th>
                <th className="py-3.5 px-4 font-semibold">Level</th>
                <th className="py-3.5 px-4 font-semibold">Source</th>
                <th className="py-3.5 px-4 font-semibold text-right">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {entries.map((entry, idx) => (
                <tr
                  key={entry.id}
                  className={
                    entry.isCurrentUser ? 'bg-sky-500/10' : 'hover:bg-slate-50 dark:hover:bg-slate-900/40'
                  }
                >
                  <td className="py-3.5 px-4 font-mono-num font-bold">
                    {idx === 0 ? (
                      <span className="inline-flex items-center gap-1.5 text-amber-400">
                        <Trophy className="w-4 h-4" /> #1
                      </span>
                    ) : (
                      <span className="text-slate-500 dark:text-slate-400">#{idx + 1}</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-white">
                    {entry.playerName}
                    {entry.isCurrentUser && (
                      <span className="ml-2 text-xs font-medium text-sky-500">(You)</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 font-mono-num text-slate-600 dark:text-slate-400">
                    Lv.{entry.level}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-500 dark:text-slate-400">
                    {entry.updatedAt}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono-num font-bold text-slate-900 dark:text-white">
                    {entry.score.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

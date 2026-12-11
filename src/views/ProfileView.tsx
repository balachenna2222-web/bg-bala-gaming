import React, { useState } from 'react';
import { Award, Check, Clock, Trophy, User } from 'lucide-react';
import { ACHIEVEMENTS_CATALOG, getLevelInfo } from '../data/achievements';
import { GAMES_CATALOG } from '../data/gamesCatalog';
import { BrandLogo } from '../components/BrandLogo';
import { PlayerProfile } from '../types/gaming';

interface ProfileViewProps {
  profile: PlayerProfile;
  onUpdateNickname: (nickname: string) => void;
  onUpdateAvatarColor: (color: string) => void;
}

const AVATAR_SWATCHES = ['#38BDF8', '#A855F7', '#FBBF24', '#10B981', '#F43F5E'];

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  onUpdateNickname,
  onUpdateAvatarColor,
}) => {
  const [nicknameInput, setNicknameInput] = useState(profile.nickname);
  const [savedNotice, setSavedNotice] = useState(false);

  const { level, currentLevelXp, nextLevelXp, progressPct, rankTitle } = getLevelInfo(
    profile.xp
  );
  const unlockedIds = new Set(profile.unlockedAchievements.map((u) => u.id));

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nicknameInput.trim() || 'Player One';
    onUpdateNickname(cleaned);
    setNicknameInput(cleaned);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Player Profile & Achievements
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Customize your identity, manage your BG Gaming logo, and track career milestones.
        </p>
      </div>

      {/* Top Grid: Identity + BG Logo Slot */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Player Identity Card */}
        <section className="rounded-2xl bg-white dark:bg-[#0E131F] border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <div className="flex items-center gap-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-slate-950 font-display text-xl font-extrabold shrink-0"
              style={{ backgroundColor: profile.avatarColor }}
            >
              {(profile.nickname || 'P')[0].toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-amber-500">
                Level {level} · {rankTitle}
              </div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white truncate">
                {profile.nickname}
              </h2>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
              <span>Experience Progress</span>
              <span className="font-mono-num">
                {currentLevelXp} / {nextLevelXp} XP
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-sky-400 via-purple-500 to-amber-400 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <form onSubmit={handleSaveName} className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <label
              htmlFor="player-nickname"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Player Nickname
            </label>
            <div className="flex gap-2">
              <input
                id="player-nickname"
                type="text"
                maxLength={24}
                value={nicknameInput}
                onChange={(e) => setNicknameInput(e.target.value)}
                className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-sky-400"
                placeholder="Enter your gamer tag"
              />
              <button
                type="submit"
                className="min-h-[44px] px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                {savedNotice ? (
                  <span className="inline-flex items-center gap-1">
                    <Check className="w-4 h-4" /> Saved
                  </span>
                ) : (
                  'Save'
                )}
              </button>
            </div>
          </form>

          <div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Badge Accent Color
            </p>
            <div className="flex items-center gap-2.5">
              {AVATAR_SWATCHES.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => onUpdateAvatarColor(swatch)}
                  aria-label={`Select badge color ${swatch}`}
                  className={`w-9 h-9 rounded-xl transition-transform cursor-pointer ${
                    profile.avatarColor === swatch
                      ? 'ring-2 ring-offset-2 ring-sky-400 dark:ring-offset-[#0E131F] scale-105'
                      : 'opacity-80 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: swatch }}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Dedicated BG Logo & Career Summary Card */}
        <section className="rounded-2xl bg-white dark:bg-[#0E131F] border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between gap-5">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              BG – BALA GAMING Crest
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Official BG – BALA GAMING emblem and career performance summary.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 flex items-center gap-4">
            <BrandLogo
              customLogoUrl={profile.customLogoDataUrl}
              size="lg"
            />
            <div>
              <div className="font-display text-base font-bold text-slate-900 dark:text-white">
                BG – BALA GAMING
              </div>
              <div className="text-xs font-semibold tracking-[0.16em] text-amber-500">
                PLAY • EXPLORE • ENJOY
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center pt-2 border-t border-slate-100 dark:border-slate-800">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Total Score</div>
              <div className="font-mono-num text-lg font-bold text-sky-500">
                {profile.totalScore.toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Played</div>
              <div className="font-mono-num text-lg font-bold text-purple-400">
                {profile.gamesPlayed}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Wins</div>
              <div className="font-mono-num text-lg font-bold text-amber-500">
                {profile.wins}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* High Scores Per Game */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold text-slate-900 dark:text-white">
          <Trophy className="w-5 h-5 text-amber-400" />
          <span>Personal High Scores</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {GAMES_CATALOG.map((game) => (
            <div
              key={game.id}
              className="rounded-xl bg-white dark:bg-[#0E131F] border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between"
            >
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {game.title}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{game.subtitle}</div>
              </div>
              <div className="font-mono-num text-lg font-bold text-sky-500">
                {(profile.highScores[game.id] ?? 0).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Achievements Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-slate-900 dark:text-white">
            <Award className="w-5 h-5 text-purple-400" />
            <span>Achievements & Rewards</span>
          </h2>
          <span className="font-mono-num text-xs font-semibold text-slate-500 dark:text-slate-400">
            {profile.unlockedAchievements.length} / {ACHIEVEMENTS_CATALOG.length} Unlocked
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {ACHIEVEMENTS_CATALOG.map((ach) => {
            const unlocked = unlockedIds.has(ach.id);
            return (
              <div
                key={ach.id}
                className={`rounded-2xl border p-4 transition-colors ${
                  unlocked
                    ? 'bg-white dark:bg-[#0E131F] border-amber-400/50 shadow-sm'
                    : 'bg-slate-50 dark:bg-[#0A0E18] border-slate-200 dark:border-slate-800/70 opacity-70'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span
                    className={`font-semibold ${
                      unlocked ? 'text-amber-500' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {ach.tier} Tier · +{ach.xpReward} XP
                  </span>
                  <span className="font-semibold text-slate-400">
                    {unlocked ? 'Unlocked' : 'Locked'}
                  </span>
                </div>
                <h3 className="mt-1.5 font-display text-base font-bold text-slate-900 dark:text-white">
                  {ach.title}
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  {ach.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Match History */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold text-slate-900 dark:text-white">
          <Clock className="w-5 h-5 text-sky-400" />
          <span>Recent Game History</span>
        </h2>

        {profile.history.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#0E131F] border border-slate-200 dark:border-slate-800 p-8 text-center">
            <User className="w-8 h-8 text-slate-500 mx-auto" />
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              No matches recorded yet. Launch any game to start building your history.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl bg-white dark:bg-[#0E131F] border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="py-3 px-4 font-semibold">Game</th>
                  <th className="py-3 px-4 font-semibold">Mode</th>
                  <th className="py-3 px-4 font-semibold">Result</th>
                  <th className="py-3 px-4 font-semibold text-right">Score</th>
                  <th className="py-3 px-4 font-semibold text-right">Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {profile.history.slice(0, 12).map((session) => (
                  <tr key={session.id}>
                    <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                      {session.gameTitle}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                      {session.mode}
                    </td>
                    <td className="py-3 px-4 capitalize text-sky-500 font-medium">
                      {session.outcome}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-num font-bold text-slate-900 dark:text-white">
                      {session.score.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-num text-slate-500 dark:text-slate-400">
                      {session.durationSec}s
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

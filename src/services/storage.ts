import { evaluateNewAchievements } from '../data/achievements';
import { getGameById } from '../data/gamesCatalog';
import {
  AchievementDefinition,
  AppSettings,
  GameCompletionPayload,
  GameId,
  GameSessionRecord,
  PlayerProfile,
} from '../types/gaming';

const PROFILE_KEY = 'bg_bala_gaming_profile_v1';
const SETTINGS_KEY = 'bg_bala_gaming_settings_v1';

export const DEFAULT_PROFILE: PlayerProfile = {
  nickname: 'Player One',
  avatarColor: '#38BDF8',
  customLogoDataUrl: null,
  totalScore: 0,
  xp: 0,
  gamesPlayed: 0,
  wins: 0,
  highScores: {},
  recentlyPlayed: [],
  history: [],
  unlockedAchievements: [],
};

export const DEFAULT_SETTINGS: AppSettings = {
  musicEnabled: false,
  sfxEnabled: true,
  volume: 0.65,
  theme: 'obsidian-neon',
  reducedMotion: false,
  touchControlsMode: 'auto',
};

export function loadProfile(): PlayerProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return { ...DEFAULT_PROFILE };
    const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
    return {
      ...DEFAULT_PROFILE,
      ...parsed,
      highScores: parsed.highScores ?? {},
      recentlyPlayed: Array.isArray(parsed.recentlyPlayed) ? parsed.recentlyPlayed : [],
      history: Array.isArray(parsed.history) ? parsed.history : [],
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements
        : [],
    };
  } catch {
    return { ...DEFAULT_PROFILE };
  }
}

export function saveProfile(profile: PlayerProfile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Handle storage quota gracefully without crashing gameplay
  }
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore quota errors
  }
}

export function recordGameSession(
  current: PlayerProfile,
  payload: GameCompletionPayload
): {
  updatedProfile: PlayerProfile;
  isNewHighScore: boolean;
  xpEarned: number;
  newlyUnlocked: AchievementDefinition[];
} {
  const game = getGameById(payload.gameId);
  const prevBest = current.highScores[payload.gameId] ?? 0;
  const isNewHighScore = payload.score > prevBest;
  const nextBest = Math.max(prevBest, payload.score);

  const session: GameSessionRecord = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    gameId: payload.gameId,
    gameTitle: game.title,
    score: payload.score,
    outcome: payload.outcome,
    mode: payload.mode,
    durationSec: payload.durationSec,
    playedAt: new Date().toISOString(),
  };

  const recentFiltered = current.recentlyPlayed.filter((id) => id !== payload.gameId);
  const nextRecentlyPlayed: GameId[] = [payload.gameId, ...recentFiltered].slice(0, 6);

  const baseXp = Math.max(25, Math.min(250, Math.round(payload.score * 0.25) + (payload.outcome === 'win' ? 50 : 20)));

  const candidateProfile: PlayerProfile = {
    ...current,
    totalScore: current.totalScore + Math.max(0, payload.score),
    xp: current.xp + baseXp,
    gamesPlayed: current.gamesPlayed + 1,
    wins: current.wins + (payload.outcome === 'win' ? 1 : 0),
    highScores: {
      ...current.highScores,
      [payload.gameId]: nextBest,
    },
    recentlyPlayed: nextRecentlyPlayed,
    history: [session, ...current.history].slice(0, 30),
  };

  const newlyUnlocked = evaluateNewAchievements(candidateProfile, payload);
  const bonusXp = newlyUnlocked.reduce((sum, a) => sum + a.xpReward, 0);
  const nowIso = new Date().toISOString();

  const updatedProfile: PlayerProfile = {
    ...candidateProfile,
    xp: candidateProfile.xp + bonusXp,
    unlockedAchievements: [
      ...candidateProfile.unlockedAchievements,
      ...newlyUnlocked.map((a) => ({ id: a.id, unlockedAt: nowIso })),
    ],
  };

  saveProfile(updatedProfile);

  return {
    updatedProfile,
    isNewHighScore,
    xpEarned: baseXp + bonusXp,
    newlyUnlocked,
  };
}

export function resetAllLocalProgress(): PlayerProfile {
  const fresh: PlayerProfile = { ...DEFAULT_PROFILE };
  saveProfile(fresh);
  return fresh;
}

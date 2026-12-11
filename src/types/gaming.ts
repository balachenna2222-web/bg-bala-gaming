export type GameCategoryId =
  | 'racing'
  | 'cricket'
  | 'puzzle'
  | 'brain'
  | 'arcade'
  | 'strategy'
  | 'adventure'
  | 'multiplayer';

export type GameId =
  | 'car-racing'
  | 'cricket-batting'
  | 'tic-tac-toe'
  | 'memory-cards'
  | 'snake'
  | 'cyber-tunnel-3d';

export type NavSection =
  | 'home'
  | 'categories'
  | 'three-d'
  | 'profile'
  | 'leaderboard'
  | 'settings';

export type ThemeMode = 'obsidian-neon' | 'cyber-amethyst' | 'platinum-light';

export interface GameCategory {
  id: GameCategoryId;
  code: string;
  label: string;
  description: string;
  accentHex: string;
}

export interface GameControlHint {
  input: string;
  action: string;
}

export interface GameDefinition {
  id: GameId;
  title: string;
  subtitle: string;
  primaryCategory: GameCategoryId;
  categories: GameCategoryId[];
  is3D: boolean;
  featured?: boolean;
  popular?: boolean;
  playersLabel: string;
  difficultyLabel: string;
  coverImage?: string;
  accentColor: string;
  description: string;
  instructions: string[];
  keyboardControls: GameControlHint[];
  touchControls: GameControlHint[];
}

export interface GameSessionRecord {
  id: string;
  gameId: GameId;
  gameTitle: string;
  score: number;
  outcome: 'win' | 'loss' | 'draw' | 'completed';
  mode: string;
  durationSec: number;
  playedAt: string;
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  tier: 'Silver' | 'Gold' | 'Platinum';
  iconName: string;
}

export interface UnlockedAchievement {
  id: string;
  unlockedAt: string;
}

export interface PlayerProfile {
  nickname: string;
  avatarColor: string;
  customLogoDataUrl: string | null;
  totalScore: number;
  xp: number;
  gamesPlayed: number;
  wins: number;
  highScores: Partial<Record<GameId, number>>;
  recentlyPlayed: GameId[];
  history: GameSessionRecord[];
  unlockedAchievements: UnlockedAchievement[];
}

export interface AppSettings {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  volume: number;
  theme: ThemeMode;
  reducedMotion: boolean;
  touchControlsMode: 'auto' | 'always' | 'keyboard-only';
}

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  gameId: GameId | 'global';
  score: number;
  level: number;
  isCurrentUser: boolean;
  updatedAt: string;
}

export interface GameCompletionPayload {
  gameId: GameId;
  score: number;
  outcome: 'win' | 'loss' | 'draw' | 'completed';
  mode: string;
  durationSec: number;
  meta?: {
    sixesHit?: number;
    highestCombo?: number;
    aiDifficulty?: string;
    gridSize?: string;
  };
}

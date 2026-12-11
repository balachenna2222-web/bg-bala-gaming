import { getLevelInfo } from '../data/achievements';
import { GameId, LeaderboardEntry, PlayerProfile } from '../types/gaming';

export interface LeaderboardProvider {
  getTopScores(gameId: GameId | 'global', currentProfile: PlayerProfile): Promise<LeaderboardEntry[]>;
}

const LOCAL_RIVALS: Array<{ name: string; baseMultiplier: number; level: number }> = [
  { name: 'Aarav_VX', baseMultiplier: 1.15, level: 7 },
  { name: 'KiraNeon', baseMultiplier: 0.92, level: 6 },
  { name: 'Vikram77', baseMultiplier: 0.78, level: 5 },
  { name: 'ElenaPulse', baseMultiplier: 0.64, level: 4 },
  { name: 'RohanStrike', baseMultiplier: 0.48, level: 3 },
];

const REFERENCE_CAP: Record<GameId | 'global', number> = {
  global: 4200,
  'car-racing': 1400,
  'cricket-batting': 72,
  'tic-tac-toe': 450,
  'memory-cards': 1100,
  snake: 320,
  'cyber-tunnel-3d': 1250,
};

class LocalLeaderboardProvider implements LeaderboardProvider {
  async getTopScores(
    gameId: GameId | 'global',
    currentProfile: PlayerProfile
  ): Promise<LeaderboardEntry[]> {
    const cap = REFERENCE_CAP[gameId] ?? 1000;
    const { level } = getLevelInfo(currentProfile.xp);

    const userScore =
      gameId === 'global'
        ? currentProfile.totalScore
        : (currentProfile.highScores[gameId] ?? 0);

    const rivalEntries: LeaderboardEntry[] = LOCAL_RIVALS.map((r, idx) => ({
      id: `rival-${gameId}-${idx}`,
      playerName: r.name,
      gameId,
      score: Math.round(cap * r.baseMultiplier),
      level: r.level,
      isCurrentUser: false,
      updatedAt: 'Season 1',
    }));

    const userEntry: LeaderboardEntry = {
      id: `user-${gameId}`,
      playerName: currentProfile.nickname || 'Player One',
      gameId,
      score: userScore,
      level,
      isCurrentUser: true,
      updatedAt: 'Local Save',
    };

    return [...rivalEntries, userEntry].sort((a, b) => b.score - a.score);
  }
}

// Future online API provider can swap in here cleanly without modifying UI consumers.
export const leaderboardService: LeaderboardProvider = new LocalLeaderboardProvider();

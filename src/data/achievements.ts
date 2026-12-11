import { AchievementDefinition, GameCompletionPayload, PlayerProfile } from '../types/gaming';

export const ACHIEVEMENTS_CATALOG: AchievementDefinition[] = [
  {
    id: 'first-launch',
    title: 'Arena Rookie',
    description: 'Complete your very first match in BG – BALA GAMING.',
    xpReward: 100,
    tier: 'Silver',
    iconName: 'Sparkles',
  },
  {
    id: 'explorer-five',
    title: 'Multi-Genre Explorer',
    description: 'Play at least 4 different titles across the hub.',
    xpReward: 250,
    tier: 'Gold',
    iconName: 'Compass',
  },
  {
    id: 'speed-demon',
    title: 'Midnight Velocity',
    description: 'Score 800+ points in Neon Velocity 2D.',
    xpReward: 200,
    tier: 'Gold',
    iconName: 'Gauge',
  },
  {
    id: 'sixer-king',
    title: 'Stadium Sixer',
    description: 'Launch 3 or more sixes in a single Floodlight Cricket Striker innings.',
    xpReward: 220,
    tier: 'Gold',
    iconName: 'Trophy',
  },
  {
    id: 'century-striker',
    title: 'Floodlight Star',
    description: 'Score 40+ runs in a single Floodlight Cricket Striker match.',
    xpReward: 260,
    tier: 'Platinum',
    iconName: 'Crown',
  },
  {
    id: 'tactician',
    title: 'Grid Tactician',
    description: 'Win a round of Apex Tic-Tac-Toe against Tactical or Grandmaster AI.',
    xpReward: 180,
    tier: 'Silver',
    iconName: 'Cpu',
  },
  {
    id: 'memory-savant',
    title: 'Obsidian Recall',
    description: 'Complete Obsidian Pair Matrix with a 3+ match streak.',
    xpReward: 200,
    tier: 'Gold',
    iconName: 'Brain',
  },
  {
    id: 'serpent-master',
    title: 'Cyber Serpent',
    description: 'Reach 150+ points in Cyber Serpent Arena.',
    xpReward: 200,
    tier: 'Gold',
    iconName: 'Zap',
  },
  {
    id: 'pilot-3d',
    title: '3D Tunnel Pilot',
    description: 'Score 400+ points in HyperTunnel 3D.',
    xpReward: 280,
    tier: 'Platinum',
    iconName: 'Rocket',
  },
  {
    id: 'score-1000',
    title: 'Rising Contender',
    description: 'Accumulate 1,500+ total career score across all games.',
    xpReward: 180,
    tier: 'Silver',
    iconName: 'Award',
  },
  {
    id: 'score-5000',
    title: 'Grandmaster Vault',
    description: 'Accumulate 5,000+ total career score across all games.',
    xpReward: 400,
    tier: 'Platinum',
    iconName: 'Gem',
  },
  {
    id: 'ten-matches',
    title: 'Dedicated Competitor',
    description: 'Complete 10 total game sessions.',
    xpReward: 220,
    tier: 'Gold',
    iconName: 'Flame',
  },
];

export function evaluateNewAchievements(
  profile: PlayerProfile,
  payload: GameCompletionPayload
): AchievementDefinition[] {
  const unlockedSet = new Set(profile.unlockedAchievements.map((u) => u.id));
  const newlyUnlocked: AchievementDefinition[] = [];

  const check = (id: string, condition: boolean) => {
    if (!unlockedSet.has(id) && condition) {
      const def = ACHIEVEMENTS_CATALOG.find((a) => a.id === id);
      if (def) {
        newlyUnlocked.push(def);
        unlockedSet.add(id);
      }
    }
  };

  const uniqueGamesPlayed = new Set(profile.history.map((h) => h.gameId)).size;

  check('first-launch', profile.gamesPlayed >= 1);
  check('explorer-five', uniqueGamesPlayed >= 4);
  check('speed-demon', payload.gameId === 'car-racing' && payload.score >= 800);
  check('sixer-king', payload.gameId === 'cricket-batting' && (payload.meta?.sixesHit ?? 0) >= 3);
  check('century-striker', payload.gameId === 'cricket-batting' && payload.score >= 40);
  check(
    'tactician',
    payload.gameId === 'tic-tac-toe' &&
      payload.outcome === 'win' &&
      (payload.meta?.aiDifficulty === 'medium' || payload.meta?.aiDifficulty === 'hard')
  );
  check(
    'memory-savant',
    payload.gameId === 'memory-cards' &&
      payload.outcome === 'win' &&
      (payload.meta?.highestCombo ?? 0) >= 3
  );
  check('serpent-master', payload.gameId === 'snake' && payload.score >= 150);
  check('pilot-3d', payload.gameId === 'cyber-tunnel-3d' && payload.score >= 400);
  check('score-1000', profile.totalScore >= 1500);
  check('score-5000', profile.totalScore >= 5000);
  check('ten-matches', profile.gamesPlayed >= 10);

  return newlyUnlocked;
}

export function getLevelInfo(xp: number) {
  const level = Math.floor(xp / 500) + 1;
  const currentLevelXp = xp % 500;
  const nextLevelXp = 500;
  const progressPct = Math.min(100, Math.round((currentLevelXp / nextLevelXp) * 100));

  const ranks = [
    'Arena Rookie',
    'Circuit Challenger',
    'Silver Striker',
    'Neon Tactician',
    'Amethyst Ace',
    'Golden Vanguard',
    'Apex Legend',
    'BG Grandmaster',
  ];
  const rankTitle = ranks[Math.min(level - 1, ranks.length - 1)];

  return { level, currentLevelXp, nextLevelXp, progressPct, rankTitle };
}

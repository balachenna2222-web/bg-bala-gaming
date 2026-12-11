import { GameCategory, GameDefinition, GameId } from '../types/gaming';

export const GAME_CATEGORIES: GameCategory[] = [
  {
    id: 'racing',
    code: 'A',
    label: 'Racing Games',
    description: 'High-speed street circuits and futuristic velocity runs.',
    accentHex: '#38BDF8',
  },
  {
    id: 'cricket',
    code: 'B',
    label: 'Cricket Games',
    description: 'Floodlit pitch timing challenges and boundary blitzes.',
    accentHex: '#FBBF24',
  },
  {
    id: 'puzzle',
    code: 'C',
    label: 'Puzzle Games',
    description: 'Pattern recognition, spatial matching, and visual recall.',
    accentHex: '#A855F7',
  },
  {
    id: 'brain',
    code: 'D',
    label: 'Brain Games',
    description: 'Sharp cognitive tests, tactical foresight, and memory duels.',
    accentHex: '#38BDF8',
  },
  {
    id: 'arcade',
    code: 'E',
    label: 'Arcade Games',
    description: 'Pure reflex action, combo multipliers, and endless high-score chases.',
    accentHex: '#A855F7',
  },
  {
    id: 'strategy',
    code: 'F',
    label: 'Strategy Games',
    description: 'Calculated turn-based duels against adaptive AI opponents.',
    accentHex: '#FBBF24',
  },
  {
    id: 'adventure',
    code: 'G',
    label: 'Adventure Games',
    description: 'Immersive 3D horizon voyages through uncharted cyber tunnels.',
    accentHex: '#38BDF8',
  },
  {
    id: 'multiplayer',
    code: 'H',
    label: 'Multiplayer Games',
    description: 'Head-to-head local pass-and-play modes for friends on one device.',
    accentHex: '#FBBF24',
  },
];

export const GAMES_CATALOG: GameDefinition[] = [
  {
    id: 'car-racing',
    title: 'Neon Velocity 2D',
    subtitle: 'Night Circuit Highway Dodger',
    primaryCategory: 'racing',
    categories: ['racing', 'arcade'],
    is3D: false,
    featured: true,
    popular: true,
    playersLabel: '1 Player',
    difficultyLabel: 'Dynamic Speed',
    coverImage: '/src/assets/images/game_car_racing_1796947275465.jpg',
    accentColor: '#38BDF8',
    description:
      'Weave through dense midnight traffic at blistering speeds. Collect golden nitro cells, trigger boost surges, and rack up near-miss bonuses across a four-lane wet asphalt highway.',
    instructions: [
      'Steer left and right across four highway lanes to avoid rival racers.',
      'Collect glowing Nitro Cells to recharge your boost meter and gain +50 bonus points.',
      'Pass closely beside rival cars without colliding to score Near-Miss combos.',
      'Your speed increases every 500 meters — stay sharp or trigger Nitro Boost for temporary shield surge.',
    ],
    keyboardControls: [
      { input: '← / → or A / D', action: 'Steer left & right' },
      { input: 'Space or ↑ / W', action: 'Activate Nitro Boost' },
      { input: 'P', action: 'Pause / Resume' },
      { input: 'R', action: 'Restart race' },
    ],
    touchControls: [
      { input: 'Left / Right Pads', action: 'Steer across lanes' },
      { input: 'Nitro Button', action: 'Engage Nitro Boost' },
      { input: 'Swipe Left / Right', action: 'Quick lane shift' },
    ],
  },
  {
    id: 'cricket-batting',
    title: 'Floodlight Cricket Striker',
    subtitle: 'Timing & Boundary Challenge',
    primaryCategory: 'cricket',
    categories: ['cricket', 'arcade'],
    is3D: false,
    featured: true,
    popular: true,
    playersLabel: '1 Player',
    difficultyLabel: 'Pro Timing',
    coverImage: '/src/assets/images/game_cricket_batting_1796947275543.jpg',
    accentColor: '#FBBF24',
    description:
      'Step onto the illuminated center crease under stadium floodlights. Read fast seamers, spinning deliveries, and sharp yorkers, then time your bat swing inside the golden sweet spot for towering sixes.',
    instructions: [
      'Watch the bowler run up and track the ball speed and bounce marker on the pitch.',
      'Strike when the ball enters the glowing Timing Zone at the bottom crease.',
      'Perfect timing launches a massive 6 Runs; good timing scores 4, 2, or 1 Run.',
      'Play a 3-Over Blitz (18 balls) or 3-Wicket Survival match to set a stadium record.',
    ],
    keyboardControls: [
      { input: 'Space or Enter', action: 'Swing Bat' },
      { input: '← / → or A / D', action: 'Select shot angle (Leg / Straight / Off)' },
      { input: 'P', action: 'Pause / Resume' },
    ],
    touchControls: [
      { input: 'SWING BAT Button', action: 'Time your shot at the crease' },
      { input: 'Shot Direction Pads', action: 'Aim Leg, Straight, or Off side' },
    ],
  },
  {
    id: 'tic-tac-toe',
    title: 'Apex Tic-Tac-Toe',
    subtitle: 'Tactical Grid Duel & Minimax AI',
    primaryCategory: 'strategy',
    categories: ['strategy', 'brain', 'multiplayer'],
    is3D: false,
    featured: false,
    popular: true,
    playersLabel: '1–2 Players',
    difficultyLabel: 'AI / Pass & Play',
    accentColor: '#38BDF8',
    description:
      'Challenge an unbeatable Minimax tactical engine, sharpen your opening traps on Medium, or face a friend side-by-side in 2-Player Pass & Play mode.',
    instructions: [
      'Choose Solo vs AI (Rookie, Tactical, or Grandmaster Minimax) or 2-Player Local Duel.',
      'Align three matching emblems horizontally, vertically, or diagonally to claim the round.',
      'Winning against Grandmaster or Tactical AI awards higher leaderboard points and XP.',
    ],
    keyboardControls: [
      { input: '1 – 9 Keys', action: 'Place mark in grid cell 1–9' },
      { input: 'R', action: 'Start new round' },
    ],
    touchControls: [
      { input: 'Tap Any Cell', action: 'Place your X or O emblem' },
    ],
  },
  {
    id: 'memory-cards',
    title: 'Obsidian Pair Matrix',
    subtitle: 'Precision Card Matching',
    primaryCategory: 'puzzle',
    categories: ['puzzle', 'brain', 'multiplayer'],
    is3D: false,
    featured: false,
    popular: true,
    playersLabel: '1–2 Players',
    difficultyLabel: '3 Grid Sizes',
    coverImage: '/src/assets/images/game_memory_cards_1796947277638.jpg',
    accentColor: '#A855F7',
    description:
      'Flip metallic obsidian cards to uncover matching geometric insignias. Chain consecutive matches for combo multipliers in Solo Rush or outscore a rival in 2-Player Duel.',
    instructions: [
      'Select Easy (4×3), Standard (4×4), or Master (6×4) card grids.',
      'Tap two cards per turn to reveal their engraved emblems.',
      'Consecutive matches build a Streak Multiplier; in 2-Player mode, matching keeps your turn!',
      'Clear the entire board with minimal moves and fast time for maximum score.',
    ],
    keyboardControls: [
      { input: 'Tab / Arrow Keys', action: 'Navigate cards' },
      { input: 'Enter / Space', action: 'Flip selected card' },
      { input: 'P', action: 'Pause timer' },
    ],
    touchControls: [
      { input: 'Tap Card', action: 'Reveal engraved emblem' },
    ],
  },
  {
    id: 'snake',
    title: 'Cyber Serpent Arena',
    subtitle: 'High-Speed Grid Arcade',
    primaryCategory: 'arcade',
    categories: ['arcade', 'brain'],
    is3D: false,
    featured: false,
    popular: true,
    playersLabel: '1 Player',
    difficultyLabel: 'Classic / Wrap',
    coverImage: '/src/assets/images/game_snake_arena_1796947275303.jpg',
    accentColor: '#A855F7',
    description:
      'Guide an electric energy serpent across a darkened cyber grid. Consume energy orbs, race for timed golden cores, and avoid colliding with your own lengthening tail.',
    instructions: [
      'Steer the serpent toward glowing blue Energy Orbs (+10 pts) to grow and score.',
      'Grab unstable Golden Cores (+50 pts) before their countdown timer expires.',
      'Toggle between Classic Arena (solid walls) and Portal Arena (wrap-around edges).',
      'Speed escalates smoothly as your serpent grows longer.',
    ],
    keyboardControls: [
      { input: 'Arrow Keys / WASD', action: 'Change serpent direction' },
      { input: 'P / Space', action: 'Pause / Resume' },
      { input: 'R', action: 'Restart game' },
    ],
    touchControls: [
      { input: 'On-Screen D-Pad', action: 'Steer Up, Down, Left, Right' },
      { input: 'Swipe on Grid', action: 'Quick directional turn' },
    ],
  },
  {
    id: 'cyber-tunnel-3d',
    title: 'HyperTunnel 3D',
    subtitle: 'Three.js WebGL Starfighter Odyssey',
    primaryCategory: 'adventure',
    categories: ['adventure', 'racing', 'arcade'],
    is3D: true,
    featured: true,
    popular: true,
    playersLabel: '1 Player · 3D',
    difficultyLabel: 'WebGL 60 FPS',
    coverImage: '/src/assets/images/game_3d_cyber_racer_1796947276462.jpg',
    accentColor: '#38BDF8',
    description:
      'Pilot a metallic multi-part starfighter through an infinite Three.js 3D geometric tunnel. Bank smoothly around laser barriers, thread golden energy rings, and push warp velocity to the limit.',
    instructions: [
      'Steer your 3D hovercraft horizontally and vertically inside the cyber tunnel.',
      'Thread through glowing Golden Rings for +50 combo points and shield charge.',
      'Evade crimson laser barriers — your ship has 3 Shield Integrity bars before hull breach.',
      'Built on a modular Three.js WebGL engine ready for future 3D titles.',
    ],
    keyboardControls: [
      { input: 'WASD or Arrow Keys', action: 'Pilot Left / Right / Up / Down' },
      { input: 'Shift or Space', action: 'Engage Warp Boost' },
      { input: 'P', action: 'Pause / Resume' },
    ],
    touchControls: [
      { input: 'Virtual Flight Pad', action: 'Steer starfighter in 3D space' },
      { input: 'Drag on Canvas', action: 'Direct proportional flight control' },
    ],
  },
];

export function getGameById(id: GameId): GameDefinition {
  const found = GAMES_CATALOG.find((g) => g.id === id);
  return found ?? GAMES_CATALOG[0];
}

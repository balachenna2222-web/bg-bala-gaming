import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Atom,
  Compass,
  Crown,
  Diamond,
  Flame,
  Hexagon,
  Rocket,
  Shield,
  Star,
  Target,
  Trophy,
  Zap,
  Users,
  User,
} from 'lucide-react';
import { soundEngine } from '../services/audio';
import { GameCompletionPayload } from '../types/gaming';

interface MemoryCardsGameProps {
  isPaused: boolean;
  resetSignal: number;
  onScoreChange: (score: number, statusText?: string) => void;
  onComplete: (payload: GameCompletionPayload) => void;
}

type GridPreset = '4x3' | '4x4' | '6x4';
type PlayMode = 'solo' | 'duel';

interface CardItem {
  uid: number;
  pairId: number;
  flipped: boolean;
  matched: boolean;
}

const EMBLEMS = [
  { name: 'Crown', Icon: Crown, color: 'text-amber-400' },
  { name: 'Shield', Icon: Shield, color: 'text-sky-400' },
  { name: 'Bolt', Icon: Zap, color: 'text-purple-400' },
  { name: 'Flame', Icon: Flame, color: 'text-amber-500' },
  { name: 'Star', Icon: Star, color: 'text-sky-300' },
  { name: 'Diamond', Icon: Diamond, color: 'text-purple-300' },
  { name: 'Compass', Icon: Compass, color: 'text-sky-400' },
  { name: 'Target', Icon: Target, color: 'text-amber-400' },
  { name: 'Trophy', Icon: Trophy, color: 'text-amber-300' },
  { name: 'Rocket', Icon: Rocket, color: 'text-sky-400' },
  { name: 'Atom', Icon: Atom, color: 'text-purple-400' },
  { name: 'Hexagon', Icon: Hexagon, color: 'text-slate-200' },
];

function createShuffledDeck(pairCount: number): CardItem[] {
  const deck: CardItem[] = [];
  for (let i = 0; i < pairCount; i++) {
    deck.push({ uid: i * 2, pairId: i, flipped: false, matched: false });
    deck.push({ uid: i * 2 + 1, pairId: i, flipped: false, matched: false });
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export const MemoryCardsGame: React.FC<MemoryCardsGameProps> = ({
  isPaused,
  resetSignal,
  onScoreChange,
  onComplete,
}) => {
  const [gridPreset, setGridPreset] = useState<GridPreset>('4x4');
  const [playMode, setPlayMode] = useState<PlayMode>('solo');
  const [cards, setCards] = useState<CardItem[]>(() => createShuffledDeck(8));
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [locked, setLocked] = useState(false);
  const [moves, setMoves] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [soloScore, setSoloScore] = useState(0);
  const [duelScores, setDuelScores] = useState<[number, number]>([0, 0]);
  const [activePlayer, setActivePlayer] = useState<0 | 1>(0);
  const completedRef = useRef(false);

  const pairCount = gridPreset === '4x3' ? 6 : gridPreset === '4x4' ? 8 : 12;

  const initBoard = useCallback(
    (pairs: number) => {
      completedRef.current = false;
      setCards(createShuffledDeck(pairs));
      setSelectedIndices([]);
      setLocked(false);
      setMoves(0);
      setElapsedSec(0);
      setCombo(0);
      setMaxCombo(0);
      setSoloScore(0);
      setDuelScores([0, 0]);
      setActivePlayer(0);
      onScoreChange(0, playMode === 'solo' ? '0 Moves · 0s' : 'Player 1 Turn');
    },
    [onScoreChange, playMode]
  );

  useEffect(() => {
    initBoard(pairCount);
  }, [resetSignal, pairCount, playMode, initBoard]);

  useEffect(() => {
    if (isPaused || completedRef.current) return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const handleCardTap = (idx: number) => {
    if (isPaused || locked || completedRef.current) return;
    const target = cards[idx];
    if (target.flipped || target.matched) return;

    soundEngine.play('flip');
    const updated = cards.map((c, i) => (i === idx ? { ...c, flipped: true } : c));
    setCards(updated);

    const nextSelection = [...selectedIndices, idx];
    setSelectedIndices(nextSelection);

    if (nextSelection.length === 2) {
      setLocked(true);
      const nextMoves = moves + 1;
      setMoves(nextMoves);

      const [firstIdx, secondIdx] = nextSelection;
      const firstCard = updated[firstIdx];
      const secondCard = updated[secondIdx];

      if (firstCard.pairId === secondCard.pairId) {
        soundEngine.play('match');
        const nextCombo = combo + 1;
        const nextMaxCombo = Math.max(maxCombo, nextCombo);
        setCombo(nextCombo);
        setMaxCombo(nextMaxCombo);

        const pointsGained = 50 * nextCombo;
        const nextSoloScore = soloScore + pointsGained;
        setSoloScore(nextSoloScore);

        const nextDuel: [number, number] = [...duelScores] as [number, number];
        nextDuel[activePlayer] += 100;
        setDuelScores(nextDuel);

        window.setTimeout(() => {
          const matchedDeck = updated.map((c, i) =>
            i === firstIdx || i === secondIdx ? { ...c, matched: true } : c
          );
          setCards(matchedDeck);
          setSelectedIndices([]);
          setLocked(false);

          const displayScore =
            playMode === 'solo' ? nextSoloScore : Math.max(nextDuel[0], nextDuel[1]);
          onScoreChange(
            displayScore,
            playMode === 'solo'
              ? `Streak x${nextCombo} · ${nextMoves} Moves`
              : `P1: ${nextDuel[0]} vs P2: ${nextDuel[1]}`
          );

          if (matchedDeck.every((c) => c.matched) && !completedRef.current) {
            completedRef.current = true;
            const timeBonus = Math.max(0, 240 - elapsedSec * 2);
            const finalScore =
              playMode === 'solo' ? nextSoloScore + timeBonus : Math.max(nextDuel[0], nextDuel[1]);
            soundEngine.play('win');
            onScoreChange(finalScore, 'Matrix Cleared!');
            onComplete({
              gameId: 'memory-cards',
              score: finalScore,
              outcome: 'win',
              mode:
                playMode === 'solo'
                  ? `Solo ${gridPreset}`
                  : `2P Duel ${gridPreset} (${nextDuel[0] >= nextDuel[1] ? 'P1' : 'P2'} Won)`,
              durationSec: Math.max(1, elapsedSec),
              meta: { highestCombo: nextMaxCombo, gridSize: gridPreset },
            });
          }
        }, 320);
      } else {
        setCombo(0);
        window.setTimeout(() => {
          const resetDeck = updated.map((c, i) =>
            i === firstIdx || i === secondIdx ? { ...c, flipped: false } : c
          );
          setCards(resetDeck);
          setSelectedIndices([]);
          setLocked(false);
          if (playMode === 'duel') {
            const nextPlayer = activePlayer === 0 ? 1 : 0;
            setActivePlayer(nextPlayer);
            onScoreChange(
              Math.max(duelScores[0], duelScores[1]),
              `Player ${nextPlayer + 1}'s Turn`
            );
          } else {
            onScoreChange(soloScore, `${nextMoves} Moves · ${elapsedSec}s`);
          }
        }, 720);
      }
    }
  };

  const gridColsClass =
    gridPreset === '6x4' ? 'grid-cols-4 sm:grid-cols-6 max-w-2xl' : 'grid-cols-4 max-w-lg';

  return (
    <div className="flex flex-col items-center justify-center w-full gap-4">
      {/* Controls Bar */}
      <div className="w-full max-w-2xl flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {(['4x3', '4x4', '6x4'] as GridPreset[]).map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setGridPreset(preset)}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                gridPreset === preset
                  ? 'bg-purple-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setPlayMode('solo')}
            className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              playMode === 'solo'
                ? 'bg-sky-500 text-slate-950'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Solo</span>
          </button>
          <button
            type="button"
            onClick={() => setPlayMode('duel')}
            className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              playMode === 'duel'
                ? 'bg-sky-500 text-slate-950'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>2P Duel</span>
          </button>
        </div>
      </div>

      {/* Match Stats */}
      {playMode === 'solo' ? (
        <div className="w-full max-w-lg grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 py-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Moves</div>
            <div className="font-mono-num text-sm font-bold text-slate-900 dark:text-white">
              {moves}
            </div>
          </div>
          <div className="rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 py-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Streak</div>
            <div className="font-mono-num text-sm font-bold text-purple-400">x{combo}</div>
          </div>
          <div className="rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 py-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Time</div>
            <div className="font-mono-num text-sm font-bold text-sky-500">{elapsedSec}s</div>
          </div>
        </div>
      ) : (
        <div className="w-full max-w-lg grid grid-cols-2 gap-3 text-center">
          <div
            className={`rounded-xl border py-2.5 transition-colors ${
              activePlayer === 0
                ? 'bg-sky-500/15 border-sky-400'
                : 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800'
            }`}
          >
            <div className="text-xs text-slate-400">Player 1 {activePlayer === 0 ? '· Active' : ''}</div>
            <div className="font-mono-num text-lg font-bold text-sky-400">{duelScores[0]}</div>
          </div>
          <div
            className={`rounded-xl border py-2.5 transition-colors ${
              activePlayer === 1
                ? 'bg-amber-500/15 border-amber-400'
                : 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800'
            }`}
          >
            <div className="text-xs text-slate-400">Player 2 {activePlayer === 1 ? '· Active' : ''}</div>
            <div className="font-mono-num text-lg font-bold text-amber-400">{duelScores[1]}</div>
          </div>
        </div>
      )}

      {/* Card Grid */}
      <div className={`grid ${gridColsClass} gap-2.5 sm:gap-3 w-full mx-auto`}>
        {cards.map((card, idx) => {
          const emblem = EMBLEMS[card.pairId % EMBLEMS.length];
          const EmblemIcon = emblem.Icon;
          const isOpen = card.flipped || card.matched;

          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => handleCardTap(idx)}
              disabled={isOpen || locked}
              aria-label={isOpen ? `${emblem.name} card` : `Hidden card ${idx + 1}`}
              className="perspective-1000 aspect-[3/4] w-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-xl"
            >
              <div
                className={`relative w-full h-full transition-transform duration-300 transform-style-3d ${
                  isOpen ? 'rotate-y-180' : ''
                }`}
              >
                {/* Card Back */}
                <div className="absolute inset-0 backface-hidden rounded-xl bg-gradient-to-br from-[#111829] to-[#0A0E17] border border-slate-700 hover:border-sky-400/60 flex items-center justify-center shadow-md">
                  <div className="w-8 h-8 rounded-lg border border-sky-400/25 flex items-center justify-center">
                    <span className="font-display text-xs font-bold text-sky-400/70">BG</span>
                  </div>
                </div>

                {/* Card Face */}
                <div
                  className={`absolute inset-0 backface-hidden rotate-y-180 rounded-xl border flex flex-col items-center justify-center gap-1.5 shadow-md ${
                    card.matched
                      ? 'bg-purple-500/15 border-purple-400/60'
                      : 'bg-[#151D30] border-sky-400/50'
                  }`}
                >
                  <EmblemIcon className={`w-7 h-7 sm:w-8 sm:h-8 ${emblem.color}`} />
                  <span className="text-[10px] font-medium text-slate-300">{emblem.name}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

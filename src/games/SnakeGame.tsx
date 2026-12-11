import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Play } from 'lucide-react';
import { soundEngine } from '../services/audio';
import { GameCompletionPayload } from '../types/gaming';

interface SnakeGameProps {
  isPaused: boolean;
  resetSignal: number;
  showTouchControls: boolean;
  onScoreChange: (score: number, statusText?: string) => void;
  onComplete: (payload: GameCompletionPayload) => void;
}

interface Point {
  x: number;
  y: number;
}

const GRID_SIZE = 18;
const CANVAS_PX = 432;
const CELL_PX = CANVAS_PX / GRID_SIZE;

function randomFreeCell(occupied: Point[]): Point {
  const free: Point[] = [];
  for (let x = 0; x < GRID_SIZE; x++) {
    for (let y = 0; y < GRID_SIZE; y++) {
      if (!occupied.some((p) => p.x === x && p.y === y)) {
        free.push({ x, y });
      }
    }
  }
  if (free.length === 0) return { x: 0, y: 0 };
  return free[Math.floor(Math.random() * free.length)];
}

export const SnakeGame: React.FC<SnakeGameProps> = ({
  isPaused,
  resetSignal,
  showTouchControls,
  onScoreChange,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'ended'>('ready');
  const [wrapWalls, setWrapWalls] = useState(false);

  const pausedRef = useRef(isPaused);
  pausedRef.current = isPaused;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const wrapRef = useRef(wrapWalls);
  wrapRef.current = wrapWalls;

  const gameRef = useRef({
    snake: [
      { x: 9, y: 9 },
      { x: 8, y: 9 },
      { x: 7, y: 9 },
    ] as Point[],
    dir: { x: 1, y: 0 } as Point,
    nextDir: { x: 1, y: 0 } as Point,
    food: { x: 14, y: 9 } as Point,
    bonusFood: null as { pos: Point; ttl: number } | null,
    score: 0,
    orbsEaten: 0,
    startTime: Date.now(),
    touchStart: null as Point | null,
  });

  const resetBoard = useCallback(() => {
    const startSnake = [
      { x: 9, y: 9 },
      { x: 8, y: 9 },
      { x: 7, y: 9 },
    ];
    gameRef.current = {
      snake: startSnake,
      dir: { x: 1, y: 0 },
      nextDir: { x: 1, y: 0 },
      food: randomFreeCell(startSnake),
      bonusFood: null,
      score: 0,
      orbsEaten: 0,
      startTime: Date.now(),
      touchStart: null,
    };
    onScoreChange(0, 'Length 3 · Ready');
  }, [onScoreChange]);

  useEffect(() => {
    resetBoard();
    setPhase('ready');
  }, [resetSignal, resetBoard]);

  const startSnakeGame = useCallback(() => {
    resetBoard();
    gameRef.current.startTime = Date.now();
    soundEngine.play('click');
    setPhase('playing');
  }, [resetBoard]);

  const turnSnake = useCallback((nx: number, ny: number) => {
    if (phaseRef.current !== 'playing' || pausedRef.current) return;
    const cur = gameRef.current.dir;
    if (cur.x + nx === 0 && cur.y + ny === 0) return; // Prevent 180 reversal
    gameRef.current.nextDir = { x: nx, y: ny };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phaseRef.current === 'ready' && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        startSnakeGame();
        return;
      }
      if (phaseRef.current !== 'playing' || pausedRef.current) return;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        turnSnake(0, -1);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        turnSnake(0, 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        turnSnake(-1, 0);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        turnSnake(1, 0);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [startSnakeGame, turnSnake]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let stepAccumulator = 0;

    const tickLoop = (now: number) => {
      const dt = Math.min(0.08, (now - lastTime) / 1000);
      lastTime = now;
      const g = gameRef.current;

      if (phaseRef.current === 'playing' && !pausedRef.current) {
        if (g.bonusFood) {
          g.bonusFood.ttl -= dt;
          if (g.bonusFood.ttl <= 0) g.bonusFood = null;
        }

        const stepInterval = Math.max(0.068, 0.145 - g.orbsEaten * 0.0022);
        stepAccumulator += dt;

        while (stepAccumulator >= stepInterval) {
          stepAccumulator -= stepInterval;
          g.dir = g.nextDir;
          let nextX = g.snake[0].x + g.dir.x;
          let nextY = g.snake[0].y + g.dir.y;

          if (wrapRef.current) {
            nextX = (nextX + GRID_SIZE) % GRID_SIZE;
            nextY = (nextY + GRID_SIZE) % GRID_SIZE;
          } else if (nextX < 0 || nextX >= GRID_SIZE || nextY < 0 || nextY >= GRID_SIZE) {
            soundEngine.play('crash');
            setPhase('ended');
            const durationSec = Math.max(1, Math.round((Date.now() - g.startTime) / 1000));
            onComplete({
              gameId: 'snake',
              score: g.score,
              outcome: g.score >= 100 ? 'win' : 'completed',
              mode: wrapRef.current ? 'Portal Walls' : 'Classic Arena',
              durationSec,
            });
            break;
          }

          const ateFood = nextX === g.food.x && nextY === g.food.y;
          const ateBonus =
            g.bonusFood !== null &&
            nextX === g.bonusFood.pos.x &&
            nextY === g.bonusFood.pos.y;

          const bodyToCheck = ateFood || ateBonus ? g.snake : g.snake.slice(0, -1);
          if (bodyToCheck.some((seg) => seg.x === nextX && seg.y === nextY)) {
            soundEngine.play('crash');
            setPhase('ended');
            const durationSec = Math.max(1, Math.round((Date.now() - g.startTime) / 1000));
            onComplete({
              gameId: 'snake',
              score: g.score,
              outcome: g.score >= 100 ? 'win' : 'completed',
              mode: wrapRef.current ? 'Portal Walls' : 'Classic Arena',
              durationSec,
            });
            break;
          }

          const nextHead = { x: nextX, y: nextY };
          g.snake.unshift(nextHead);

          if (ateFood) {
            g.score += 10;
            g.orbsEaten += 1;
            g.food = randomFreeCell(g.snake);
            soundEngine.play('score');
            if (g.orbsEaten % 5 === 0 && !g.bonusFood) {
              g.bonusFood = { pos: randomFreeCell(g.snake), ttl: 6.5 };
            }
          } else if (ateBonus) {
            g.score += 50;
            g.orbsEaten += 1;
            g.bonusFood = null;
            soundEngine.play('six');
          } else {
            g.snake.pop();
          }

          onScoreChange(
            g.score,
            `Length ${g.snake.length} · ${wrapRef.current ? 'Portal' : 'Classic'}`
          );
        }
      }

      // --- DRAW CYBER GRID ---
      ctx.fillStyle = '#070A12';
      ctx.fillRect(0, 0, CANVAS_PX, CANVAS_PX);

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= GRID_SIZE; i++) {
        const pos = i * CELL_PX;
        ctx.beginPath();
        ctx.moveTo(pos, 0);
        ctx.lineTo(pos, CANVAS_PX);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, pos);
        ctx.lineTo(CANVAS_PX, pos);
        ctx.stroke();
      }

      // Arena border glow
      ctx.strokeStyle = wrapRef.current ? '#A855F7' : '#38BDF8';
      ctx.lineWidth = 3;
      ctx.strokeRect(1.5, 1.5, CANVAS_PX - 3, CANVAS_PX - 3);

      // Energy Orb
      const fx = (g.food.x + 0.5) * CELL_PX;
      const fy = (g.food.y + 0.5) * CELL_PX;
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.arc(fx, fy, CELL_PX * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath();
      ctx.arc(fx - 2, fy - 2, CELL_PX * 0.13, 0, Math.PI * 2);
      ctx.fill();

      // Golden Bonus Core
      if (g.bonusFood) {
        const bx = (g.bonusFood.pos.x + 0.5) * CELL_PX;
        const by = (g.bonusFood.pos.y + 0.5) * CELL_PX;
        ctx.fillStyle = '#FBBF24';
        ctx.beginPath();
        ctx.arc(bx, by, CELL_PX * 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FEF3C7';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Serpent Segments
      g.snake.forEach((seg, idx) => {
        const isHead = idx === 0;
        const pad = isHead ? 1.5 : 2.5;
        const sx = seg.x * CELL_PX + pad;
        const sy = seg.y * CELL_PX + pad;
        const size = CELL_PX - pad * 2;

        ctx.fillStyle = isHead
          ? '#F8FAFC'
          : idx % 2 === 0
            ? '#A855F7'
            : '#7E22CE';
        ctx.beginPath();
        ctx.roundRect(sx, sy, size, size, isHead ? 6 : 5);
        ctx.fill();

        if (isHead) {
          ctx.fillStyle = '#0EA5E9';
          ctx.beginPath();
          ctx.arc(sx + size * 0.5, sy + size * 0.5, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      rafId = requestAnimationFrame(tickLoop);
    };

    rafId = requestAnimationFrame(tickLoop);
    return () => cancelAnimationFrame(rafId);
  }, [onComplete, onScoreChange]);

  return (
    <div className="flex flex-col items-center justify-center w-full gap-4">
      {/* Arena Mode Toggle */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setWrapWalls(false)}
          className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            !wrapWalls
              ? 'bg-sky-500 text-slate-950'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          Classic Solid Walls
        </button>
        <button
          type="button"
          onClick={() => setWrapWalls(true)}
          className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            wrapWalls
              ? 'bg-purple-600 text-white'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          Portal Wrap Edges
        </button>
      </div>

      {/* Snake Grid Canvas */}
      <div className="relative w-full max-w-[432px] rounded-2xl overflow-hidden border border-slate-300 dark:border-slate-700 shadow-xl bg-[#070A12]">
        <canvas
          ref={canvasRef}
          width={CANVAS_PX}
          height={CANVAS_PX}
          onTouchStart={(e) => {
            gameRef.current.touchStart = {
              x: e.touches[0].clientX,
              y: e.touches[0].clientY,
            };
          }}
          onTouchEnd={(e) => {
            const start = gameRef.current.touchStart;
            if (!start) return;
            const dx = e.changedTouches[0].clientX - start.x;
            const dy = e.changedTouches[0].clientY - start.y;
            if (Math.abs(dx) > 20 || Math.abs(dy) > 20) {
              if (Math.abs(dx) > Math.abs(dy)) {
                turnSnake(dx > 0 ? 1 : -1, 0);
              } else {
                turnSnake(0, dy > 0 ? 1 : -1);
              }
            }
            gameRef.current.touchStart = null;
          }}
          className="w-full h-auto max-h-[55vh] object-contain block touch-none"
        />

        {phase === 'ready' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/75 p-6 text-center">
            <h3 className="font-display text-2xl font-bold text-white">Cyber Serpent Arena</h3>
            <p className="mt-2 text-sm text-slate-300 max-w-xs">
              Collect blue Energy Orbs and timed Golden Cores. Use Arrow keys, WASD, swipe, or the D-Pad.
            </p>
            <button
              type="button"
              onClick={startSnakeGame}
              className="mt-5 min-h-[46px] inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-purple-500 hover:bg-purple-400 text-white font-bold text-sm cursor-pointer transition-colors"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Launch Serpent</span>
            </button>
          </div>
        )}
      </div>

      {/* Mobile Touch D-Pad */}
      {showTouchControls && (
        <div className="grid grid-cols-3 gap-2 w-48">
          <div />
          <button
            type="button"
            onClick={() => turnSnake(0, -1)}
            aria-label="Turn Up"
            className="min-h-[48px] flex items-center justify-center rounded-xl bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white active:scale-95 cursor-pointer"
          >
            <ArrowUp className="w-5 h-5" />
          </button>
          <div />
          <button
            type="button"
            onClick={() => turnSnake(-1, 0)}
            aria-label="Turn Left"
            className="min-h-[48px] flex items-center justify-center rounded-xl bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => turnSnake(0, 1)}
            aria-label="Turn Down"
            className="min-h-[48px] flex items-center justify-center rounded-xl bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white active:scale-95 cursor-pointer"
          >
            <ArrowDown className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => turnSnake(1, 0)}
            aria-label="Turn Right"
            className="min-h-[48px] flex items-center justify-center rounded-xl bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white active:scale-95 cursor-pointer"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
};

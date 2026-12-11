import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Zap, Play } from 'lucide-react';
import { soundEngine } from '../services/audio';
import { GameCompletionPayload } from '../types/gaming';

interface CarRacingGameProps {
  isPaused: boolean;
  resetSignal: number;
  showTouchControls: boolean;
  onScoreChange: (score: number, statusText?: string) => void;
  onComplete: (payload: GameCompletionPayload) => void;
}

interface TrafficCar {
  lane: number;
  y: number;
  speed: number;
  color: string;
  accent: string;
  passed: boolean;
  nearMissAwarded: boolean;
}

interface NitroPickup {
  lane: number;
  y: number;
  collected: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}

const LANE_COUNT = 4;
const CANVAS_W = 420;
const CANVAS_H = 600;
const ROAD_LEFT = 42;
const ROAD_W = CANVAS_W - ROAD_LEFT * 2;
const LANE_W = ROAD_W / LANE_COUNT;

const RIVAL_COLORS = [
  { body: '#94A3B8', accent: '#38BDF8' },
  { body: '#7C3AED', accent: '#E879F9' },
  { body: '#DC2626', accent: '#FCA5A5' },
  { body: '#D97706', accent: '#FDE68A' },
];

export const CarRacingGame: React.FC<CarRacingGameProps> = ({
  isPaused,
  resetSignal,
  showTouchControls,
  onScoreChange,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'ended'>('ready');
  const [hudStats, setHudStats] = useState({ speedKmh: 120, nitro: 65, nearMisses: 0 });

  const stateRef = useRef({
    playerLaneX: 1.5,
    targetLane: 1,
    speed: 280,
    distance: 0,
    bonusScore: 0,
    nitro: 65,
    boostTimer: 0,
    nearMisses: 0,
    traffic: [] as TrafficCar[],
    pickups: [] as NitroPickup[],
    particles: [] as Particle[],
    spawnTimer: 0,
    pickupTimer: 2.5,
    stripeOffset: 0,
    startTime: Date.now(),
    floatingText: '' as string,
    floatingTimer: 0,
    touchStartX: null as number | null,
  });

  const pausedRef = useRef(isPaused);
  pausedRef.current = isPaused;

  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const resetGameState = useCallback(() => {
    stateRef.current = {
      playerLaneX: 1.5,
      targetLane: 1,
      speed: 280,
      distance: 0,
      bonusScore: 0,
      nitro: 70,
      boostTimer: 0,
      nearMisses: 0,
      traffic: [],
      pickups: [],
      particles: [],
      spawnTimer: 0.6,
      pickupTimer: 3.0,
      stripeOffset: 0,
      startTime: Date.now(),
      floatingText: '',
      floatingTimer: 0,
      touchStartX: null,
    };
    setHudStats({ speedKmh: 120, nitro: 70, nearMisses: 0 });
    onScoreChange(0, 'Night Highway · Ready');
  }, [onScoreChange]);

  useEffect(() => {
    resetGameState();
    setPhase('ready');
  }, [resetSignal, resetGameState]);

  const startRace = useCallback(() => {
    resetGameState();
    stateRef.current.startTime = Date.now();
    soundEngine.play('boost');
    setPhase('playing');
  }, [resetGameState]);

  const steer = useCallback((delta: -1 | 1) => {
    if (phaseRef.current !== 'playing' || pausedRef.current) return;
    const next = Math.max(0, Math.min(LANE_COUNT - 1, stateRef.current.targetLane + delta));
    if (next !== stateRef.current.targetLane) {
      stateRef.current.targetLane = next;
      soundEngine.play('move');
    }
  }, []);

  const triggerNitro = useCallback(() => {
    if (phaseRef.current !== 'playing' || pausedRef.current) return;
    const s = stateRef.current;
    if (s.nitro >= 30 && s.boostTimer <= 0) {
      s.nitro = Math.max(0, s.nitro - 35);
      s.boostTimer = 2.4;
      s.floatingText = 'NITRO OVERDRIVE!';
      s.floatingTimer = 1.1;
      soundEngine.play('boost');
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phaseRef.current === 'ready' && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        startRace();
        return;
      }
      if (phaseRef.current !== 'playing' || pausedRef.current) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        steer(-1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        steer(1);
      } else if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        triggerNitro();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [steer, triggerNitro, startRace]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let hudSyncAcc = 0;

    const drawCar = (
      x: number,
      y: number,
      bodyColor: string,
      accentColor: string,
      isPlayer: boolean,
      boostActive: boolean
    ) => {
      const w = 44;
      const h = 76;
      const left = x - w / 2;
      const top = y - h / 2;

      ctx.save();

      // Ground shadow
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.roundRect(left + 4, top + 6, w, h, 10);
      ctx.fill();

      // Headlights / glow
      if (isPlayer) {
        const grad = ctx.createLinearGradient(x, top, x, top - 70);
        grad.addColorStop(0, boostActive ? 'rgba(251,191,36,0.45)' : 'rgba(56,189,248,0.35)');
        grad.addColorStop(1, 'rgba(56,189,248,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(left + 6, top);
        ctx.lineTo(left - 14, top - 70);
        ctx.lineTo(left + w + 14, top - 70);
        ctx.lineTo(left + w - 6, top);
        ctx.closePath();
        ctx.fill();
      }

      // Main chassis
      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.roundRect(left, top, w, h, 11);
      ctx.fill();

      // Center racing stripe
      ctx.fillStyle = accentColor;
      ctx.fillRect(x - 3, top + 4, 6, h - 8);

      // Windshield
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.roundRect(left + 7, top + (isPlayer ? 18 : 42), w - 14, 16, 4);
      ctx.fill();

      // Rear spoiler / bumper accents
      ctx.fillStyle = isPlayer ? '#38BDF8' : '#EF4444';
      ctx.fillRect(left + 5, isPlayer ? top + h - 5 : top + 2, 10, 3);
      ctx.fillRect(left + w - 15, isPlayer ? top + h - 5 : top + 2, 10, 3);

      // Shield ring during nitro
      if (isPlayer && boostActive) {
        ctx.strokeStyle = '#FBBF24';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(left - 5, top - 5, w + 10, h + 10, 14);
        ctx.stroke();
      }

      ctx.restore();
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const s = stateRef.current;

      if (phaseRef.current === 'playing' && !pausedRef.current) {
        // Boost & Speed Progression
        if (s.boostTimer > 0) {
          s.boostTimer = Math.max(0, s.boostTimer - dt);
        } else {
          s.nitro = Math.min(100, s.nitro + dt * 4.5);
        }

        const baseSpeed = 285 + Math.min(340, s.distance * 0.045);
        s.speed = s.boostTimer > 0 ? baseSpeed * 1.48 : baseSpeed;
        s.distance += s.speed * dt * 0.14;
        s.stripeOffset = (s.stripeOffset + s.speed * dt) % 64;

        // Smooth lane interpolation
        s.playerLaneX += (s.targetLane - s.playerLaneX) * Math.min(1, dt * 14);

        const playerX = ROAD_LEFT + LANE_W * (s.playerLaneX + 0.5);
        const playerY = CANVAS_H - 96;

        // Exhaust particles
        if (Math.random() < (s.boostTimer > 0 ? 0.9 : 0.45)) {
          s.particles.push({
            x: playerX + (Math.random() - 0.5) * 14,
            y: playerY + 38,
            vx: (Math.random() - 0.5) * 28,
            vy: 90 + Math.random() * 80,
            life: 0.35,
            color: s.boostTimer > 0 ? '#FBBF24' : '#38BDF8',
            size: s.boostTimer > 0 ? 4 : 2.5,
          });
        }

        // Spawn Traffic
        s.spawnTimer -= dt;
        if (s.spawnTimer <= 0) {
          const lane = Math.floor(Math.random() * LANE_COUNT);
          const palette = RIVAL_COLORS[Math.floor(Math.random() * RIVAL_COLORS.length)];
          // Prevent blocking all 4 lanes horizontally
          const nearby = s.traffic.filter((t) => t.y < 140);
          if (nearby.length < 3 && !nearby.some((t) => t.lane === lane)) {
            s.traffic.push({
              lane,
              y: -90,
              speed: 120 + Math.random() * 110,
              color: palette.body,
              accent: palette.accent,
              passed: false,
              nearMissAwarded: false,
            });
          }
          const minInterval = Math.max(0.36, 0.98 - s.distance * 0.00028);
          s.spawnTimer = minInterval + Math.random() * 0.35;
        }

        // Spawn Nitro Pickups
        s.pickupTimer -= dt;
        if (s.pickupTimer <= 0) {
          const lane = Math.floor(Math.random() * LANE_COUNT);
          s.pickups.push({ lane, y: -40, collected: false });
          s.pickupTimer = 4.2 + Math.random() * 3.0;
        }

        // Update Pickups
        for (const p of s.pickups) {
          p.y += s.speed * 0.72 * dt;
          const px = ROAD_LEFT + LANE_W * (p.lane + 0.5);
          if (!p.collected && Math.abs(px - playerX) < 34 && Math.abs(p.y - playerY) < 48) {
            p.collected = true;
            s.nitro = Math.min(100, s.nitro + 30);
            s.bonusScore += 50;
            s.floatingText = '+50 NITRO CELL';
            s.floatingTimer = 0.9;
            soundEngine.play('score');
          }
        }
        s.pickups = s.pickups.filter((p) => !p.collected && p.y < CANVAS_H + 50);

        // Update Traffic & Collisions
        let crashed = false;
        for (const car of s.traffic) {
          car.y += (s.speed - car.speed * 0.55) * dt;
          const cx = ROAD_LEFT + LANE_W * (car.lane + 0.5);

          const dx = Math.abs(cx - playerX);
          const dy = Math.abs(car.y - playerY);

          if (dx < 36 && dy < 64) {
            if (s.boostTimer > 0) {
              // Overdrive blasts past traffic!
              car.y = CANVAS_H + 200;
              s.bonusScore += 40;
              s.floatingText = 'SMASH +40';
              s.floatingTimer = 0.75;
              soundEngine.play('bat');
            } else {
              crashed = true;
              break;
            }
          } else if (!car.nearMissAwarded && dy < 76 && dx < 72 && car.y > playerY - 10) {
            car.nearMissAwarded = true;
            s.nearMisses += 1;
            s.bonusScore += 35;
            s.floatingText = 'NEAR MISS +35';
            s.floatingTimer = 0.8;
            soundEngine.play('match');
          }
        }
        s.traffic = s.traffic.filter((c) => c.y < CANVAS_H + 110);

        // Update Particles
        for (const pt of s.particles) {
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.life -= dt;
        }
        s.particles = s.particles.filter((p) => p.life > 0);

        if (s.floatingTimer > 0) {
          s.floatingTimer = Math.max(0, s.floatingTimer - dt);
        }

        const totalScore = Math.floor(s.distance) + s.bonusScore;
        const speedKmh = Math.round(s.speed * 0.45);

        hudSyncAcc += dt;
        if (hudSyncAcc >= 0.1) {
          hudSyncAcc = 0;
          setHudStats({
            speedKmh,
            nitro: Math.round(s.nitro),
            nearMisses: s.nearMisses,
          });
          onScoreChange(
            totalScore,
            `${speedKmh} km/h · Near Misses: ${s.nearMisses}`
          );
        }

        if (crashed) {
          soundEngine.play('crash');
          setPhase('ended');
          const durationSec = Math.max(1, Math.round((Date.now() - s.startTime) / 1000));
          onComplete({
            gameId: 'car-racing',
            score: totalScore,
            outcome: totalScore >= 400 ? 'win' : 'completed',
            mode: 'Midnight Circuit',
            durationSec,
          });
        }
      }

      // --- DRAW SCENE ---
      ctx.fillStyle = '#060911';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Roadside shoulders
      ctx.fillStyle = '#0B1120';
      ctx.fillRect(0, 0, ROAD_LEFT, CANVAS_H);
      ctx.fillRect(ROAD_LEFT + ROAD_W, 0, ROAD_LEFT, CANVAS_H);

      // Asphalt
      ctx.fillStyle = '#111827';
      ctx.fillRect(ROAD_LEFT, 0, ROAD_W, CANVAS_H);

      // Neon Guardrails
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(ROAD_LEFT - 3, 0, 3, CANVAS_H);
      ctx.fillStyle = '#A855F7';
      ctx.fillRect(ROAD_LEFT + ROAD_W, 0, 3, CANVAS_H);

      // Dashed Lane Dividers
      ctx.fillStyle = 'rgba(203, 213, 225, 0.35)';
      for (let lane = 1; lane < LANE_COUNT; lane++) {
        const lx = ROAD_LEFT + lane * LANE_W - 1.5;
        for (let y = -64 + s.stripeOffset; y < CANVAS_H; y += 64) {
          ctx.fillRect(lx, y, 3, 34);
        }
      }

      // Draw Nitro Pickups
      for (const p of s.pickups) {
        const px = ROAD_LEFT + LANE_W * (p.lane + 0.5);
        ctx.save();
        ctx.fillStyle = '#FBBF24';
        ctx.beginPath();
        ctx.arc(px, p.y, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#07090F';
        ctx.font = 'bold 12px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('N', px, p.y + 1);
        ctx.restore();
      }

      // Draw Traffic Cars
      for (const car of s.traffic) {
        const cx = ROAD_LEFT + LANE_W * (car.lane + 0.5);
        drawCar(cx, car.y, car.color, car.accent, false, false);
      }

      // Draw Particles
      for (const pt of s.particles) {
        ctx.fillStyle = pt.color;
        ctx.globalAlpha = Math.max(0, pt.life * 2.5);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Draw Player Car
      const playerX = ROAD_LEFT + LANE_W * (s.playerLaneX + 0.5);
      drawCar(playerX, CANVAS_H - 96, '#E2E8F0', '#38BDF8', true, s.boostTimer > 0);

      // Floating Callout
      if (s.floatingTimer > 0 && s.floatingText) {
        ctx.save();
        ctx.fillStyle = '#FBBF24';
        ctx.font = 'bold 16px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(s.floatingText, CANVAS_W / 2, 110);
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [onComplete, onScoreChange]);

  return (
    <div className="flex flex-col items-center justify-center w-full gap-4">
      {/* Telemetry Strip */}
      <div className="w-full max-w-[420px] grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 px-3 py-2">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Speed</div>
          <div className="font-mono-num text-sm font-bold text-sky-500">
            {hudStats.speedKmh} km/h
          </div>
        </div>
        <div className="rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 px-3 py-2">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Nitro</div>
          <div className="mt-1 h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-sky-400 to-amber-400 transition-all duration-100"
              style={{ width: `${hudStats.nitro}%` }}
            />
          </div>
        </div>
        <div className="rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 px-3 py-2">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Near Miss</div>
          <div className="font-mono-num text-sm font-bold text-purple-400">
            {hudStats.nearMisses}
          </div>
        </div>
      </div>

      {/* Racing Viewport */}
      <div className="relative w-full max-w-[420px] rounded-2xl overflow-hidden border border-slate-300 dark:border-slate-700 shadow-xl bg-[#060911]">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onTouchStart={(e) => {
            stateRef.current.touchStartX = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            const startX = stateRef.current.touchStartX;
            if (startX === null) return;
            const dx = e.changedTouches[0].clientX - startX;
            if (Math.abs(dx) > 24) {
              steer(dx < 0 ? -1 : 1);
            }
            stateRef.current.touchStartX = null;
          }}
          className="w-full h-auto max-h-[60vh] object-contain block touch-none"
        />

        {phase === 'ready' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 p-6 text-center">
            <h3 className="font-display text-2xl font-bold text-white">Neon Velocity 2D</h3>
            <p className="mt-2 text-sm text-slate-300 max-w-xs">
              Dodge midnight traffic, graze close for Near-Miss combos, and trigger Nitro Overdrive.
            </p>
            <button
              type="button"
              onClick={startRace}
              className="mt-5 min-h-[46px] inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm cursor-pointer transition-colors"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start Race</span>
            </button>
          </div>
        )}
      </div>

      {/* Responsive Touch Controls */}
      {showTouchControls && (
        <div className="w-full max-w-[420px] grid grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => steer(-1)}
            aria-label="Steer Left"
            className="min-h-[54px] flex items-center justify-center gap-1 rounded-xl bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-semibold active:scale-95 transition-transform cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
            <span className="text-xs">Left</span>
          </button>
          <button
            type="button"
            onClick={triggerNitro}
            aria-label="Nitro Boost"
            disabled={hudStats.nitro < 30}
            className="min-h-[54px] flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 disabled:opacity-40 text-slate-950 font-bold text-xs active:scale-95 transition-transform cursor-pointer"
          >
            <Zap className="w-4 h-4 fill-current" />
            <span>NITRO</span>
          </button>
          <button
            type="button"
            onClick={() => steer(1)}
            aria-label="Steer Right"
            className="min-h-[54px] flex items-center justify-center gap-1 rounded-xl bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-semibold active:scale-95 transition-transform cursor-pointer"
          >
            <span className="text-xs">Right</span>
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      )}
    </div>
  );
};

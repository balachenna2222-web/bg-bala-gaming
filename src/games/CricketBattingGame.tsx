import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Play, Zap } from 'lucide-react';
import { soundEngine } from '../services/audio';
import { GameCompletionPayload } from '../types/gaming';

interface CricketBattingGameProps {
  isPaused: boolean;
  resetSignal: number;
  showTouchControls: boolean;
  onScoreChange: (score: number, statusText?: string) => void;
  onComplete: (payload: GameCompletionPayload) => void;
}

type DeliveryType = 'Fast Seamer' | 'In-Swinger' | 'Spin Turn' | 'Yorker';
type ShotAngle = 'leg' | 'straight' | 'off';

const CANVAS_W = 460;
const CANVAS_H = 500;

export const CricketBattingGame: React.FC<CricketBattingGameProps> = ({
  isPaused,
  resetSignal,
  onScoreChange,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'ended'>('ready');
  const [matchMode, setMatchMode] = useState<'blitz' | 'survival'>('blitz');
  const [shotAngle, setShotAngle] = useState<ShotAngle>('straight');
  const [stats, setStats] = useState({
    runs: 0,
    wickets: 0,
    ballsBowled: 0,
    maxBalls: 18,
    sixes: 0,
    fours: 0,
    lastCallout: 'Ready at the crease',
    deliveryLabel: 'Fast Seamer',
  });

  const pausedRef = useRef(isPaused);
  pausedRef.current = isPaused;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const angleRef = useRef(shotAngle);
  angleRef.current = shotAngle;

  const gameRef = useRef({
    runs: 0,
    wickets: 0,
    ballsBowled: 0,
    maxBalls: 18,
    maxWickets: 3,
    sixes: 0,
    fours: 0,
    startTime: Date.now(),
    // Ball state
    ballState: 'waiting' as 'waiting' | 'bowling' | 'hit' | 'resolved',
    ballProgress: 0, // 0 bowler -> 1 stumps
    ballSpeed: 0.72,
    ballCurve: 0,
    deliveryType: 'Fast Seamer' as DeliveryType,
    waitTimer: 0.7,
    swingAnim: 0,
    hitVx: 0,
    hitVy: 0,
    hitX: CANVAS_W / 2,
    hitY: CANVAS_H - 95,
    callout: 'Watch the bowler!',
    calloutTimer: 0,
  });

  const scheduleNextBall = useCallback(() => {
    const g = gameRef.current;
    const types: DeliveryType[] = ['Fast Seamer', 'In-Swinger', 'Spin Turn', 'Yorker'];
    const chosen = types[Math.floor(Math.random() * types.length)];
    g.deliveryType = chosen;
    g.ballState = 'waiting';
    g.ballProgress = 0;
    g.waitTimer = 0.75;
    g.swingAnim = 0;

    if (chosen === 'Fast Seamer') {
      g.ballSpeed = 0.92;
      g.ballCurve = (Math.random() - 0.5) * 14;
    } else if (chosen === 'In-Swinger') {
      g.ballSpeed = 0.82;
      g.ballCurve = 36 * (Math.random() > 0.5 ? 1 : -1);
    } else if (chosen === 'Spin Turn') {
      g.ballSpeed = 0.62;
      g.ballCurve = 44 * (Math.random() > 0.5 ? 1 : -1);
    } else {
      g.ballSpeed = 1.05;
      g.ballCurve = 0;
    }

    setStats((prev) => ({
      ...prev,
      deliveryLabel: chosen,
    }));
  }, []);

  const resetMatch = useCallback(
    (mode: 'blitz' | 'survival' = matchMode) => {
      const maxBalls = mode === 'blitz' ? 18 : 999;
      const maxWickets = 3;
      gameRef.current = {
        runs: 0,
        wickets: 0,
        ballsBowled: 0,
        maxBalls,
        maxWickets,
        sixes: 0,
        fours: 0,
        startTime: Date.now(),
        ballState: 'waiting',
        ballProgress: 0,
        ballSpeed: 0.85,
        ballCurve: 0,
        deliveryType: 'Fast Seamer',
        waitTimer: 0.6,
        swingAnim: 0,
        hitVx: 0,
        hitVy: 0,
        hitX: CANVAS_W / 2,
        hitY: CANVAS_H - 95,
        callout: 'Watch the bowler!',
        calloutTimer: 0,
      };
      setStats({
        runs: 0,
        wickets: 0,
        ballsBowled: 0,
        maxBalls,
        sixes: 0,
        fours: 0,
        lastCallout: 'Step onto the crease',
        deliveryLabel: 'Fast Seamer',
      });
      onScoreChange(0, '0/0 · Over 0.0');
    },
    [matchMode, onScoreChange]
  );

  useEffect(() => {
    resetMatch(matchMode);
    setPhase('ready');
  }, [resetSignal, matchMode, resetMatch]);

  const startInnings = useCallback(() => {
    resetMatch(matchMode);
    gameRef.current.startTime = Date.now();
    scheduleNextBall();
    soundEngine.play('click');
    setPhase('playing');
  }, [matchMode, resetMatch, scheduleNextBall]);

  const finishMatch = useCallback(() => {
    const g = gameRef.current;
    setPhase('ended');
    soundEngine.play(g.runs >= 25 ? 'win' : 'gameover');
    const durationSec = Math.max(1, Math.round((Date.now() - g.startTime) / 1000));
    onComplete({
      gameId: 'cricket-batting',
      score: g.runs,
      outcome: g.runs >= 25 ? 'win' : 'completed',
      mode: matchMode === 'blitz' ? '3-Over Blitz' : '3-Wicket Survival',
      durationSec,
      meta: { sixesHit: g.sixes },
    });
  }, [matchMode, onComplete]);

  const swingBat = useCallback(() => {
    if (phaseRef.current !== 'playing' || pausedRef.current) return;
    const g = gameRef.current;
    if (g.ballState !== 'bowling' || g.swingAnim > 0) return;

    g.swingAnim = 0.28;
    const sweetCenter = 0.87;
    const diff = Math.abs(g.ballProgress - sweetCenter);

    let runsScored = 0;
    let isOut = false;
    let callout = 'DOT BALL';

    if (diff <= 0.048) {
      runsScored = 6;
      g.sixes += 1;
      callout = 'MASSIVE SIX! +6';
      soundEngine.play('six');
    } else if (diff <= 0.1) {
      runsScored = 4;
      g.fours += 1;
      callout = 'CRACKING FOUR! +4';
      soundEngine.play('bat');
    } else if (diff <= 0.16) {
      runsScored = 2;
      callout = 'SOLID TWO +2';
      soundEngine.play('bat');
    } else if (diff <= 0.22) {
      runsScored = 1;
      callout = 'QUICK SINGLE +1';
      soundEngine.play('score');
    } else if (diff <= 0.28) {
      runsScored = 0;
      callout = 'PLAYED & MISSED';
      soundEngine.play('move');
    } else {
      isOut = true;
      callout = 'CAUGHT OUT! WICKET';
      soundEngine.play('crash');
    }

    g.ballsBowled += 1;
    if (isOut) {
      g.wickets += 1;
    } else {
      g.runs += runsScored;
    }

    const angleDir =
      angleRef.current === 'leg' ? -1 : angleRef.current === 'off' ? 1 : 0;

    if (runsScored > 0) {
      g.ballState = 'hit';
      g.hitX = CANVAS_W / 2;
      g.hitY = CANVAS_H - 96;
      const speedMul = runsScored === 6 ? 620 : runsScored === 4 ? 480 : 280;
      g.hitVx = angleDir * speedMul * 0.72 + (Math.random() - 0.5) * 60;
      g.hitVy = -speedMul;
    } else {
      g.ballState = 'resolved';
    }

    g.callout = callout;
    g.calloutTimer = 1.0;

    const overs = `${Math.floor(g.ballsBowled / 6)}.${g.ballsBowled % 6}`;
    setStats({
      runs: g.runs,
      wickets: g.wickets,
      ballsBowled: g.ballsBowled,
      maxBalls: g.maxBalls,
      sixes: g.sixes,
      fours: g.fours,
      lastCallout: callout,
      deliveryLabel: g.deliveryType,
    });
    onScoreChange(g.runs, `${g.runs}/${g.wickets} · Over ${overs}`);

    if (g.wickets >= g.maxWickets || g.ballsBowled >= g.maxBalls) {
      window.setTimeout(() => {
        if (phaseRef.current === 'playing') finishMatch();
      }, 650);
    } else {
      window.setTimeout(() => {
        if (phaseRef.current === 'playing') scheduleNextBall();
      }, 850);
    }
  }, [finishMatch, onScoreChange, scheduleNextBall]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phaseRef.current === 'ready' && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        startInnings();
        return;
      }
      if (phaseRef.current !== 'playing' || pausedRef.current) return;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        swingBat();
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        setShotAngle('leg');
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        setShotAngle('straight');
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        setShotAngle('off');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [startInnings, swingBat]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();

    const drawLoop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const g = gameRef.current;

      if (phaseRef.current === 'playing' && !pausedRef.current) {
        if (g.swingAnim > 0) g.swingAnim = Math.max(0, g.swingAnim - dt);
        if (g.calloutTimer > 0) g.calloutTimer = Math.max(0, g.calloutTimer - dt);

        if (g.ballState === 'waiting') {
          g.waitTimer -= dt;
          if (g.waitTimer <= 0) {
            g.ballState = 'bowling';
            g.ballProgress = 0;
          }
        } else if (g.ballState === 'bowling') {
          g.ballProgress += g.ballSpeed * dt;
          if (g.ballProgress >= 1.05) {
            // Missed completely — Bowled!
            g.ballState = 'resolved';
            g.ballsBowled += 1;
            g.wickets += 1;
            g.callout = 'CLEAN BOWLED!';
            g.calloutTimer = 1.0;
            soundEngine.play('crash');

            const overs = `${Math.floor(g.ballsBowled / 6)}.${g.ballsBowled % 6}`;
            setStats({
              runs: g.runs,
              wickets: g.wickets,
              ballsBowled: g.ballsBowled,
              maxBalls: g.maxBalls,
              sixes: g.sixes,
              fours: g.fours,
              lastCallout: g.callout,
              deliveryLabel: g.deliveryType,
            });
            onScoreChange(g.runs, `${g.runs}/${g.wickets} · Over ${overs}`);

            if (g.wickets >= g.maxWickets || g.ballsBowled >= g.maxBalls) {
              window.setTimeout(() => {
                if (phaseRef.current === 'playing') finishMatch();
              }, 650);
            } else {
              window.setTimeout(() => {
                if (phaseRef.current === 'playing') scheduleNextBall();
              }, 850);
            }
          }
        } else if (g.ballState === 'hit') {
          g.hitX += g.hitVx * dt;
          g.hitY += g.hitVy * dt;
        }
      }

      // --- DRAW FLOODLIT CRICKET STADIUM ---
      ctx.fillStyle = '#070B14';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Outfield turf
      const turfGrad = ctx.createRadialGradient(CANVAS_W / 2, 220, 40, CANVAS_W / 2, 260, 320);
      turfGrad.addColorStop(0, '#0F5132');
      turfGrad.addColorStop(1, '#062C1B');
      ctx.fillStyle = turfGrad;
      ctx.beginPath();
      ctx.ellipse(CANVAS_W / 2, 280, 230, 210, 0, 0, Math.PI * 2);
      ctx.fill();

      // Stadium Floodlights
      ctx.fillStyle = 'rgba(248, 250, 252, 0.9)';
      ctx.fillRect(36, 22, 42, 14);
      ctx.fillRect(CANVAS_W - 78, 22, 42, 14);
      const glowL = ctx.createRadialGradient(57, 30, 5, 57, 30, 95);
      glowL.addColorStop(0, 'rgba(56,189,248,0.28)');
      glowL.addColorStop(1, 'rgba(56,189,248,0)');
      ctx.fillStyle = glowL;
      ctx.fillRect(0, 0, 160, 140);

      const glowR = ctx.createRadialGradient(CANVAS_W - 57, 30, 5, CANVAS_W - 57, 30, 95);
      glowR.addColorStop(0, 'rgba(251,191,36,0.28)');
      glowR.addColorStop(1, 'rgba(251,191,36,0)');
      ctx.fillStyle = glowR;
      ctx.fillRect(CANVAS_W - 160, 0, 160, 140);

      // Center Pitch Strip (Perspective Trapezoid)
      ctx.fillStyle = '#C2A375';
      ctx.beginPath();
      ctx.moveTo(CANVAS_W / 2 - 28, 120);
      ctx.lineTo(CANVAS_W / 2 + 28, 120);
      ctx.lineTo(CANVAS_W / 2 + 78, CANVAS_H - 35);
      ctx.lineTo(CANVAS_W / 2 - 78, CANVAS_H - 35);
      ctx.closePath();
      ctx.fill();

      // Crease lines
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(CANVAS_W / 2 - 58, CANVAS_H - 102);
      ctx.lineTo(CANVAS_W / 2 + 58, CANVAS_H - 102);
      ctx.stroke();

      // Sweet-Spot Timing Ring at Crease
      const sweetY = 120 + (CANVAS_H - 120 - 65) * 0.87;
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.ellipse(CANVAS_W / 2, sweetY, 34, 14, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Wickets (Far & Near)
      ctx.fillStyle = '#FBBF24';
      for (let i = -1; i <= 1; i++) {
        ctx.fillRect(CANVAS_W / 2 + i * 7 - 1.5, 96, 3, 24);
        ctx.fillRect(CANVAS_W / 2 + i * 14 - 2, CANVAS_H - 64, 4, 34);
      }

      // Batsman Silver Bat
      ctx.save();
      const batPivotX = CANVAS_W / 2 + (angleRef.current === 'leg' ? -30 : angleRef.current === 'off' ? 30 : 22);
      const batPivotY = CANVAS_H - 82;
      ctx.translate(batPivotX, batPivotY);
      const swingRot = g.swingAnim > 0 ? -1.45 : 0.25;
      ctx.rotate(swingRot);
      ctx.fillStyle = '#E2E8F0';
      ctx.beginPath();
      ctx.roundRect(-6, -54, 12, 48, 3);
      ctx.fill();
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(-2.5, -70, 5, 18);
      ctx.restore();

      // Ball Trajectory
      if (g.ballState === 'bowling') {
        const p = g.ballProgress;
        const bx =
          CANVAS_W / 2 +
          Math.sin(p * Math.PI) * g.ballCurve +
          (p > 0.65 ? (p - 0.65) * g.ballCurve * 0.45 : 0);
        const by = 120 + (CANVAS_H - 120 - 65) * p;
        const bounceLift = Math.abs(Math.sin(p * Math.PI * 1.4)) * 12;
        const radius = 5 + p * 6.5;

        // Ball shadow
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath();
        ctx.ellipse(bx, by + 6, radius * 0.9, radius * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();

        // Crimson leather ball with gold seam
        ctx.fillStyle = '#DC2626';
        ctx.beginPath();
        ctx.arc(bx, by - bounceLift, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FDE68A';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(bx, by - bounceLift, radius * 0.65, -0.5, 1.2);
        ctx.stroke();
      } else if (g.ballState === 'hit') {
        ctx.fillStyle = '#FBBF24';
        ctx.beginPath();
        ctx.arc(g.hitX, g.hitY, 8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Callout Banner
      if (g.calloutTimer > 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(7, 9, 15, 0.85)';
        ctx.beginPath();
        ctx.roundRect(CANVAS_W / 2 - 125, 48, 250, 36, 10);
        ctx.fill();
        ctx.strokeStyle = '#FBBF24';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#FBBF24';
        ctx.font = 'bold 15px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(g.callout, CANVAS_W / 2, 66);
        ctx.restore();
      }

      rafId = requestAnimationFrame(drawLoop);
    };

    rafId = requestAnimationFrame(drawLoop);
    return () => cancelAnimationFrame(rafId);
  }, [finishMatch, onScoreChange, scheduleNextBall]);

  const oversLabel = `${Math.floor(stats.ballsBowled / 6)}.${stats.ballsBowled % 6}`;

  return (
    <div className="flex flex-col items-center justify-center w-full gap-4">
      {/* Match HUD */}
      <div className="w-full max-w-[460px] grid grid-cols-4 gap-2 text-center">
        <div className="rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 px-2 py-2">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Runs / Wkt</div>
          <div className="font-mono-num text-sm font-bold text-amber-500">
            {stats.runs}/{stats.wickets}
          </div>
        </div>
        <div className="rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 px-2 py-2">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Overs</div>
          <div className="font-mono-num text-sm font-bold text-sky-500">
            {oversLabel}
            {matchMode === 'blitz' ? '/3.0' : ''}
          </div>
        </div>
        <div className="rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 px-2 py-2">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">4s / 6s</div>
          <div className="font-mono-num text-sm font-bold text-purple-400">
            {stats.fours} / {stats.sixes}
          </div>
        </div>
        <div className="rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 px-2 py-2">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Delivery</div>
          <div className="text-xs font-semibold text-slate-900 dark:text-slate-200 truncate">
            {stats.deliveryLabel}
          </div>
        </div>
      </div>

      {/* Stadium Canvas */}
      <div className="relative w-full max-w-[460px] rounded-2xl overflow-hidden border border-slate-300 dark:border-slate-700 shadow-xl bg-[#070B14]">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onClick={swingBat}
          className="w-full h-auto max-h-[55vh] object-contain block cursor-pointer"
        />

        {phase === 'ready' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/75 p-6 text-center">
            <h3 className="font-display text-2xl font-bold text-white">
              Floodlight Cricket Striker
            </h3>
            <p className="mt-2 text-sm text-slate-300 max-w-xs">
              Strike the ball right inside the golden crease ring to launch towering sixes.
            </p>

            <div className="mt-4 flex items-center gap-2 p-1 rounded-xl bg-slate-900 border border-slate-700">
              <button
                type="button"
                onClick={() => setMatchMode('blitz')}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  matchMode === 'blitz'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                3-Over Blitz
              </button>
              <button
                type="button"
                onClick={() => setMatchMode('survival')}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  matchMode === 'survival'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                3-Wicket Survival
              </button>
            </div>

            <button
              type="button"
              onClick={startInnings}
              className="mt-5 min-h-[46px] inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm cursor-pointer transition-colors"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Take the Crease</span>
            </button>
          </div>
        )}
      </div>

      {/* Shot Angle & Swing Controls */}
      <div className="w-full max-w-[460px] space-y-2.5">
        <div className="grid grid-cols-3 gap-2">
          {(['leg', 'straight', 'off'] as ShotAngle[]).map((dir) => (
            <button
              key={dir}
              type="button"
              onClick={() => setShotAngle(dir)}
              className={`min-h-[40px] rounded-xl text-xs font-semibold border transition-colors cursor-pointer capitalize ${
                shotAngle === dir
                  ? 'bg-sky-500/20 border-sky-400 text-sky-400'
                  : 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              {dir} Side
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={swingBat}
          disabled={phase !== 'playing'}
          className="w-full min-h-[54px] flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:opacity-95 disabled:opacity-40 text-slate-950 font-display font-bold text-base shadow-lg active:scale-[0.98] transition-transform cursor-pointer"
        >
          <Zap className="w-5 h-5 fill-current" />
          <span>SWING BAT (Space)</span>
        </button>
      </div>
    </div>
  );
};

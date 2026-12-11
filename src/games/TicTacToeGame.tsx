import React, { useCallback, useEffect, useState } from 'react';
import { Users, Cpu } from 'lucide-react';
import { soundEngine } from '../services/audio';
import { GameCompletionPayload } from '../types/gaming';

interface TicTacToeGameProps {
  resetSignal: number;
  onScoreChange: (score: number, statusText?: string) => void;
  onComplete: (payload: GameCompletionPayload) => void;
}

type Cell = 'X' | 'O' | null;
type GameMode = 'ai-easy' | 'ai-medium' | 'ai-hard' | 'pvp';

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function checkWinner(board: Cell[]): { winner: 'X' | 'O' | 'draw' | null; line: number[] | null } {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  if (board.every((c) => c !== null)) {
    return { winner: 'draw', line: null };
  }
  return { winner: null, line: null };
}

function minimax(board: Cell[], depth: number, isMax: boolean): number {
  const res = checkWinner(board);
  if (res.winner === 'O') return 10 - depth;
  if (res.winner === 'X') return depth - 10;
  if (res.winner === 'draw') return 0;

  if (isMax) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (!board[i]) {
        board[i] = 'O';
        best = Math.max(best, minimax(board, depth + 1, false));
        board[i] = null;
      }
    }
    return best;
  } else {
    let best = Infinity;
    for (let i = 0; i < 9; i++) {
      if (!board[i]) {
        board[i] = 'X';
        best = Math.min(best, minimax(board, depth + 1, true));
        board[i] = null;
      }
    }
    return best;
  }
}

function chooseAiMove(board: Cell[], mode: GameMode): number {
  const empty = board.map((v, i) => (v === null ? i : -1)).filter((i) => i !== -1);
  if (empty.length === 0) return -1;

  if (mode === 'ai-easy') {
    return empty[Math.floor(Math.random() * empty.length)];
  }
  if (mode === 'ai-medium' && Math.random() < 0.45) {
    return empty[Math.floor(Math.random() * empty.length)];
  }

  let bestScore = -Infinity;
  let bestMove = empty[0];
  for (const idx of empty) {
    board[idx] = 'O';
    const score = minimax(board, 0, false);
    board[idx] = null;
    if (score > bestScore) {
      bestScore = score;
      bestMove = idx;
    }
  }
  return bestMove;
}

export const TicTacToeGame: React.FC<TicTacToeGameProps> = ({
  resetSignal,
  onScoreChange,
  onComplete,
}) => {
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<'X' | 'O'>('X');
  const [mode, setMode] = useState<GameMode>('ai-medium');
  const [winLine, setWinLine] = useState<number[] | null>(null);
  const [aiThinking, setAiThinking] = useState(false);
  const [sessionScore, setSessionScore] = useState(0);
  const [tally, setTally] = useState({ x: 0, o: 0, draws: 0 });
  const [startedAt, setStartedAt] = useState(Date.now());

  const resetBoard = useCallback(() => {
    setBoard(Array(9).fill(null));
    setTurn('X');
    setWinLine(null);
    setAiThinking(false);
    setStartedAt(Date.now());
  }, []);

  useEffect(() => {
    resetBoard();
    setSessionScore(0);
    setTally({ x: 0, o: 0, draws: 0 });
    onScoreChange(0, 'X to move');
  }, [resetSignal, resetBoard, onScoreChange]);

  const finishRound = useCallback(
    (winner: 'X' | 'O' | 'draw', nextBoard: Cell[], line: number[] | null) => {
      setWinLine(line);

      const pointsAward =
        winner === 'X'
          ? mode === 'ai-hard'
            ? 200
            : mode === 'ai-medium'
              ? 120
              : 80
          : winner === 'draw'
            ? 40
            : 15;

      const updatedScore = sessionScore + pointsAward;
      setSessionScore(updatedScore);
      setTally((prev) => ({
        x: prev.x + (winner === 'X' ? 1 : 0),
        o: prev.o + (winner === 'O' ? 1 : 0),
        draws: prev.draws + (winner === 'draw' ? 1 : 0),
      }));

      soundEngine.play(winner === 'X' || (mode === 'pvp' && winner !== 'draw') ? 'win' : winner === 'draw' ? 'score' : 'gameover');

      onScoreChange(
        updatedScore,
        winner === 'draw' ? 'Round Draw' : `${winner} Wins Round`
      );

      const durationSec = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
      const aiDifficulty =
        mode === 'ai-hard' ? 'hard' : mode === 'ai-medium' ? 'medium' : 'easy';

      // Report round completion to hub
      onComplete({
        gameId: 'tic-tac-toe',
        score: updatedScore,
        outcome:
          mode === 'pvp'
            ? winner === 'draw'
              ? 'draw'
              : 'win'
            : winner === 'X'
              ? 'win'
              : winner === 'draw'
                ? 'draw'
                : 'loss',
        mode:
          mode === 'pvp'
            ? '2-Player Pass & Play'
            : `VS AI (${aiDifficulty.toUpperCase()})`,
        durationSec,
        meta: { aiDifficulty },
      });

      setBoard(nextBoard);
    },
    [mode, onComplete, onScoreChange, sessionScore, startedAt]
  );

  const handleCellClick = useCallback(
    (index: number) => {
      if (board[index] || winLine || aiThinking) return;
      const existing = checkWinner(board);
      if (existing.winner) return;

      const nextBoard = [...board];
      nextBoard[index] = turn;
      soundEngine.play('move');

      const result = checkWinner(nextBoard);
      if (result.winner) {
        finishRound(result.winner, nextBoard, result.line);
        return;
      }

      setBoard(nextBoard);

      if (mode === 'pvp') {
        const nextTurn = turn === 'X' ? 'O' : 'X';
        setTurn(nextTurn);
        onScoreChange(sessionScore, `Player ${nextTurn}'s Turn`);
      } else {
        setTurn('O');
        setAiThinking(true);
        onScoreChange(sessionScore, 'AI Calculating...');
        window.setTimeout(() => {
          const aiIdx = chooseAiMove([...nextBoard], mode);
          if (aiIdx !== -1) {
            nextBoard[aiIdx] = 'O';
            soundEngine.play('flip');
          }
          const aiResult = checkWinner(nextBoard);
          setAiThinking(false);
          if (aiResult.winner) {
            finishRound(aiResult.winner, nextBoard, aiResult.line);
          } else {
            setBoard(nextBoard);
            setTurn('X');
            onScoreChange(sessionScore, 'Your Turn (X)');
          }
        }, 420);
      }
    },
    [aiThinking, board, finishRound, mode, onScoreChange, sessionScore, turn, winLine]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= 9) {
        handleCellClick(n - 1);
      } else if (e.key === 'r' || e.key === 'R') {
        resetBoard();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleCellClick, resetBoard]);

  const currentResult = checkWinner(board);

  return (
    <div className="flex flex-col items-center justify-center w-full gap-5 max-w-md mx-auto">
      {/* Mode Switcher */}
      <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        {(
          [
            { id: 'ai-easy', label: 'AI Rookie', icon: Cpu },
            { id: 'ai-medium', label: 'AI Tactical', icon: Cpu },
            { id: 'ai-hard', label: 'AI Master', icon: Cpu },
            { id: 'pvp', label: '2P Local', icon: Users },
          ] as Array<{ id: GameMode; label: string; icon: typeof Cpu }>
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setMode(item.id);
              resetBoard();
            }}
            className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 px-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              mode === item.id
                ? 'bg-sky-500 text-slate-950'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            <item.icon className="w-3.5 h-3.5 shrink-0" />
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* Session Tally */}
      <div className="w-full grid grid-cols-3 gap-2.5 text-center">
        <div className="rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 py-2.5">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {mode === 'pvp' ? 'Player X' : 'You (X)'}
          </div>
          <div className="font-mono-num text-lg font-bold text-sky-500">{tally.x}</div>
        </div>
        <div className="rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 py-2.5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Draws</div>
          <div className="font-mono-num text-lg font-bold text-slate-400">{tally.draws}</div>
        </div>
        <div className="rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 py-2.5">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {mode === 'pvp' ? 'Player O' : 'AI (O)'}
          </div>
          <div className="font-mono-num text-lg font-bold text-amber-500">{tally.o}</div>
        </div>
      </div>

      {/* Turn Indicator */}
      <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">
        {currentResult.winner === 'draw'
          ? 'Stalemate — Tactical Draw'
          : currentResult.winner
            ? `${currentResult.winner} Claims Victory!`
            : aiThinking
              ? 'AI Engine Thinking...'
              : `${mode === 'pvp' ? `Player ${turn}` : turn === 'X' ? 'Your Turn (X)' : 'AI Turn (O)'}`}
      </div>

      {/* 3x3 Board */}
      <div className="grid grid-cols-3 gap-3 w-full max-w-[330px] aspect-square">
        {board.map((cell, idx) => {
          const isWinningCell = winLine?.includes(idx) ?? false;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleCellClick(idx)}
              disabled={Boolean(cell) || Boolean(currentResult.winner) || aiThinking}
              aria-label={`Grid cell ${idx + 1}${cell ? `, ${cell}` : ''}`}
              className={`rounded-2xl border-2 flex items-center justify-center transition-all duration-150 cursor-pointer active:scale-95 ${
                isWinningCell
                  ? 'bg-amber-500/20 border-amber-400 shadow-lg shadow-amber-500/20'
                  : 'bg-slate-100 dark:bg-[#0E131F] border-slate-200 dark:border-slate-800 hover:border-sky-400/50'
              }`}
            >
              {cell === 'X' && (
                <svg viewBox="0 0 64 64" className="w-12 h-12" fill="none">
                  <path
                    d="M16 16L48 48M48 16L16 48"
                    stroke="#38BDF8"
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                </svg>
              )}
              {cell === 'O' && (
                <svg viewBox="0 0 64 64" className="w-12 h-12" fill="none">
                  <circle cx="32" cy="32" r="17" stroke="#FBBF24" strokeWidth="7" />
                </svg>
              )}
              {!cell && (
                <span className="text-[11px] font-mono-num text-slate-400/40 select-none">
                  {idx + 1}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={resetBoard}
        className="min-h-[44px] px-5 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-900 dark:text-white text-sm font-semibold transition-colors cursor-pointer"
      >
        New Round (R)
      </button>
    </div>
  );
};

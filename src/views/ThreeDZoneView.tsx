import React from 'react';
import { Box, Cpu, Layers, Play } from 'lucide-react';
import { getGameById } from '../data/gamesCatalog';
import { THREE_D_GAME_REGISTRY } from '../games/three/registry';
import { GameCard } from '../components/GameCard';
import { GameDefinition, PlayerProfile } from '../types/gaming';

interface ThreeDZoneViewProps {
  profile: PlayerProfile;
  onPlayGame: (game: GameDefinition) => void;
  onInspectGame: (game: GameDefinition) => void;
}

export const ThreeDZoneView: React.FC<ThreeDZoneViewProps> = ({
  profile,
  onPlayGame,
  onInspectGame,
}) => {
  return (
    <div className="space-y-8">
      {/* 3D Zone Header */}
      <section className="rounded-2xl bg-gradient-to-br from-[#0B1120] via-[#11182D] to-[#1A1030] border border-slate-800 p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold tracking-wider text-sky-400">
              MODULAR THREE.JS WEBGL ENGINE
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              BG 3D Gaming Arena
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Powered by a modular Three.js WebGL PBR architecture featuring studio environment reflections, procedural multi-part 3D models, exponential motion damping, and software-WebGL protection for universal compatibility across desktops, tablets, and phones.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onPlayGame(getGameById('cyber-tunnel-3d'))}
                className="min-h-[46px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Launch HyperTunnel 3D</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3 lg:w-72 shrink-0">
            <div className="rounded-xl bg-slate-900/80 border border-slate-700/70 p-3.5 flex items-center gap-3">
              <Box className="w-5 h-5 text-sky-400 shrink-0" />
              <div>
                <div className="text-xs font-semibold text-white">Procedural 3D Models</div>
                <div className="text-[11px] text-slate-400">Multi-part PBR meshes</div>
              </div>
            </div>
            <div className="rounded-xl bg-slate-900/80 border border-slate-700/70 p-3.5 flex items-center gap-3">
              <Layers className="w-5 h-5 text-purple-400 shrink-0" />
              <div>
                <div className="text-xs font-semibold text-white">Plugin Registry</div>
                <div className="text-[11px] text-slate-400">Modular 3D expansion ready</div>
              </div>
            </div>
            <div className="rounded-xl bg-slate-900/80 border border-slate-700/70 p-3.5 flex items-center gap-3">
              <Cpu className="w-5 h-5 text-amber-400 shrink-0" />
              <div>
                <div className="text-xs font-semibold text-white">Adaptive GPU / CPU</div>
                <div className="text-[11px] text-slate-400">Auto-tuned frame pacing</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Registered 3D Modules */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          Playable 3D Titles
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {THREE_D_GAME_REGISTRY.map((entry) => {
            const game = getGameById(entry.gameId);
            return (
              <GameCard
                key={entry.gameId}
                game={game}
                highScore={profile.highScores[game.id] ?? 0}
                onPlay={onPlayGame}
                onInspect={onInspectGame}
              />
            );
          })}
        </div>
      </section>
    </div>
  );
};

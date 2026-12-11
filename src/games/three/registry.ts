import React from 'react';
import { GameCompletionPayload, GameId } from '../../types/gaming';
import { CyberTunnel3DGame } from './CyberTunnel3DGame';

export interface ThreeDGameComponentProps {
  isPaused: boolean;
  resetSignal: number;
  showTouchControls: boolean;
  onScoreChange: (score: number, statusText?: string) => void;
  onComplete: (payload: GameCompletionPayload) => void;
}

export interface ThreeDModuleEntry {
  gameId: GameId;
  engineLabel: string;
  renderStatus: 'playable';
  component: React.FC<ThreeDGameComponentProps>;
}

/**
 * Modular 3D Games Registry:
 * Add new Three.js game modules here to automatically surface them
 * in the BG – BALA GAMING 3D section and arena launcher.
 */
export const THREE_D_GAME_REGISTRY: ThreeDModuleEntry[] = [
  {
    gameId: 'cyber-tunnel-3d',
    engineLabel: 'Three.js WebGL PBR',
    renderStatus: 'playable',
    component: CyberTunnel3DGame,
  },
];

export function getThreeDModule(gameId: GameId): ThreeDModuleEntry | undefined {
  return THREE_D_GAME_REGISTRY.find((entry) => entry.gameId === gameId);
}

import type { Card, CardColor } from './Card';
import type { PlayerState } from './Player';

export type GamePhase =
  | 'idle'
  | 'animating'
  | 'waiting-for-player'
  | 'waiting-for-ai'
  | 'paused'
  | 'round-over';

export interface GameLogEntry {
  id: string;
  playerId: string;
  message: string;
  createdAt: number;
}

export interface GameState {
  gameId: string;
  phase: GamePhase;
  players: PlayerState[];
  currentPlayerIndex: number;
  direction: 1 | -1;
  drawPile: Card[];
  discardPile: Card[];
  currentColor: CardColor;
  selectedCardId?: string;
  turnNumber: number;
  roundNumber: number;
  totalRounds: number;
  logs: GameLogEntry[];
}

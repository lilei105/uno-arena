import type { Card } from './Card';

export type PlayerType = 'human' | 'ai';
export type PlayerStatus = 'waiting' | 'thinking' | 'active' | 'finished';
export type AILevel = 'easy' | 'normal' | 'hard';

export interface PlayerState {
  id: string;
  type: PlayerType;
  name: string;
  avatarId: string;
  seatIndex: number;
  hand: Card[];
  status: PlayerStatus;
  aiLevel?: AILevel;
  hasCalledLastCard: boolean;
  finishRank?: number;
}

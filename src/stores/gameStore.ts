import { create } from 'zustand';
import { demoGameState } from '../game/core/fixtures/demoGameState';
import type { GameState } from '../game/core/model/GameState';

interface GameStore {
  game: GameState;
  selectCard: (cardId?: string) => void;
}

export const useGameStore = create<GameStore>((set) => ({
  game: demoGameState,
  selectCard: (cardId) =>
    set((state) => ({
      game: {
        ...state.game,
        selectedCardId: state.game.selectedCardId === cardId ? undefined : cardId,
      },
    })),
}));

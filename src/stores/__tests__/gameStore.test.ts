import { describe, it, expect } from 'vitest';
import { useGameStore } from '../gameStore';
import { stopRunner } from '../../game/core/runner/gameRunner';
import { playableCards } from '../../game/core/engine/rules';
import { chooseAiCard, chooseAiColor } from '../../game/core/engine/ai';
import type { GameState } from '../../game/core/model/GameState';

const { newGame, playCard, drawCard, passTurn, chooseColor, applyAiMove, resolvePendingUno } = useGameStore.getState();

/** 手动驱动一拍（绕过 runner 的 setTimeout），覆盖所有 phase。返回是否结束。 */
function step(): boolean {
  const game = useGameStore.getState().game;
  switch (game.phase) {
    case 'awaiting-input': {
      const playable = playableCards(game, 0);
      if (playable.length === 0) drawCard();
      else playCard(chooseAiCard(game, 0, playable).id);
      return false;
    }
    case 'awaiting-pass':
      passTurn();
      return false;
    case 'awaiting-color':
      chooseColor(chooseAiColor(game, 0));
      return false;
    case 'ai-thinking':
      applyAiMove();
      return false;
    case 'uno-resolving':
      resolvePendingUno('auto');
      return false;
    case 'pending-uno-challenge':
      // 模拟人类不挑战（超时）
      resolvePendingUno('timeout');
      return false;
    case 'round-over':
      return true;
    default:
      return true;
  }
}

function playFullGame(config: Parameters<typeof newGame>[0]): { turns: number; winner: boolean; hitUno: boolean } {
  newGame(config);
  stopRunner(); // 手动驱动，不让真实 setTimeout 介入
  let turns = 0;
  let hitUno = false;
  while (turns < 5000) {
    const phase = useGameStore.getState().game.phase;
    if (phase === 'uno-resolving' || phase === 'pending-uno-challenge') hitUno = true;
    if (step()) break;
    turns += 1;
  }
  const game = useGameStore.getState().game;
  return { turns, winner: game.players.some((p) => p.hand.length === 0), hitUno };
}

describe('game store integration', () => {
  it('drives full games to completion through every phase (incl. UNO)', () => {
    const counts = [1, 2, 3, 4, 5];
    const levels = ['easy', 'normal', 'hard'] as const;
    let anyUno = false;
    for (let g = 0; g < 15; g += 1) {
      const result = playFullGame({
        aiCount: counts[g % counts.length],
        aiLevel: levels[g % levels.length],
        unoPenalty: true,
        soundEnabled: false,
        spectatorMode: false,
      });
      expect(result.winner).toBe(true);
      anyUno = anyUno || result.hitUno;
    }
    // 15 局里至少应该有局触发过 UNO 时刻（有人剩 1 张）
    expect(anyUno).toBe(true);
  });

  it('UNO penalty is skipped when disabled', () => {
    const result = playFullGame({
      aiCount: 3,
      aiLevel: 'normal',
      unoPenalty: false,
      soundEnabled: false,
      spectatorMode: false,
    });
    expect(result.winner).toBe(true);
    expect(result.hitUno).toBe(false);
  });

  it('spectator mode auto-plays every seat (incl. human seat) to a winner', () => {
    const result = playFullGame({
      aiCount: 3,
      aiLevel: 'normal',
      unoPenalty: true,
      soundEnabled: false,
      spectatorMode: true,
    });
    expect(result.winner).toBe(true);
  });

  it('finishing a round clears pending UNO and sets a winner', () => {
    newGame({ aiCount: 2, aiLevel: 'easy', unoPenalty: false, soundEnabled: false, spectatorMode: false });
    stopRunner();
    let turns = 0;
    while (turns < 5000) {
      if (step()) break;
      turns += 1;
    }
    const game: GameState = useGameStore.getState().game;
    expect(game.phase).toBe('round-over');
    expect(game.pendingUno).toBeNull();
    expect(game.lastWinnerId).toBeTruthy();
  });
});

import { describe, it, expect } from 'vitest';
import { createInitialGameState } from '../gameFactory';
import { createDeck, createCard } from '../deck';
import { playableCards, canPlay } from '../rules';
import { drawCards } from '../draw';
import { applyCardEffect } from '../effects';
import { advanceTurn } from '../turn';
import { checkWin } from '../win';
import { chooseAiCard, chooseAiColor, bestColorForCards } from '../ai';
import type { Card, CardColor } from '../../model/Card';
import type { GameState } from '../../model/GameState';

const WILD = (kind: 'wild' | 'wild-draw-four'): Card => createCard('wild', kind);

/** 复刻 store 的单步出牌流水线（纯引擎），用来验证规则闭环。 */
function step(state: GameState): GameState {
  const idx = state.currentPlayerIndex;
  let s = state;
  let playable = playableCards(s, idx);

  if (playable.length === 0) {
    const { state: drawn, drawn: cards } = drawCards(s, idx, 1);
    s = drawn;
    if (!canPlay(s, cards[0])) return advanceTurn(s, 1);
    playable = [cards[0]];
  }

  const card = chooseAiCard(s, idx, playable);
  const players = s.players.map((p, i) =>
    i === idx ? { ...p, hand: p.hand.filter((c) => c.id !== card.id) } : p,
  );
  let committed: GameState = {
    ...s,
    players,
    discardPile: [...s.discardPile, card],
    currentColor: card.kind === 'wild' || card.kind === 'wild-draw-four' ? s.currentColor : card.color,
  };
  if (checkWin(committed.players[idx])) return committed;

  if (card.kind === 'wild' || card.kind === 'wild-draw-four') {
    committed = { ...committed, currentColor: chooseAiColor(committed, idx) };
  }
  const effect = applyCardEffect(committed, card);
  return advanceTurn(effect.state, effect.skipNext ? 2 : 1);
}

describe('deck', () => {
  it('builds the standard 108-card deck with correct composition', () => {
    const deck = createDeck();
    expect(deck.length).toBe(108);
    // 每色一张 0
    for (const color of ['red', 'yellow', 'green', 'blue'] as CardColor[]) {
      expect(deck.filter((c) => c.color === color && c.kind === 'number' && c.value === 0).length).toBe(1);
      // 1-9 各两张
      for (let v = 1; v <= 9; v++) {
        expect(deck.filter((c) => c.color === color && c.kind === 'number' && c.value === v).length).toBe(2);
      }
      // skip/reverse/draw-two 各两张
      for (const kind of ['skip', 'reverse', 'draw-two'] as const) {
        expect(deck.filter((c) => c.color === color && c.kind === kind).length).toBe(2);
      }
    }
    expect(deck.filter((c) => c.kind === 'wild').length).toBe(4);
    expect(deck.filter((c) => c.kind === 'wild-draw-four').length).toBe(4);
    // id 唯一
    expect(new Set(deck.map((c) => c.id)).size).toBe(108);
  });
});

describe('canPlay', () => {
  const base = (top: Card, currentColor: CardColor): GameState =>
    createInitialGameState({ aiCount: 2, aiLevel: 'easy', unoPenalty: false, soundEnabled: false, spectatorMode: false });

  it('wild always playable; color/value/kind match otherwise', () => {
    const state = createInitialGameState({ aiCount: 2, aiLevel: 'easy', unoPenalty: false, soundEnabled: false, spectatorMode: false });
    const color = state.currentColor;
    // wild 永远可出
    expect(canPlay(state, WILD('wild'))).toBe(true);
    expect(canPlay(state, WILD('wild-draw-four'))).toBe(true);
    // 同色数字牌可出
    expect(canPlay(state, createCard(color, 'number', 3))).toBe(true);
    // 同值不同色可出
    const top = state.discardPile[state.discardPile.length - 1];
    if (top.kind === 'number') {
      expect(canPlay(state, createCard('blue' === color ? 'red' : 'blue', 'number', top.value ?? 0))).toBe(true);
    }
  });
  void base; // 占位避免未使用
});

describe('effects', () => {
  it('reverse in a 2-player game acts as skip', () => {
    let s = createInitialGameState({ aiCount: 1, aiLevel: 'easy', unoPenalty: false, soundEnabled: false, spectatorMode: false });
    s = { ...s, currentColor: 'red' };
    const before = s.currentPlayerIndex;
    const effect = applyCardEffect(s, createCard('red', 'reverse'));
    const after = advanceTurn(effect.state, effect.skipNext ? 2 : 1);
    expect(effect.skipNext).toBe(true); // 2 人 reverse 也跳
    expect(after.currentPlayerIndex).toBe(before); // 回到自己
  });

  it('draw-two forces next player to draw 2 and skips them', () => {
    let s = createInitialGameState({ aiCount: 3, aiLevel: 'easy', unoPenalty: false, soundEnabled: false, spectatorMode: false });
    const nextIdx = (s.currentPlayerIndex + s.direction + s.players.length) % s.players.length;
    const nextHandBefore = s.players[nextIdx].hand.length;
    s = { ...s, currentColor: 'red' };
    const effect = applyCardEffect(s, createCard('red', 'draw-two'));
    expect(effect.skipNext).toBe(true);
    expect(effect.state.players[nextIdx].hand.length).toBe(nextHandBefore + 2);
  });
});

describe('game simulation', () => {
  it('a full AI-vs-AI game reaches a winner (rules loop closes)', () => {
    let state = createInitialGameState({ aiCount: 4, aiLevel: 'hard', unoPenalty: true, soundEnabled: false, spectatorMode: false });
    let turns = 0;
    while (turns < 5000) {
      state = step(state);
      turns += 1;
      const winner = state.players.find((p) => p.hand.length === 0);
      if (winner) {
        expect(winner.hand.length).toBe(0);
        return;
      }
    }
    throw new Error('game did not terminate within 5000 turns');
  });

  it('30 randomized games (varied player count & difficulty) all terminate', () => {
    const counts = [1, 2, 3, 4, 5, 6, 7];
    const levels = ['easy', 'normal', 'hard'] as const;
    for (let g = 0; g < 30; g += 1) {
      let state = createInitialGameState({
        aiCount: counts[g % counts.length],
        aiLevel: levels[g % levels.length],
        unoPenalty: true,
        soundEnabled: false,
        spectatorMode: false,
      });
      let turns = 0;
      while (turns < 5000) {
        state = step(state);
        turns += 1;
        if (state.players.some((p) => p.hand.length === 0)) break;
      }
      expect(state.players.some((p) => p.hand.length === 0)).toBe(true);
    }
  });

  it('draw pile recycles from discard when exhausted', () => {
    let s = createInitialGameState({ aiCount: 2, aiLevel: 'easy', unoPenalty: false, soundEnabled: false, spectatorMode: false });
    // 模拟实战：把抽牌堆一部分挪到弃牌堆（打过的牌）
    const played = s.drawPile.slice(0, 20);
    s = { ...s, drawPile: s.drawPile.slice(20), discardPile: [...s.discardPile, ...played] };
    // 抽干抽牌堆
    while (s.drawPile.length > 0) s = drawCards(s, 0, 1).state;
    expect(s.drawPile.length).toBe(0);
    expect(s.discardPile.length).toBeGreaterThan(1);
    // 再抽 → 触发回收（弃牌留顶牌，其余洗回抽牌堆）
    s = drawCards(s, 0, 1).state;
    expect(s.drawPile.length).toBeGreaterThan(0);
    expect(s.discardPile.length).toBe(1);
  });

  it('bestColorForCards picks the dominant color with red tiebreak', () => {
    expect(bestColorForCards([createCard('blue', 'number', 1), createCard('blue', 'number', 2)])).toBe('blue');
    expect(bestColorForCards([])).toBe('red'); // 空手 → red
    expect(bestColorForCards([WILD('wild'), WILD('wild-draw-four')])).toBe('red'); // 只有 wild → red
  });
});

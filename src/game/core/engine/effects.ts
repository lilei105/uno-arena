import type { Card } from '../model/Card';
import type { GameState } from '../model/GameState';
import { drawCards } from './draw';
import { nextPlayerIndex } from './turn';

export interface CardEffectResult {
  state: GameState;
  skipNext: boolean;
  /** 语音/音效事件标签（如 'reverse'）；由 store 派发，引擎本身不发声。 */
  cue?: string;
}

/**
 * 结算一张牌的效果（不含出牌本身、不含选色）。
 * reverse：翻转方向；2 人时同时跳过下家。
 * skip：跳过下家。
 * draw-two：下家抽 2 + 跳过。
 * wild-draw-four：下家抽 4 + 跳过（颜色已在外层选定）。
 * wild / number：无效果。
 * 返回新 state 与 skipNext，由调用方据此 advanceTurn(skipNext ? 2 : 1)。
 */
export function applyCardEffect(state: GameState, card: Card): CardEffectResult {
  const playerCount = state.players.length;
  let next: GameState = state;
  let skipNext = false;
  let cue: string | undefined;

  if (card.kind === 'reverse') {
    next = { ...next, direction: (next.direction * -1) as 1 | -1 };
    if (playerCount === 2) skipNext = true;
    cue = 'reverse';
  } else if (card.kind === 'skip') {
    skipNext = true;
    cue = 'skip';
  } else if (card.kind === 'draw-two') {
    const target = nextPlayerIndex(next);
    next = drawCards(next, target, 2).state;
    skipNext = true;
    cue = 'draw_two';
  } else if (card.kind === 'wild-draw-four') {
    const target = nextPlayerIndex(next);
    next = drawCards(next, target, 4).state;
    skipNext = true;
    cue = 'draw_four';
  }

  return { state: next, skipNext, cue };
}

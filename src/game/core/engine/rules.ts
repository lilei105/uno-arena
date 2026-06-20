import type { Card, CardColor } from '../model/Card';
import type { GameState } from '../model/GameState';

export function getTopCard(state: GameState): Card {
  return state.discardPile[state.discardPile.length - 1];
}

/** 出牌合法性（对齐 master：无 wild+4 限制）。 */
export function canPlay(state: GameState, card: Card): boolean {
  const top = getTopCard(state);
  if (card.kind === 'wild' || card.kind === 'wild-draw-four') return true;
  if (card.color === state.currentColor) return true;
  if (card.kind === 'number' && top.kind === 'number' && card.value === top.value) return true;
  return card.kind !== 'number' && card.kind === top.kind;
}

export function playableCards(state: GameState, playerIndex: number): Card[] {
  return state.players[playerIndex].hand.filter((card) => canPlay(state, card));
}

/** hard AI 前瞻：假设已打出 playedCard 并选定 chosenColor 后，candidate 是否可出。 */
export function wouldBePlayableAfter(candidate: Card, played: Card, chosenColor: CardColor): boolean {
  if (candidate.kind === 'wild' || candidate.kind === 'wild-draw-four') return true;
  if (candidate.color === chosenColor) return true;
  if (candidate.kind === 'number' && played.kind === 'number' && candidate.value === played.value) return true;
  return candidate.kind !== 'number' && candidate.kind === played.kind;
}

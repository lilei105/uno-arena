import type { Card, CardColor, CardKind } from '../model/Card';
import { createId } from './ids';

export const SUIT_COLORS: CardColor[] = ['red', 'yellow', 'green', 'blue'];

export function createCard(color: CardColor, kind: CardKind, value?: number): Card {
  return { id: createId(), color, kind, value };
}

/** 标准 UNO 牌堆，共 108 张：每色 0×1 + 1-9×2 + skip/reverse/draw-two×2（25×4=100）+ wild×4 + wild-draw-four×4。 */
export function createDeck(): Card[] {
  const deck: Card[] = [];
  for (const color of SUIT_COLORS) {
    deck.push(createCard(color, 'number', 0));
    for (let value = 1; value <= 9; value += 1) {
      deck.push(createCard(color, 'number', value));
      deck.push(createCard(color, 'number', value));
    }
    for (let i = 0; i < 2; i += 1) {
      deck.push(createCard(color, 'skip'));
      deck.push(createCard(color, 'reverse'));
      deck.push(createCard(color, 'draw-two'));
    }
  }
  for (let i = 0; i < 4; i += 1) {
    deck.push(createCard('wild', 'wild'));
    deck.push(createCard('wild', 'wild-draw-four'));
  }
  return deck;
}

/** Fisher-Yates 洗牌，返回新数组（不改原数组）。 */
export function shuffle<T>(items: T[]): T[] {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

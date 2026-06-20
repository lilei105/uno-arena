import type { Card, CardColor } from '../model/Card';
import type { GameState } from '../model/GameState';
import { createCard, shuffle } from './deck';

/** 抽牌堆空时，把弃牌堆（保留顶牌）洗回抽牌堆。 */
export function recycleDiscard(state: GameState): GameState {
  if (state.discardPile.length <= 1) return state;
  const top = state.discardPile[state.discardPile.length - 1];
  const rest = state.discardPile.slice(0, -1);
  return { ...state, drawPile: shuffle(rest), discardPile: [top] };
}

/**
 * 给指定玩家抽 count 张牌。自动在抽牌堆空时回收弃牌堆；
 * 极端情况（两堆都空）兜底造随机数字牌，避免返回 undefined。
 * 返回新 state 与抽到的牌（供"抽完能否出"判定）。
 */
export function drawCards(
  state: GameState,
  playerIndex: number,
  count: number,
): { state: GameState; drawn: Card[] } {
  let drawPile = state.drawPile.slice();
  let discardPile = state.discardPile;
  const players = state.players.map((player) => ({ ...player, hand: player.hand.slice() }));
  const drawn: Card[] = [];

  for (let i = 0; i < count; i += 1) {
    if (drawPile.length === 0) {
      if (discardPile.length > 1) {
        const top = discardPile[discardPile.length - 1];
        drawPile = shuffle(discardPile.slice(0, -1));
        discardPile = [top];
      } else {
        const fallbackColors: CardColor[] = ['red', 'yellow', 'green', 'blue'];
        drawn.push(
          createCard(
            fallbackColors[Math.floor(Math.random() * 4)],
            'number',
            Math.floor(Math.random() * 10),
          ),
        );
        continue;
      }
    }
    drawn.push(drawPile.pop()!);
  }

  players[playerIndex].hand.push(...drawn);
  return { state: { ...state, drawPile, discardPile, players }, drawn };
}

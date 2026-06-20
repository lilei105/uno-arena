import type { GameState } from '../model/GameState';

/** 双取模环绕，正确处理负索引。 */
export function normalizePlayerIndex(index: number, playerCount: number): number {
  return ((index % playerCount) + playerCount) % playerCount;
}

/** 从 fromIndex 起沿当前方向走一步的玩家索引。 */
export function nextPlayerIndex(state: GameState, fromIndex = state.currentPlayerIndex): number {
  return normalizePlayerIndex(fromIndex + state.direction, state.players.length);
}

/**
 * 推进回合。steps 会乘以 direction（skip=2）。
 * 重置 playerHasDrawn；回到人类（非旁观）回合时清 playerSaidUno。
 * 纯函数：只改 currentPlayerIndex 与回合标志，不碰定时器。
 */
export function advanceTurn(state: GameState, steps = 1): GameState {
  const playerCount = state.players.length;
  const newIndex = normalizePlayerIndex(state.currentPlayerIndex + state.direction * steps, playerCount);
  const isHumanTurn = newIndex === 0 && !state.spectatorMode;
  return {
    ...state,
    currentPlayerIndex: newIndex,
    playerHasDrawn: false,
    unoPrompted: false,
    playerSaidUno: isHumanTurn ? false : state.playerSaidUno,
    turnNumber: state.turnNumber + 1,
  };
}

import type { PlayerState } from '../model/Player';

/** 空手即获胜。调用方须在选色与 UNO 判定之前检查（对齐 master playCard）。 */
export function checkWin(player: PlayerState): boolean {
  return player.hand.length === 0;
}

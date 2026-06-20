export interface SeatLayout {
  id: string;
  x: number;
  y: number;
  handX: number;
  handY: number;
  align: 'left' | 'center' | 'right';
}

/**
 * AI 座位（seatIndex 1..7）按围绕牌桌的顺时针顺序排列。
 * 关键点：索引递增 = 顺时针绕桌，这样出牌顺序在视觉上沿桌面流转，
 * 也和中央箭头方向（direction=1 顺时针自旋）一致。
 * 顺序：人类(左下) → 左下 → 左 → 左上 → 上 → 上中 → 上右 → 右 → 回到人类。
 */
export const EIGHT_PLAYER_LAYOUT: SeatLayout[] = [
  { id: 'seat-1', x: 155, y: 685, handX: 100, handY: 765, align: 'left' },
  { id: 'seat-2', x: 105, y: 445, handX: 52, handY: 525, align: 'left' },
  { id: 'seat-3', x: 145, y: 210, handX: 125, handY: 282, align: 'left' },
  { id: 'seat-4', x: 455, y: 135, handX: 425, handY: 222, align: 'center' },
  { id: 'seat-5', x: 770, y: 120, handX: 710, handY: 205, align: 'center' },
  { id: 'seat-6', x: 1085, y: 140, handX: 1015, handY: 225, align: 'center' },
  { id: 'seat-7', x: 1325, y: 375, handX: 1205, handY: 465, align: 'right' },
];

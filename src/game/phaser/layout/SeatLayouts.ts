export interface SeatLayout {
  id: string;
  x: number;
  y: number;
  handX: number;
  handY: number;
  align: 'left' | 'center' | 'right';
}

/** 人类座位固定在左下角，避开底部居中的手牌区。 */
export const HUMAN_SEAT = { x: 118, y: 905 };

const TABLE_CX = 768;
const TABLE_CY = 508;
const TABLE_RX = 660;
const TABLE_RY = 360;

/**
 * 把 N 个 NPC 在桌面椭圆上均匀分布，**避开底部弧**（人类 + 手牌所在区域），
 * 所以不论数量多少都不会挤在一起，也能用上右侧空间。
 * NPC 沿 160°→380°（220° 弧：左下 → 左 → 上 → 右 → 右下）居中均匀排列。
 */
export function computeNpcLayouts(npcCount: number): SeatLayout[] {
  const startRad = (Math.PI * 160) / 180;
  const arcSpan = (Math.PI * 220) / 180;
  const layouts: SeatLayout[] = [];
  for (let j = 0; j < npcCount; j += 1) {
    const theta = startRad + ((j + 0.5) * arcSpan) / npcCount;
    const x = TABLE_CX + TABLE_RX * Math.cos(theta);
    const y = TABLE_CY + TABLE_RY * Math.sin(theta);
    const cosT = Math.cos(theta);
    const align: SeatLayout['align'] = (cosT > 0.3 ? 'right' : cosT < -0.3 ? 'left' : 'center');
    layouts.push({
      id: `npc-${j}`,
      x,
      y,
      handX: x + (TABLE_CX - x) * 0.2,
      handY: y + (TABLE_CY - y) * 0.2,
      align,
    });
  }
  return layouts;
}

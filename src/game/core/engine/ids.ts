/** 生成卡牌/玩家/对局唯一 id。带降级，兼容无 crypto.randomUUID 的环境。 */
export function createId(): string {
  const c = typeof crypto !== 'undefined' ? (crypto as { randomUUID?: () => string }) : undefined;
  if (c && typeof c.randomUUID === 'function') return c.randomUUID();
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

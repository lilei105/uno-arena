import type { Card, CardColor, CardKind } from './Card';
import type { AILevel, PlayerState } from './Player';

/**
 * 游戏阶段状态机。用 phase 标签替代 master 里穿过层层 setTimeout 的回调链——
 * runner 模块订阅 phase 变化来推进，UI 按 phase 决定交互。
 */
export type GamePhase =
  | 'idle' // 开局配置页
  | 'awaiting-input' // 轮到人类，可出牌/抽牌
  | 'awaiting-color' // 人类打了 wild，等选色
  | 'awaiting-pass' // 人类抽到可出牌，可出可过
  | 'ai-thinking' // runner 正在 setTimeout 等待 AI 行动
  | 'uno-resolving' // 人类忘喊 UNO，延迟后由 AI 掷挑战概率
  | 'pending-uno-challenge' // AI 忘喊 UNO，人类挑战窗口开启
  | 'round-over' // 有人出完手牌
  | 'paused'; // 工具栏暂停

/**
 * 一条日志的结构化事件。判别联合，i18n 层按当前语言拼本地化句子。
 */
export type GameLogEvent =
  | { kind: 'played-number'; color: CardColor; value: number }
  | { kind: 'played-action'; cardKind: Exclude<CardKind, 'number'>; chosenColor?: CardColor }
  | { kind: 'drew'; amount: number }
  | { kind: 'color-chosen'; color: CardColor }
  | { kind: 'uno-called'; offenderId: string }
  | { kind: 'uno-penalty'; offenderId: string; challengerId: string }
  | { kind: 'challenge-missed'; offenderId: string }
  | { kind: 'challenge-timeout'; offenderId: string }
  | { kind: 'round-won'; winnerId: string };

export interface GameLogEntry {
  id: string;
  playerId: string;
  event: GameLogEvent;
  createdAt: number;
}

/**
 * 待处理的 UNO 时刻——纯标记，**不存 setTimeout 句柄或回调**。
 * 窗口/延迟的 timer 由 runner 拥有，靠 phase + 这个字段来判定。
 *  kind:
 *   - 'human-forgot'  人类忘喊 → uno-resolving，延迟后掷 AI 挑战概率
 *   - 'ai-forgot'     AI 忘喊 → pending-uno-challenge，人类可挑战（3200ms 窗口）
 */
export interface PendingUno {
  offenderId: string;
  kind: 'human-forgot' | 'ai-forgot';
}

export interface GameState {
  gameId: string;
  phase: GamePhase;
  players: PlayerState[];
  currentPlayerIndex: number;
  direction: 1 | -1;
  drawPile: Card[];
  discardPile: Card[];
  currentColor: CardColor;
  selectedCardId?: string;
  turnNumber: number;
  roundNumber: number;
  totalRounds: number;
  logs: GameLogEntry[];
  // UNO 子系统
  playerSaidUno: boolean;
  playerHasDrawn: boolean;
  unoPrompted: boolean;
  pendingUno: PendingUno | null;
  // 配置 / 设置
  aiLevel: AILevel;
  unoPenalty: boolean;
  soundEnabled: boolean;
  spectatorMode: boolean;
  lastWinnerId?: string;
}

import { useGameStore } from '../../../stores/gameStore';
import { playAudio } from '../../audio/audio';

/**
 * 游戏回合驱动器。**唯一**拥有 setTimeout 的模块，替代 master 里穿过层层
 * setTimeout 的 continueGame 回调链。订阅 store 的 phase 变化来推进。
 *
 * 与 gameStore 互为循环引用：本模块只在函数内部访问 useGameStore（延迟），
 * gameStore 只在 action 内部调用 startRunner/stopRunner（延迟），故安全。
 */
const AI_TURN_DELAY = 850;
const UNO_RESOLVE_DELAY = 1100; // 人类忘喊 UNO，AI"思考"是否挑战
const HUMAN_CHALLENGE_WINDOW_MS = 3200; // AI 忘喊，人类挑战窗口

let timers: ReturnType<typeof setTimeout>[] = [];
let active = false;
let unsubscribe: (() => void) | null = null;
let lastPhase = '';

function clearAll() {
  timers.forEach((id) => clearTimeout(id));
  timers = [];
}

function schedule(fn: () => void, delay: number) {
  timers.push(setTimeout(fn, delay));
}

/** phase 变化时的调度。ai-thinking → AI 行动；UNO 阶段 → 延迟/窗口收尾；进入人类回合 → 报"轮到你了"。 */
function react(phase: string) {
  clearAll();
  if (phase === 'ai-thinking') {
    schedule(() => useGameStore.getState().applyAiMove(), AI_TURN_DELAY);
  } else if (phase === 'uno-resolving') {
    schedule(() => useGameStore.getState().resolvePendingUno('auto'), UNO_RESOLVE_DELAY);
  } else if (phase === 'pending-uno-challenge') {
    schedule(() => useGameStore.getState().resolvePendingUno('timeout'), HUMAN_CHALLENGE_WINDOW_MS);
  } else if (phase === 'awaiting-input' && lastPhase !== 'awaiting-input') {
    playAudio('turn', useGameStore.getState().game.soundEnabled);
  }
  lastPhase = phase;
}

export function startRunner() {
  // 幂等：已在跑就按当前 phase 重新调度（供 newGame / 恢复暂停复用）
  if (active) {
    react(useGameStore.getState().game.phase);
    return;
  }
  active = true;
  unsubscribe = useGameStore.subscribe((state) => react(state.game.phase));
  react(useGameStore.getState().game.phase);
}

export function stopRunner() {
  clearAll();
  if (unsubscribe) {
    unsubscribe();
    unsubscribe = null;
  }
  active = false;
  lastPhase = '';
}

export function isRunnerActive() {
  return active;
}

// 语音提示（public/voice/*.wav）。移植自 master 的 playVoice/stopVoice/pickVoiceCue。
// minGap 去重 + force 覆盖。

export type VoiceCue =
  | 'start'
  | 'spectator_start'
  | 'yourTurn'
  | 'uno'
  | 'player_uno'
  | 'ai_uno'
  | 'penalty'
  | 'draw'
  | 'win'
  | 'lose'
  | 'color_change'
  | 'color_red'
  | 'color_yellow'
  | 'color_green'
  | 'color_blue'
  | 'reverse'
  | 'skip'
  | 'draw_two'
  | 'draw_four'
  | 'challenge_success'
  | 'challenge_missed'
  | 'challenge_timeout'
  | 'challenge_prompt'
  | 'uno_reminder'
  | 'toggle_on';

// 多变体随机选一个；单文件 cue 直接用文件名。
const VOICE_CUES: Record<string, string | string[]> = {
  start: ['start_1', 'start_2'],
  yourTurn: ['your_turn_1', 'your_turn_2', 'your_turn_3'],
  uno: ['uno_1', 'uno_2'],
  penalty: ['penalty_1', 'penalty_2'],
  draw: ['draw_1', 'draw_2'],
  win: ['win_1', 'win_2'],
  lose: ['lose_1', 'lose_2'],
};

let current: HTMLAudioElement | null = null;
let lastVoiceAt = 0;

function pickFile(cue: VoiceCue): string {
  const candidates = VOICE_CUES[cue] ?? cue;
  return Array.isArray(candidates) ? candidates[Math.floor(Math.random() * candidates.length)] : candidates;
}

function stopVoice() {
  if (!current) return;
  current.pause();
  current.currentTime = 0;
  current = null;
}

export function playVoice(
  cue: VoiceCue,
  opts: { force?: boolean; minGap?: number; enabled?: boolean } = {},
): void {
  const { force = false, minGap = 520, enabled = true } = opts;
  if (!enabled) return;
  if (typeof Audio === 'undefined') return;
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (!force && now - lastVoiceAt < minGap) return;
  const file = pickFile(cue);
  stopVoice();
  const audio = new Audio(`/voice/${file}.wav`);
  audio.volume = 0.95;
  current = audio;
  lastVoiceAt = now;
  audio.play().catch(() => {
    if (current === audio) current = null;
  });
}

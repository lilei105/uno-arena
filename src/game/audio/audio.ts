import { playSfx, setupAudio, audioReady, type SfxName } from './sfx';
import { playVoice, type VoiceCue } from './voice';

/** 由用户手势调用（开局按钮 / 声音开关），解锁 AudioContext。 */
export function setupAudioGesture(): void {
  setupAudio();
}

/** 游戏事件 → 音效 + 语音。enabled=false 时整体静音。 */
export type AudioEvent =
  | 'start'
  | 'spectator-start'
  | 'play-number'
  | 'play-action'
  | 'draw'
  | 'color'
  | 'color-red'
  | 'color-yellow'
  | 'color-green'
  | 'color-blue'
  | 'reverse'
  | 'skip'
  | 'draw-two'
  | 'draw-four'
  | 'uno'
  | 'player-uno'
  | 'ai-uno'
  | 'penalty'
  | 'challenge-success'
  | 'challenge-missed'
  | 'challenge-timeout'
  | 'challenge-prompt'
  | 'turn'
  | 'win'
  | 'lose'
  | 'invalid'
  | 'toggle-on';

const MAP: Record<AudioEvent, { sfx?: SfxName; voice?: VoiceCue }> = {
  start: { sfx: 'start', voice: 'start' },
  'spectator-start': { sfx: 'start', voice: 'spectator_start' },
  'play-number': { sfx: 'play' },
  'play-action': { sfx: 'action' },
  draw: { sfx: 'draw', voice: 'draw' },
  color: { sfx: 'color', voice: 'color_change' },
  'color-red': { sfx: 'color', voice: 'color_red' },
  'color-yellow': { sfx: 'color', voice: 'color_yellow' },
  'color-green': { sfx: 'color', voice: 'color_green' },
  'color-blue': { sfx: 'color', voice: 'color_blue' },
  reverse: { voice: 'reverse' },
  skip: { voice: 'skip' },
  'draw-two': { voice: 'draw_two' },
  'draw-four': { voice: 'draw_four' },
  uno: { sfx: 'uno', voice: 'uno' },
  'player-uno': { sfx: 'uno', voice: 'player_uno' },
  'ai-uno': { voice: 'ai_uno' },
  penalty: { sfx: 'penalty', voice: 'penalty' },
  'challenge-success': { voice: 'challenge_success' },
  'challenge-missed': { voice: 'challenge_missed' },
  'challenge-timeout': { voice: 'challenge_timeout' },
  'challenge-prompt': { sfx: 'penalty', voice: 'challenge_prompt' },
  turn: { sfx: 'turn', voice: 'yourTurn' },
  win: { sfx: 'win', voice: 'win' },
  lose: { sfx: 'lose', voice: 'lose' },
  invalid: { sfx: 'invalid' },
  'toggle-on': { sfx: 'toggle', voice: 'toggle_on' },
};

export function playAudio(event: AudioEvent, enabled: boolean): void {
  if (!enabled) return;
  const recipe = MAP[event];
  if (recipe.sfx) playSfx(recipe.sfx, enabled);
  if (recipe.voice) playVoice(recipe.voice, { enabled });
}

export { audioReady };

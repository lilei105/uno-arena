// 合成音效（Web Audio）。移植自 master:app.js 的 setupAudio/playTone/playNoise/playSound。
// 必须由用户手势（开局按钮 / 声音开关）触发 setupAudio，否则浏览器自动播放策略会挂起 AudioContext。

let ctx: AudioContext | null = null;
let master: GainNode | null = null;

export function setupAudio(): void {
  if (typeof window === 'undefined') return;
  if (ctx) {
    void ctx.resume();
    return;
  }
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return;
  ctx = new Ctor();
  master = ctx.createGain();
  master.gain.value = 0.28;
  master.connect(ctx.destination);
}

export function audioReady(): boolean {
  return ctx !== null && master !== null;
}

function playTone(
  frequency: number,
  start: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.08,
) {
  if (!ctx || !master) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(master);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

function playNoise(start: number, duration: number, filterFrequency: number, volume = 0.05) {
  if (!ctx || !master) return;
  const sampleRate = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, Math.floor(sampleRate * duration), sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  filter.type = 'bandpass';
  filter.frequency.value = filterFrequency;
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.buffer = buffer;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  source.start(start);
}

export type SfxName =
  | 'start'
  | 'play'
  | 'draw'
  | 'action'
  | 'color'
  | 'uno'
  | 'penalty'
  | 'turn'
  | 'win'
  | 'lose'
  | 'toggle'
  | 'invalid';

export function playSfx(name: SfxName, enabled: boolean): void {
  if (!enabled) return;
  setupAudio();
  if (!ctx || !master) return;
  const now = ctx.currentTime;
  switch (name) {
    case 'start':
      playNoise(now, 0.2, 900, 0.05);
      playTone(392, now + 0.04, 0.08, 'triangle', 0.07);
      playTone(523.25, now + 0.13, 0.1, 'triangle', 0.08);
      playTone(783.99, now + 0.24, 0.18, 'triangle', 0.1);
      break;
    case 'play':
      playTone(420, now, 0.04, 'square', 0.045);
      playTone(810, now + 0.035, 0.08, 'triangle', 0.08);
      break;
    case 'draw':
      playNoise(now, 0.18, 520, 0.07);
      playTone(170, now + 0.03, 0.09, 'sine', 0.045);
      break;
    case 'action':
      playTone(270, now, 0.08, 'sawtooth', 0.055);
      playTone(520, now + 0.07, 0.1, 'sawtooth', 0.055);
      playTone(760, now + 0.15, 0.11, 'triangle', 0.07);
      break;
    case 'color':
      playTone(690, now, 0.06, 'triangle', 0.06);
      playTone(980, now + 0.07, 0.11, 'triangle', 0.08);
      break;
    case 'uno':
      playTone(587.33, now, 0.08, 'triangle', 0.08);
      playTone(880, now + 0.08, 0.16, 'triangle', 0.11);
      playTone(1174.66, now + 0.2, 0.18, 'triangle', 0.09);
      break;
    case 'penalty':
      playTone(150, now, 0.17, 'sawtooth', 0.09);
      playTone(95, now + 0.12, 0.22, 'sawtooth', 0.08);
      break;
    case 'turn':
      playTone(540, now, 0.09, 'sine', 0.055);
      break;
    case 'win':
      [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
        playTone(frequency, now + index * 0.1, 0.16, 'triangle', 0.09);
      });
      break;
    case 'lose':
      playTone(330, now, 0.12, 'sine', 0.07);
      playTone(220, now + 0.11, 0.18, 'sine', 0.07);
      break;
    case 'toggle':
      playTone(740, now, 0.08, 'triangle', 0.06);
      break;
    case 'invalid':
      playTone(120, now, 0.1, 'square', 0.04);
      break;
  }
}

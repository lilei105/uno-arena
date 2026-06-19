import type { AILevel } from './Player';

export interface GameSettings {
  aiCount: number;
  aiLevel: AILevel | 'mixed';
  animationSpeed: 'normal' | 'fast' | 'instant';
  soundEnabled: boolean;
}

import Phaser from 'phaser';

export interface HandCardTransform {
  x: number;
  y: number;
  rotation: number;
  scale: number;
}

export function getHumanHandLayout(count: number, index: number): HandCardTransform {
  const centerX = 790;
  const baseY = 932;
  const spacing =
    count <= 5 ? 82 : count <= 9 ? 65 : count <= 13 ? 50 : count <= 18 ? 38 : 29;
  const maxRotation = count <= 5 ? 6 : count <= 9 ? 9 : count <= 13 ? 12 : count <= 18 ? 14 : 16;
  const offset = index - (count - 1) / 2;
  const normalized = count <= 1 ? 0 : offset / ((count - 1) / 2);
  const arcY = Math.abs(normalized) * 34;

  return {
    x: centerX + offset * spacing,
    y: baseY + arcY,
    rotation: Phaser.Math.DegToRad(normalized * maxRotation),
    scale: count > 18 ? 0.9 : 1,
  };
}

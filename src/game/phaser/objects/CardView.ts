import Phaser from 'phaser';
import type { Card } from '../../core/model/Card';

const colorMap = {
  red: 0xd9362e,
  yellow: 0xe4b92e,
  green: 0x31a64a,
  blue: 0x2478d5,
  wild: 0x17191f,
};

const labelMap = {
  skip: '⊘',
  reverse: '↻',
  'draw-two': '+2',
  wild: 'W',
  'wild-draw-four': '+4',
  number: '',
};

export class CardView extends Phaser.GameObjects.Container {
  private readonly cardWidth: number;
  private readonly cardHeight: number;

  constructor(scene: Phaser.Scene, x: number, y: number, card: Card, scale = 1) {
    super(scene, x, y);
    this.cardWidth = 108 * scale;
    this.cardHeight = 157 * scale;
    this.setSize(this.cardWidth, this.cardHeight);
    this.createFace(card);
    scene.add.existing(this);
  }

  static createBack(scene: Phaser.Scene, x: number, y: number, width = 58, height = 84) {
    const container = scene.add.container(x, y);
    const shadow = scene.add.graphics();
    shadow.fillStyle(0x000000, 0.28);
    shadow.fillRoundedRect(-width / 2 + 5, -height / 2 + 7, width, height, 9);

    const body = scene.add.graphics();
    body.fillStyle(0xffffff, 1);
    body.fillRoundedRect(-width / 2, -height / 2, width, height, 9);
    body.fillStyle(0x272065, 1);
    body.fillRoundedRect(-width / 2 + 4, -height / 2 + 4, width - 8, height - 8, 7);
    body.lineStyle(2, 0x7c73dc, 0.7);
    body.strokeRoundedRect(-width / 2 + 10, -height / 2 + 10, width - 20, height - 20, 5);

    const diamond = scene.add.graphics();
    diamond.fillStyle(0x675bca, 0.9);
    diamond.beginPath();
    diamond.moveTo(0, -height * 0.23);
    diamond.lineTo(width * 0.18, 0);
    diamond.lineTo(0, height * 0.23);
    diamond.lineTo(-width * 0.18, 0);
    diamond.closePath();
    diamond.fillPath();
    diamond.lineStyle(2, 0xa9a5ff, 0.65);
    diamond.strokePath();

    container.add([shadow, body, diamond]);
    return container;
  }

  private createFace(card: Card) {
    const scene = this.scene;
    const width = this.cardWidth;
    const height = this.cardHeight;
    const color = colorMap[card.color];
    const label = card.kind === 'number' ? String(card.value ?? 0) : labelMap[card.kind];
    const fontSize = card.kind === 'number' ? Math.round(width * 0.58) : Math.round(width * 0.36);

    const shadow = scene.add.graphics();
    shadow.fillStyle(0x000000, 0.36);
    shadow.fillRoundedRect(-width / 2 + 7, -height / 2 + 11, width, height, 14);

    const frame = scene.add.graphics();
    frame.fillStyle(0xf8f7ef, 1);
    frame.fillRoundedRect(-width / 2, -height / 2, width, height, 14);
    frame.fillStyle(color, 1);
    frame.fillRoundedRect(-width / 2 + 7, -height / 2 + 7, width - 14, height - 14, 11);

    const sweep = scene.add.graphics();
    sweep.fillStyle(0xffffff, 0.18);
    sweep.fillEllipse(0, 2, width * 0.76, height * 0.72);
    sweep.lineStyle(3, 0xffffff, 0.28);
    sweep.strokeEllipse(0, 2, width * 0.76, height * 0.72);

    if (card.color === 'wild') {
      const segments = [
        [0xd9362e, -20, -18],
        [0xe4b92e, 18, -18],
        [0x31a64a, -18, 20],
        [0x2478d5, 20, 20],
      ] as const;
      segments.forEach(([segmentColor, x, y]) => {
        const piece = scene.add.rectangle(x, y, width * 0.24, height * 0.2, segmentColor);
        piece.setRotation(Phaser.Math.DegToRad(13));
        this.add(piece);
      });
    }

    const mainText = scene.add
      .text(0, 3, label, {
        fontFamily: 'Arial Black, Impact, sans-serif',
        fontSize: `${fontSize}px`,
        color: '#ffffff',
        stroke: '#1b1b1f',
        strokeThickness: Math.max(4, Math.round(width * 0.035)),
      })
      .setOrigin(0.5);

    const cornerStyle = {
      fontFamily: 'Arial Black, Impact, sans-serif',
      fontSize: `${Math.round(width * 0.2)}px`,
      color: '#ffffff',
      stroke: '#1b1b1f',
      strokeThickness: 3,
    };
    const topLeft = scene.add.text(-width * 0.36, -height * 0.42, label, cornerStyle).setOrigin(0.5);
    const bottomRight = scene.add
      .text(width * 0.36, height * 0.42, label, cornerStyle)
      .setOrigin(0.5)
      .setRotation(Math.PI);

    this.add([shadow, frame, sweep, mainText, topLeft, bottomRight]);
  }
}

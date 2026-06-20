import Phaser from 'phaser';
import type { Card } from '../../core/model/Card';

const colorMap = {
  red: 0xd9362e,
  yellow: 0xe4b92e,
  green: 0x31a64a,
  blue: 0x2478d5,
  wild: 0x2b2459,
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
    const isWild = card.color === 'wild';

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

    const children: Phaser.GameObjects.GameObject[] = [shadow, frame, sweep];

    // 万能牌：在底层之上画四色圆盘（经典 UNO 万能图案）
    if (isWild) {
      children.push(this.createWildArt(width, height));
    }

    // 中心字：数字牌→数字；wild-draw-four→+4（叠在圆盘上）；万能牌→无（圆盘即图标）
    const centerLabel =
      card.kind === 'number' ? String(card.value ?? 0) : card.kind === 'wild-draw-four' ? '+4' : '';
    if (centerLabel) {
      const fontSize = card.kind === 'number' ? Math.round(width * 0.58) : Math.round(width * 0.4);
      children.push(
        scene.add
          .text(0, 3, centerLabel, {
            fontFamily: 'Arial Black, Impact, sans-serif',
            fontSize: `${fontSize}px`,
            color: '#ffffff',
            stroke: '#1b1b1f',
            strokeThickness: Math.max(4, Math.round(width * 0.045)),
          })
          .setOrigin(0.5),
      );
    }

    // 角标：数字→数字；skip/reverse/draw-two→符号；万能→W；wild-draw-four→+4
    const cornerLabel = card.kind === 'number' ? String(card.value ?? 0) : labelMap[card.kind];
    const cornerStyle = {
      fontFamily: 'Arial Black, Impact, sans-serif',
      fontSize: `${Math.round(width * 0.2)}px`,
      color: '#ffffff',
      stroke: '#1b1b1f',
      strokeThickness: 3,
    };
    children.push(
      scene.add.text(-width * 0.36, -height * 0.42, cornerLabel, cornerStyle).setOrigin(0.5),
      scene.add
        .text(width * 0.36, height * 0.42, cornerLabel, cornerStyle)
        .setOrigin(0.5)
        .setRotation(Math.PI),
    );

    this.add(children);
  }

  /** 万能牌中央的四色圆盘（红/黄/绿/蓝 四象限 + 白色描边与十字分隔）。 */
  private createWildArt(width: number, height: number): Phaser.GameObjects.Graphics {
    const g = this.scene.add.graphics();
    const r = Math.min(width, height) * 0.34;
    // Phaser 屏幕坐标：0=右, PI/2=下, PI=左, 3PI/2=上
    const quads = [
      { color: 0xd9362e, start: Math.PI, end: Math.PI * 1.5 }, // 左上：红
      { color: 0xe4b92e, start: Math.PI * 1.5, end: Math.PI * 2 }, // 右上：黄
      { color: 0x31a64a, start: 0, end: Math.PI * 0.5 }, // 右下：绿
      { color: 0x2478d5, start: Math.PI * 0.5, end: Math.PI }, // 左下：蓝
    ];
    quads.forEach((q) => {
      g.fillStyle(q.color, 1);
      g.beginPath();
      g.moveTo(0, 0);
      g.arc(0, 0, r, q.start, q.end, false);
      g.fillPath();
    });
    g.lineStyle(Math.max(2, width * 0.02), 0xffffff, 0.95);
    g.strokeCircle(0, 0, r);
    g.lineStyle(Math.max(1.5, width * 0.014), 0xffffff, 0.7);
    g.lineBetween(-r, 0, r, 0);
    g.lineBetween(0, -r, 0, r);
    return g;
  }
}

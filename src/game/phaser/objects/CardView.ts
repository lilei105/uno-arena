import Phaser from 'phaser';
import type { Card } from '../../core/model/Card';

const colorMap = {
  red: 0xd9362e,
  yellow: 0xe4b92e,
  green: 0x31a64a,
  blue: 0x2478d5,
  wild: 0x2b2459,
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
    if (isWild) children.push(this.createWildArt(width, height));

    // 中心
    if (card.kind === 'number') {
      children.push(this.cardText(String(card.value ?? 0), Math.round(width * 0.58), width, 0, 3));
    } else if (card.kind === 'draw-two') {
      children.push(this.cardText('+2', Math.round(width * 0.5), width, 0, 3));
    } else if (card.kind === 'wild-draw-four') {
      children.push(this.cardText('+4', Math.round(width * 0.4), width, 0, 3));
    } else if (card.kind === 'skip' || card.kind === 'reverse') {
      const icon = this.createIcon(card.kind, width * 0.62);
      icon.setPosition(0, 3);
      children.push(icon);
    }

    // 角标
    const cx = width * 0.36;
    const cy = height * 0.42;
    if (card.kind === 'number') {
      children.push(this.cardText(String(card.value ?? 0), Math.round(width * 0.2), width, -cx, -cy));
      children.push(this.cardText(String(card.value ?? 0), Math.round(width * 0.2), width, cx, cy, Math.PI));
    } else if (card.kind === 'draw-two') {
      children.push(this.cardText('+2', Math.round(width * 0.2), width, -cx, -cy));
      children.push(this.cardText('+2', Math.round(width * 0.2), width, cx, cy, Math.PI));
    } else if (card.kind === 'wild-draw-four') {
      children.push(this.cardText('+4', Math.round(width * 0.2), width, -cx, -cy));
      children.push(this.cardText('+4', Math.round(width * 0.2), width, cx, cy, Math.PI));
    } else if (card.kind === 'wild') {
      children.push(this.cardText('W', Math.round(width * 0.2), width, -cx, -cy));
      children.push(this.cardText('W', Math.round(width * 0.2), width, cx, cy, Math.PI));
    } else if (card.kind === 'skip' || card.kind === 'reverse') {
      const a = this.createIcon(card.kind, width * 0.26);
      a.setPosition(-cx, -cy);
      const b = this.createIcon(card.kind, width * 0.26);
      b.setPosition(cx, cy);
      b.setRotation(Math.PI);
      children.push(a, b);
    }

    this.add(children);
  }

  private cardText(str: string, fontSize: number, width: number, x: number, y: number, rotation = 0) {
    return this.scene.add
      .text(x, y, str, {
        fontFamily: 'Arial Black, Impact, sans-serif',
        fontSize: `${fontSize}px`,
        color: '#ffffff',
        stroke: '#1b1b1f',
        strokeThickness: Math.max(3, Math.round(width * 0.04)),
      })
      .setOrigin(0.5)
      .setRotation(rotation);
  }

  /** skip / reverse 的图形图标（白填充 + 深色描边，居中绘于原点）。不依赖字体字形。 */
  private createIcon(kind: 'skip' | 'reverse', size: number): Phaser.GameObjects.Graphics {
    const g = this.scene.add.graphics();
    const dark = 0x141018;
    const light = 0xffffff;

    if (kind === 'skip') {
      const r = size * 0.42;
      const thick = Math.max(2, size * 0.15);
      g.lineStyle(thick + size * 0.06, dark, 1);
      g.strokeCircle(0, 0, r);
      g.lineBetween(-r * 0.7, -r * 0.7, r * 0.7, r * 0.7);
      g.lineStyle(thick, light, 1);
      g.strokeCircle(0, 0, r);
      g.lineBetween(-r * 0.7, -r * 0.7, r * 0.7, r * 0.7);
    } else {
      // 反转：两条对向的弯曲实心箭头（上箭头头朝右上、下箭头头朝左下）
      const r = size * 0.36;
      const t = Math.max(2, size * 0.15);
      const delta = size * 0.045;
      const top: [number, number] = [Math.PI * (215 / 180), Math.PI * (325 / 180)];
      const bottom: [number, number] = [Math.PI * (35 / 180), Math.PI * (145 / 180)];
      this.curvedArrow(g, r + delta, t + delta * 2, top[0], top[1], dark);
      this.curvedArrow(g, r, t, top[0], top[1], light);
      this.curvedArrow(g, r + delta, t + delta * 2, bottom[0], bottom[1], dark);
      this.curvedArrow(g, r, t, bottom[0], bottom[1], light);
    }
    return g;
  }

  /** 一条弯曲实心箭头：杆（环形带）+ 渐尖箭头，用单个填充多边形画成，杆与头连为一体。 */
  private curvedArrow(
    g: Phaser.GameObjects.Graphics,
    r: number,
    t: number,
    startAngle: number,
    endAngle: number,
    color: number,
  ) {
    const rOut = r + t / 2;
    const rIn = r - t / 2;
    const headStart = endAngle - 0.5;
    const steps = 12;
    const pts: Phaser.Math.Vector2[] = [];
    for (let i = 0; i <= steps; i += 1) {
      const a = startAngle + (headStart - startAngle) * (i / steps);
      pts.push(new Phaser.Math.Vector2(rOut * Math.cos(a), rOut * Math.sin(a)));
    }
    pts.push(new Phaser.Math.Vector2(r * Math.cos(endAngle), r * Math.sin(endAngle)));
    for (let i = 0; i <= steps; i += 1) {
      const a = headStart + (startAngle - headStart) * (i / steps);
      pts.push(new Phaser.Math.Vector2(rIn * Math.cos(a), rIn * Math.sin(a)));
    }
    g.fillStyle(color, 1);
    g.fillPoints(pts, true);
  }

  /** 万能牌中央的四色椭圆（铺满卡片中央的竖椭圆区域：红/黄/绿/蓝 四象限 + 白色描边与十字分隔）。 */
  private createWildArt(width: number, height: number): Phaser.GameObjects.Graphics {
    const g = this.scene.add.graphics();
    const rx = width * 0.34;
    const ry = height * 0.33;
    // Phaser 屏幕坐标：0=右, PI/2=下, PI=左, 3PI/2=上
    const quads = [
      { color: 0xd9362e, start: Math.PI, end: Math.PI * 1.5 }, // 左上：红
      { color: 0xe4b92e, start: Math.PI * 1.5, end: Math.PI * 2 }, // 右上：黄
      { color: 0x31a64a, start: 0, end: Math.PI * 0.5 }, // 右下：绿
      { color: 0x2478d5, start: Math.PI * 0.5, end: Math.PI }, // 左下：蓝
    ];
    quads.forEach((q) => {
      const pts: Phaser.Math.Vector2[] = [new Phaser.Math.Vector2(0, 0)];
      const steps = 12;
      for (let i = 0; i <= steps; i += 1) {
        const t = q.start + ((q.end - q.start) * i) / steps;
        pts.push(new Phaser.Math.Vector2(rx * Math.cos(t), ry * Math.sin(t)));
      }
      g.fillStyle(q.color, 1);
      g.fillPoints(pts, true);
    });
    g.lineStyle(Math.max(2, width * 0.02), 0xffffff, 0.95);
    g.strokeEllipse(0, 0, rx * 2, ry * 2);
    g.lineStyle(Math.max(1.5, width * 0.014), 0xffffff, 0.7);
    g.lineBetween(-rx, 0, rx, 0);
    g.lineBetween(0, -ry, 0, ry);
    return g;
  }
}

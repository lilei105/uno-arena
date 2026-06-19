import Phaser from 'phaser';
import { demoGameState } from '../../core/fixtures/demoGameState';
import type { Card, CardColor } from '../../core/model/Card';
import { AISeatView } from '../objects/AISeatView';
import { CardView } from '../objects/CardView';
import { HumanSeatView } from '../objects/HumanSeatView';
import { EIGHT_PLAYER_LAYOUT } from '../layout/SeatLayouts';
import { getHumanHandLayout } from '../layout/HandLayout';

const colorHex: Record<CardColor, number> = {
  red: 0xd9362e,
  yellow: 0xe4b92e,
  green: 0x31a64a,
  blue: 0x2478d5,
  wild: 0x17191f,
};

export class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  create() {
    this.cameras.main.setBackgroundColor('#071017');
    this.createRoom();
    this.createTable();
    this.createSeats();
    this.createCenterArea();
    this.createHumanArea();
    this.createFloatingMotion();
  }

  private createRoom() {
    const room = this.add.graphics();
    room.fillGradientStyle(0x071017, 0x071017, 0x151009, 0x05070b, 1);
    room.fillRect(0, 0, 1536, 1080);

    for (let i = 0; i < 18; i += 1) {
      room.lineStyle(1, 0x402b18, 0.22);
      room.beginPath();
      room.moveTo(-80 + i * 110, 78);
      room.lineTo(90 + i * 110, 1080);
      room.strokePath();
    }

    const vignette = this.add.graphics();
    vignette.fillStyle(0x000000, 0.34);
    vignette.fillRect(0, 0, 1536, 92);
    vignette.fillRect(0, 930, 1536, 150);
    vignette.fillRect(0, 0, 42, 1080);
    vignette.fillRect(1494, 0, 42, 1080);
  }

  private createTable() {
    const border = this.add.graphics();
    border.fillStyle(0x22150d, 1);
    border.fillEllipse(764, 510, 1495, 870);
    border.lineStyle(12, 0x513015, 0.95);
    border.strokeEllipse(764, 510, 1495, 870);

    const table = this.add.graphics();
    table.fillGradientStyle(0x0f6d4e, 0x0b4939, 0x0d503e, 0x062b25, 1);
    table.fillEllipse(764, 502, 1415, 792);
    table.lineStyle(5, 0x09251f, 0.95);
    table.strokeEllipse(764, 502, 1415, 792);

    for (let i = 0; i < 56; i += 1) {
      const x = Phaser.Math.Between(130, 1390);
      const y = Phaser.Math.Between(125, 800);
      const alpha = Phaser.Math.FloatBetween(0.025, 0.07);
      const speck = this.add.circle(x, y, Phaser.Math.FloatBetween(0.8, 2.1), 0xffffff, alpha);
      speck.setBlendMode(Phaser.BlendModes.ADD);
    }

    const topLip = this.add.graphics();
    topLip.fillStyle(0x071016, 0.74);
    topLip.fillRoundedRect(0, 0, 1536, 82, 24);
    topLip.fillStyle(0x0b1c22, 0.78);
    topLip.fillRoundedRect(220, 58, 980, 55, 28);
  }

  private createSeats() {
    const ais = demoGameState.players.filter((player) => player.type === 'ai');
    ais.forEach((player, index) => {
      const layout = EIGHT_PLAYER_LAYOUT[index];
      new AISeatView(this, player, layout, demoGameState.players[demoGameState.currentPlayerIndex]?.id === player.id)
        .setDepth(220);
    });
  }

  private createCenterArea() {
    this.createDirectionArrows();
    this.createCurrentColor();
    this.createDrawPile();
    this.createDiscardPile();
    this.createPowerLegend();
  }

  private createDirectionArrows() {
    const arrows = this.add.container(768, 508).setDepth(120);
    const ring = this.add.graphics();
    ring.lineStyle(12, 0x9bff58, 0.52);
    ring.beginPath();
    ring.arc(0, 0, 135, Phaser.Math.DegToRad(140), Phaser.Math.DegToRad(322), false);
    ring.strokePath();
    ring.beginPath();
    ring.arc(0, 0, 135, Phaser.Math.DegToRad(-38), Phaser.Math.DegToRad(130), false);
    ring.strokePath();
    arrows.add(ring);

    const makeArrow = (x: number, y: number, angle: number) => {
      const arrow = this.add.triangle(x, y, 0, -24, 44, 0, 0, 24, 0xaaff52, 0.9);
      arrow.setRotation(Phaser.Math.DegToRad(angle));
      arrows.add(arrow);
    };
    makeArrow(-115, -85, -35);
    makeArrow(118, 86, 145);

    this.tweens.add({
      targets: arrows,
      angle: 360,
      duration: 12000,
      repeat: -1,
      ease: 'Linear',
    });
  }

  private createCurrentColor() {
    const label = this.add
      .text(768, 318, 'CURRENT COLOR', {
        fontFamily: 'Arial Black, Impact, sans-serif',
        fontSize: '16px',
        color: '#f4f6f8',
        backgroundColor: '#0a1516',
        padding: { left: 18, right: 18, top: 6, bottom: 5 },
      })
      .setOrigin(0.5)
      .setDepth(320);

    const color = this.add.circle(768, 368, 27, colorHex[demoGameState.currentColor]).setDepth(320);
    color.setStrokeStyle(5, 0xffffff, 0.95);
    this.tweens.add({
      targets: color,
      scale: 1.08,
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
    label.setShadow(0, 2, '#000000', 4, true, true);
  }

  private createDrawPile() {
    for (let index = 0; index < 6; index += 1) {
      CardView.createBack(this, 522 + index * 2, 522 - index * 4, 116, 168)
        .setDepth(305 + index)
        .setRotation(Phaser.Math.DegToRad(-2 + index * 0.5));
    }
    this.createPileLabel(522, 637, 'DRAW PILE', String(demoGameState.drawPile.length));
  }

  private createDiscardPile() {
    const topCard = demoGameState.discardPile[demoGameState.discardPile.length - 1];
    new CardView(this, 768, 514, topCard, 1.08).setDepth(332);
    this.createPileLabel(768, 637, 'DISCARD PILE', '');
  }

  private createPileLabel(x: number, y: number, title: string, count: string) {
    const label = this.add.graphics().setDepth(340);
    label.fillStyle(0x101b1d, 0.94);
    label.lineStyle(3, 0x44615c, 0.9);
    label.fillRoundedRect(x - 76, y - 25, 152, 55, 18);
    label.strokeRoundedRect(x - 76, y - 25, 152, 55, 18);
    this.add
      .text(x, y - 10, title, {
        fontFamily: 'Arial Black, Impact, sans-serif',
        fontSize: '17px',
        color: '#d7dfdc',
      })
      .setOrigin(0.5)
      .setDepth(341);
    if (count) {
      this.add
        .text(x, y + 13, count, {
          fontFamily: 'Arial Black, Impact, sans-serif',
          fontSize: '27px',
          color: '#ffffff',
        })
        .setOrigin(0.5)
        .setDepth(341);
    }
  }

  private createPowerLegend() {
    const items = [
      ['⊘', 'Skip', 0xf0ba35],
      ['↻', 'Reverse', 0x58c64f],
      ['+2', 'Draw Two', 0x2d85e8],
      ['W', 'Wild', 0x191a23],
      ['+4', 'Wild Draw Four', 0x191a23],
    ] as const;

    items.forEach(([icon, label, color], index) => {
      const x = 595 + index * 92;
      const circle = this.add.circle(x, 713, 28, color).setDepth(350);
      circle.setStrokeStyle(4, 0x182428, 0.95);
      this.add
        .text(x, 710, icon, {
          fontFamily: 'Arial Black, Impact, sans-serif',
          fontSize: index === 4 ? '22px' : '28px',
          color: '#ffffff',
          stroke: '#14161a',
          strokeThickness: 4,
        })
        .setOrigin(0.5)
        .setDepth(351);
      this.add
        .text(x, 755, label, {
          fontFamily: 'Arial, sans-serif',
          fontSize: '15px',
          color: '#eef2f7',
          stroke: '#000000',
          strokeThickness: 4,
        })
        .setOrigin(0.5)
        .setDepth(351);
    });
  }

  private createHumanArea() {
    new HumanSeatView(this).setDepth(430);
    const human = demoGameState.players[0];
    human.hand.forEach((card: Card, index: number) => {
      const transform = getHumanHandLayout(human.hand.length, index);
      const view = new CardView(this, transform.x, transform.y, card, 1).setDepth(410 + index);
      view.setRotation(transform.rotation);
      view.setScale(transform.scale);
      view.setInteractive({ useHandCursor: true });
      view.on('pointerover', () => {
        this.tweens.add({
          targets: view,
          y: transform.y - 42,
          scale: transform.scale * 1.08,
          duration: 120,
          ease: 'Cubic.Out',
        });
        view.setDepth(590);
      });
      view.on('pointerout', () => {
        this.tweens.add({
          targets: view,
          y: transform.y,
          scale: transform.scale,
          duration: 150,
          ease: 'Cubic.Out',
        });
        view.setDepth(410 + index);
      });
    });
  }

  private createFloatingMotion() {
    this.children.list.forEach((child) => {
      if (child instanceof AISeatView) {
        this.tweens.add({
          targets: child,
          y: child.y + 4,
          yoyo: true,
          repeat: -1,
          duration: Phaser.Math.Between(1500, 2300),
          ease: 'Sine.inOut',
        });
      }
    });
  }
}

import Phaser from 'phaser';
import type { PlayerState } from '../../core/model/Player';
import type { SeatLayout } from '../layout/SeatLayouts';
import { aiLevelName } from '../../../i18n/i18nStore';
import { CardView } from './CardView';

const avatarColors = [0x41b7ff, 0xffb05c, 0x9bfff2, 0xf4f1a1, 0xff8e4f, 0xbd7cff, 0x71d6ff];

export class AISeatView extends Phaser.GameObjects.Container {
  constructor(scene: Phaser.Scene, player: PlayerState, layout: SeatLayout, isActive: boolean) {
    super(scene, layout.x, layout.y);
    this.createSeat(player, isActive);
    this.createBacks(player, layout);
    scene.add.existing(this);
    // 激活：放大 + 全亮；非激活：原大小 + 调暗，让当前玩家明显跳出来
    this.setScale(isActive ? 1.12 : 1);
    this.setAlpha(isActive ? 1 : 0.5);
  }

  private createSeat(player: PlayerState, isActive: boolean) {
    const scene = this.scene;

    const glow = scene.add.graphics();
    glow.fillStyle(isActive ? 0xffd952 : 0x0bcf73, isActive ? 0.5 : 0.1);
    glow.fillCircle(0, 0, isActive ? 78 : 50);

    // 激活时的外层脉动光环
    const halo = scene.add.graphics();
    if (isActive) {
      halo.lineStyle(4, 0xffe27a, 0.9);
      halo.strokeCircle(0, 0, 66);
    }

    const ring = scene.add.graphics();
    ring.lineStyle(isActive ? 7 : 5, isActive ? 0xffd952 : 0x6f8752, 1);
    ring.fillStyle(0x101821, 1);
    ring.fillCircle(0, 0, 45);
    ring.strokeCircle(0, 0, 48);

    const avatar = scene.add.graphics();
    const color = avatarColors[Math.max(0, player.seatIndex - 1) % avatarColors.length];
    avatar.fillStyle(color, 1);
    avatar.fillCircle(0, 0, 34);
    avatar.fillStyle(0x111827, 0.9);
    avatar.fillRoundedRect(-21, -8, 42, 28, 8);
    avatar.fillStyle(0xeaffff, 1);
    avatar.fillCircle(-10, 0, 5);
    avatar.fillCircle(10, 0, 5);

    const namePlate = scene.add.graphics();
    namePlate.fillStyle(0x06100f, 0.82);
    namePlate.fillRoundedRect(42, -22, 122, 38, 18);
    namePlate.lineStyle(1, 0x314540, 0.75);
    namePlate.strokeRoundedRect(42, -22, 122, 38, 18);

    const name = scene.add.text(58, -16, player.name, {
      fontFamily: 'Arial Black, Impact, sans-serif',
      fontSize: '23px',
      color: '#f8fafc',
      fontStyle: 'italic',
      stroke: '#081018',
      strokeThickness: 4,
    });

    const level = scene.add.text(58, 10, aiLevelName(player.aiLevel), {
      fontFamily: 'Arial, sans-serif',
      fontSize: '11px',
      color: player.aiLevel === 'hard' ? '#ffd75d' : player.aiLevel === 'normal' ? '#8de8ff' : '#9dff87',
      fontStyle: 'bold',
    });

    const dot = scene.add.circle(154, 14, 7, isActive ? 0xffd74a : 0x5bff42);
    dot.setStrokeStyle(2, 0x17321a, 0.8);

    this.add([glow, halo, ring, avatar, namePlate, name, level, dot]);

    if (isActive) {
      scene.tweens.add({
        targets: glow,
        alpha: 0.3,
        scale: 1.18,
        yoyo: true,
        repeat: -1,
        duration: 700,
        ease: 'Sine.inOut',
      });
      scene.tweens.add({
        targets: halo,
        scale: 1.22,
        alpha: 0.15,
        yoyo: true,
        repeat: -1,
        duration: 900,
        ease: 'Sine.inOut',
      });
    }
  }

  private createBacks(player: PlayerState, layout: SeatLayout) {
    const scene = this.scene;
    const amount = Math.min(player.hand.length, 7);
    const localX = layout.handX - layout.x;
    const localY = layout.handY - layout.y;
    const spread = layout.align === 'right' ? -24 : 24;

    for (let index = 0; index < amount; index += 1) {
      const back = CardView.createBack(scene, localX + index * spread, localY + index * 2, 58, 84);
      back.setRotation(Phaser.Math.DegToRad(-5 + index * 1.4));
      this.add(back);
    }

    const badge = scene.add.graphics();
    const badgeX = localX + (amount - 1) * spread + (layout.align === 'right' ? -20 : 34);
    badge.fillStyle(0x171c24, 0.95);
    badge.lineStyle(2, 0xaeb7c9, 0.8);
    badge.fillRoundedRect(badgeX, localY + 28, 38, 40, 9);
    badge.strokeRoundedRect(badgeX, localY + 28, 38, 40, 9);
    const count = scene.add
      .text(badgeX + 19, localY + 48, String(player.hand.length), {
        fontFamily: 'Arial Black, Impact, sans-serif',
        fontSize: '24px',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    this.add([badge, count]);
  }
}

import Phaser from 'phaser';
import { t } from '../../../i18n/i18nStore';

export class HumanSeatView extends Phaser.GameObjects.Container {
  constructor(scene: Phaser.Scene) {
    super(scene, 118, 905);
    this.createSeat();
    scene.add.existing(this);
  }

  /** 按"是否轮到人类"切换强调（放大全亮）与调暗。 */
  setHighlighted(active: boolean) {
    this.setAlpha(active ? 1 : 0.5);
    this.setScale(active ? 1.08 : 1);
  }

  private createSeat() {
    const scene = this.scene;
    const glow = scene.add.graphics();
    glow.fillStyle(0xffcf44, 0.32);
    glow.fillCircle(0, 0, 72);

    const frame = scene.add.graphics();
    frame.fillStyle(0x0c1720, 1);
    frame.lineStyle(6, 0xffd74e, 1);
    frame.fillCircle(0, 0, 57);
    frame.strokeCircle(0, 0, 60);

    const face = scene.add.graphics();
    face.fillStyle(0xffb274, 1);
    face.fillCircle(0, -6, 31);
    face.fillStyle(0x213b5c, 1);
    face.fillRoundedRect(-33, 28, 66, 32, 12);
    face.fillStyle(0x2c211c, 1);
    face.fillCircle(-12, -10, 3);
    face.fillCircle(12, -10, 3);
    face.lineStyle(3, 0x5a2e1a, 0.65);
    face.beginPath();
    face.arc(0, 2, 13, 0, Math.PI);
    face.strokePath();

    const namePlate = scene.add.graphics();
    namePlate.fillStyle(0x191b1f, 0.96);
    namePlate.lineStyle(3, 0x4a4c55, 1);
    namePlate.fillRoundedRect(-94, 73, 170, 50, 20);
    namePlate.strokeRoundedRect(-94, 73, 170, 50, 20);

    const star = scene.add.text(-70, 80, '★', {
      fontSize: '26px',
      color: '#ffd341',
      stroke: '#7a4c00',
      strokeThickness: 3,
    });
    const name = scene.add.text(-34, 83, t('you'), {
      fontFamily: 'Arial Black, Impact, sans-serif',
      fontSize: '25px',
      color: '#ffffff',
      stroke: '#111827',
      strokeThickness: 4,
    });

    const badge = scene.add.graphics();
    const points = Array.from({ length: 18 }, (_, index) => {
      const angle = -Math.PI / 2 + (index * Math.PI * 2) / 18;
      const radius = index % 2 === 0 ? 52 : 34;
      return new Phaser.Math.Vector2(112 + Math.cos(angle) * radius, -8 + Math.sin(angle) * radius);
    });
    badge.fillStyle(0xf5322d, 1);
    badge.lineStyle(4, 0xffec5a, 1);
    badge.fillPoints(points, true);
    badge.strokePoints(points, true);
    const oneCard = scene.add.text(72, -33, t('human.unoBadge'), {
      fontFamily: 'Arial Black, Impact, sans-serif',
      fontSize: '25px',
      color: '#fff5a3',
      align: 'center',
      stroke: '#79160d',
      strokeThickness: 4,
    });
    oneCard.setRotation(Phaser.Math.DegToRad(-5));

    this.add([glow, frame, face, namePlate, star, name, badge, oneCard]);

    scene.tweens.add({
      targets: glow,
      scale: 1.12,
      alpha: 0.42,
      duration: 950,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
  }
}

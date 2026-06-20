import Phaser from 'phaser';
import type { CardColor, CardKind } from '../../core/model/Card';
import type { GameState } from '../../core/model/GameState';
import { canPlay } from '../../core/engine/rules';
import { t, cardKindName } from '../../../i18n/i18nStore';
import { useGameStore } from '../../../stores/gameStore';
import { AISeatView } from '../objects/AISeatView';
import { CardView } from '../objects/CardView';
import { HumanSeatView } from '../objects/HumanSeatView';
import { computeNpcLayouts, HUMAN_SEAT, type SeatLayout } from '../layout/SeatLayouts';
import { getHumanHandLayout } from '../layout/HandLayout';

const colorHex: Record<CardColor, number> = {
  red: 0xd9362e,
  yellow: 0xe4b92e,
  green: 0x31a64a,
  blue: 0x2478d5,
  wild: 0x17191f,
};

export class GameScene extends Phaser.Scene {
  // 动态层引用（syncBoard 每次更新；静态板只在 create 建一次）
  private dynColorCircle?: Phaser.GameObjects.Arc;
  private dynDrawCount?: Phaser.GameObjects.Text;
  private dynDiscard?: CardView;
  private dynAiSeats: AISeatView[] = [];
  private dynHandCards: CardView[] = [];
  private humanSeat?: HumanSeatView;
  private npcLayouts: SeatLayout[] = [];
  private turnToken?: Phaser.GameObjects.Container;
  private lastTokenSeat: number | null = null;
  private directionArrows?: Phaser.GameObjects.Container;
  private arrowDirection: 1 | -1 = 1;
  private prevGame?: GameState;
  private unsub?: () => void;

  constructor() {
    super('GameScene');
  }

  create() {
    this.cameras.main.setBackgroundColor('#071017');
    // 静态板（只建一次）
    this.createRoom();
    this.createTable();
    this.createCenterStatic();
    this.createPowerLegend();
    this.createDirectionArrows();
    this.humanSeat = new HumanSeatView(this);
    this.humanSeat.setDepth(430);
    this.createTurnToken();

    // 订阅 store，状态变化时只重绘动态层
    this.unsub = useGameStore.subscribe((state) => this.syncBoard(state.game));
    this.syncBoard(useGameStore.getState().game);
    this.events.once('shutdown', () => {
      this.unsub?.();
      this.unsub = undefined;
    });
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

  /** 中央静态框架：标签 + 抽牌堆装饰牌背 + 当前色圆占位。 */
  private createCenterStatic() {
    this.add
      .text(768, 318, t('phaser.currentColor'), {
        fontFamily: 'Arial Black, Impact, sans-serif',
        fontSize: '16px',
        color: '#f4f6f8',
        backgroundColor: '#0a1516',
        padding: { left: 18, right: 18, top: 6, bottom: 5 },
      })
      .setOrigin(0.5)
      .setDepth(320);

    this.dynColorCircle = this.add.circle(768, 368, 27, 0x17191f).setDepth(320);
    this.dynColorCircle.setStrokeStyle(5, 0xffffff, 0.95);
    this.tweens.add({
      targets: this.dynColorCircle,
      scale: 1.08,
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });

    // 抽牌堆装饰牌背
    for (let index = 0; index < 6; index += 1) {
      CardView.createBack(this, 522 + index * 2, 522 - index * 4, 116, 168)
        .setDepth(305 + index)
        .setRotation(Phaser.Math.DegToRad(-2 + index * 0.5));
    }
    this.createPileFrame(522, 637, t('phaser.drawPile'));
    this.dynDrawCount = this.add
      .text(522, 650, '0', {
        fontFamily: 'Arial Black, Impact, sans-serif',
        fontSize: '27px',
        color: '#ffffff',
      })
      .setOrigin(0.5)
      .setDepth(341);

    this.createPileFrame(768, 637, t('phaser.discardPile'));
  }

  /** 牌堆标签框（静态背景 + 标题）。 */
  private createPileFrame(x: number, y: number, title: string) {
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
  }

  private createDirectionArrows() {
    const arrows = this.add.container(768, 508).setDepth(120);
    const ring = this.add.graphics();
    ring.lineStyle(14, 0x9bff58, 0.85);
    ring.beginPath();
    ring.arc(0, 0, 135, Phaser.Math.DegToRad(140), Phaser.Math.DegToRad(322), false);
    ring.strokePath();
    ring.beginPath();
    ring.arc(0, 0, 135, Phaser.Math.DegToRad(-38), Phaser.Math.DegToRad(130), false);
    ring.strokePath();
    arrows.add(ring);

    const makeArrow = (x: number, y: number, angle: number) => {
      const arrow = this.add.triangle(x, y, 0, -28, 50, 0, 0, 28, 0xbfffa0, 1);
      arrow.setRotation(Phaser.Math.DegToRad(angle));
      arrows.add(arrow);
    };
    makeArrow(-115, -85, -35);
    makeArrow(118, 86, 145);

    arrows.setScale(1.2);
    // 自旋方向由 update() 按 state.direction 驱动，反转牌一出即反向
    this.directionArrows = arrows;
  }

  /** 每帧按当前游戏方向自旋中央箭头（direction=1 顺时针，-1 逆时针），提速约 3×。 */
  update(_time: number, delta: number) {
    if (this.directionArrows) {
      this.directionArrows.angle += this.arrowDirection * 0.09 * delta;
    }
  }

  /** 行进式回合令牌：停在当前玩家处，回合切换时飞过去。 */
  private createTurnToken() {
    const token = this.add.container(118, 847).setDepth(600).setVisible(false);
    const glow = this.add.graphics();
    glow.fillStyle(0xfff3a0, 0.6);
    glow.fillCircle(0, 0, 30);
    glow.fillStyle(0xffd341, 0.95);
    glow.fillCircle(0, 0, 16);
    const star = this.add
      .text(0, 0, '✦', { fontSize: '30px', color: '#fff7d6', stroke: '#a86a00', strokeThickness: 4 })
      .setOrigin(0.5);
    token.add([glow, star]);
    this.tweens.add({ targets: token, scale: 1.18, duration: 650, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.tweens.add({ targets: star, angle: 360, duration: 3200, repeat: -1, ease: 'Linear' });
    this.turnToken = token;
  }

  /** 玩家座位在桌面上的坐标（人类固定在左下，AI 取动态布局）。 */
  private seatPosition(seatIndex: number): { x: number; y: number } {
    if (seatIndex === 0) return { x: HUMAN_SEAT.x, y: HUMAN_SEAT.y };
    const layout = this.npcLayouts[seatIndex - 1];
    return layout ? { x: layout.x, y: layout.y } : { x: 768, y: 540 };
  }

  private createPowerLegend() {
    const items: Array<[string, Exclude<CardKind, 'number'>, number]> = [
      ['⊘', 'skip', 0xf0ba35],
      ['↻', 'reverse', 0x58c64f],
      ['+2', 'draw-two', 0x2d85e8],
      ['W', 'wild', 0x191a23],
      ['+4', 'wild-draw-four', 0x191a23],
    ];

    items.forEach(([icon, kind, color], index) => {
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
        .text(x, 755, cardKindName(kind), {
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

  /** 状态变化时重绘动态层（弃牌顶 / 抽牌堆数 / 当前色 / AI 座位 / 人类手牌）。 */
  private syncBoard(state: GameState) {
    if (state === this.prevGame) return;
    this.prevGame = state;

    this.arrowDirection = state.direction;

    // 当前玩家强调 + 行进令牌
    const activeSeat = state.currentPlayerIndex;
    this.humanSeat?.setHighlighted(activeSeat === 0);
    if (this.turnToken) {
      const playing = state.phase !== 'round-over' && state.phase !== 'paused' && state.phase !== 'idle';
      this.turnToken.setVisible(playing);
      if (playing) {
        const pos = this.seatPosition(activeSeat);
        const tx = pos.x;
        const ty = pos.y - 58;
        if (this.lastTokenSeat === null) {
          this.turnToken.setPosition(tx, ty);
        } else if (this.lastTokenSeat !== activeSeat) {
          this.tweens.add({ targets: this.turnToken, x: tx, y: ty, duration: 380, ease: 'Quad.inOut' });
        }
        this.lastTokenSeat = activeSeat;
      }
    }

    this.dynColorCircle?.setFillStyle(colorHex[state.currentColor] ?? 0x17191f);
    this.dynDrawCount?.setText(String(state.drawPile.length));

    if (this.dynDiscard) {
      this.dynDiscard.destroy();
      this.dynDiscard = undefined;
    }
    const top = state.discardPile[state.discardPile.length - 1];
    if (top) this.dynDiscard = new CardView(this, 768, 514, top, 1.08).setDepth(332);

    this.dynAiSeats.forEach((seat) => seat.destroy());
    this.dynAiSeats = [];
    this.npcLayouts = computeNpcLayouts(state.players.filter((p) => p.type === 'ai').length);
    const ais = state.players.filter((player) => player.type === 'ai');
    ais.forEach((player, index) => {
      const layout = this.npcLayouts[index];
      if (!layout) return;
      const isActive = state.players[state.currentPlayerIndex]?.id === player.id;
      const seat = new AISeatView(this, player, layout, isActive).setDepth(220);
      this.dynAiSeats.push(seat);
    });

    this.buildHumanHand(state);
  }

  private buildHumanHand(state: GameState) {
    this.dynHandCards.forEach((card) => card.destroy());
    this.dynHandCards = [];
    const human = state.players[0];
    if (!human) return;
    const canAct = state.phase === 'awaiting-input' || state.phase === 'awaiting-pass';

    human.hand.forEach((card, index) => {
      const transform = getHumanHandLayout(human.hand.length, index);
      const view = new CardView(this, transform.x, transform.y, card, 1).setDepth(410 + index);
      view.setRotation(transform.rotation);
      view.setScale(transform.scale);
      const playable = canAct && canPlay(state, card);
      if (playable) {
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
        view.on('pointerup', () => useGameStore.getState().playCard(card.id));
      } else {
        view.setAlpha(0.5);
      }
      this.dynHandCards.push(view);
    });
  }
}

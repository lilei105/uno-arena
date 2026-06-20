import { useGameStore } from '../../stores/gameStore';
import { useI18n, t } from '../../i18n/i18nStore';
import styles from './GameControls.module.css';

interface ControlButton {
  key: string;
  label: string;
  icon: string;
  variant: 'draw' | 'play';
  onClick: () => void;
  disabled?: boolean;
}

export function GameControls() {
  useI18n((state) => state.language);
  const game = useGameStore((state) => state.game);
  const drawCard = useGameStore((state) => state.drawCard);
  const passTurn = useGameStore((state) => state.passTurn);
  const callUno = useGameStore((state) => state.callUno);
  const challengeUno = useGameStore((state) => state.challengeUno);

  const human = game.players[0];
  const buttons: ControlButton[] = [];
  if (game.phase === 'awaiting-input') {
    buttons.push({
      key: 'draw',
      label: t('controls.draw'),
      icon: '▱',
      variant: 'draw',
      onClick: drawCard,
      disabled: game.playerHasDrawn,
    });
  }
  if (game.phase === 'awaiting-pass') {
    buttons.push({ key: 'pass', label: t('action.pass'), icon: '▶', variant: 'play', onClick: passTurn });
  }
  // UNO：人类回合、正好 2 张、还没喊
  if (
    game.phase === 'awaiting-input' &&
    human &&
    game.currentPlayerIndex === 0 &&
    human.hand.length === 2 &&
    !game.playerSaidUno
  ) {
    buttons.push({ key: 'uno', label: t('action.uno'), icon: '!', variant: 'play', onClick: callUno });
  }
  // 挑战：AI 忘喊 UNO 的窗口期（旁观模式隐藏）
  if (game.phase === 'pending-uno-challenge' && !game.spectatorMode) {
    buttons.push({ key: 'challenge', label: t('action.challenge'), icon: '⚔', variant: 'draw', onClick: challengeUno });
  }

  return (
    <div className={styles.controls} aria-label="Game controls">
      {buttons.map((button) => (
        <button
          key={button.key}
          className={`${styles.button} ${styles[button.variant]}`}
          type="button"
          onClick={button.onClick}
          disabled={button.disabled}
        >
          <span className={styles.buttonIcon}>{button.icon}</span>
          <span>{button.label}</span>
        </button>
      ))}
    </div>
  );
}

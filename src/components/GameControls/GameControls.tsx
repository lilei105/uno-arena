import styles from './GameControls.module.css';

const buttons = [
  { label: 'Draw Card', icon: '▱', variant: 'draw' },
  { label: 'Play', icon: '▶', variant: 'play' },
  { label: 'Sort', icon: '⇅', variant: 'sort' },
  { label: 'Hint', icon: '✦', variant: 'hint', badge: '3' },
];

export function GameControls() {
  return (
    <div className={styles.controls} aria-label="Game controls">
      {buttons.map((button) => (
        <button key={button.label} className={`${styles.button} ${styles[button.variant]}`} type="button">
          <span className={styles.buttonIcon}>{button.icon}</span>
          <span>{button.label}</span>
          {button.badge ? <span className={styles.badge}>{button.badge}</span> : null}
        </button>
      ))}
    </div>
  );
}

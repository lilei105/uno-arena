import styles from './GameToolbar.module.css';

const toolbarItems = [
  { icon: '◕', label: 'Sound' },
  { icon: '?', label: 'Help' },
  { icon: '⚙', label: 'Settings' },
  { icon: 'Ⅱ', label: 'Pause' },
];

export function GameToolbar() {
  return (
    <header className={styles.toolbar} aria-label="Game toolbar">
      <div className={styles.brand}>
        <span className={styles.logo}>COLOR CLASH</span>
        <span className={styles.mode}>CARD BATTLE</span>
        <span className={styles.crown}>♛</span>
      </div>
      <nav className={styles.actions}>
        {toolbarItems.map((item) => (
          <button key={item.label} className={styles.toolButton} type="button">
            <span className={styles.icon}>{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </header>
  );
}

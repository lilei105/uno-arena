import { useGameStore } from '../../stores/gameStore';
import { useUiStore } from '../../stores/uiStore';
import { useI18n, t } from '../../i18n/i18nStore';
import styles from './GameToolbar.module.css';

const toolbarItems = [
  { icon: '◕', labelKey: 'toolbar.sound', action: 'sound' },
  { icon: '?', labelKey: 'toolbar.help', action: 'help' },
  { icon: '⚙', labelKey: 'toolbar.settings', action: 'settings' },
  { icon: 'Ⅱ', labelKey: 'toolbar.pause', action: 'pause' },
] as const;

export function GameToolbar() {
  useI18n((state) => state.language);
  const toggleLanguage = useI18n((state) => state.toggleLanguage);
  const toggleSound = useGameStore((state) => state.toggleSound);
  const togglePause = useGameStore((state) => state.togglePause);
  const setSettingsOpen = useUiStore((state) => state.setSettingsOpen);
  const setHelpOpen = useUiStore((state) => state.setHelpOpen);

  const handle = (action: 'sound' | 'help' | 'settings' | 'pause') => {
    if (action === 'sound') toggleSound();
    else if (action === 'help') setHelpOpen(true);
    else if (action === 'settings') setSettingsOpen(true);
    else if (action === 'pause') togglePause();
  };

  return (
    <header className={styles.toolbar} aria-label="Game toolbar">
      <div className={styles.brand}>
        <span className={styles.logo}>{t('brand')}</span>
        <span className={styles.mode}>{t('mode')}</span>
        <span className={styles.crown}>♛</span>
      </div>
      <nav className={styles.actions}>
        {toolbarItems.map((item) => (
          <button key={item.labelKey} className={styles.toolButton} type="button" onClick={() => handle(item.action)}>
            <span className={styles.icon}>{item.icon}</span>
            <span>{t(item.labelKey)}</span>
          </button>
        ))}
        <button className={styles.toolButton} type="button" onClick={toggleLanguage} aria-label="Switch language">
          <span className={styles.icon}>🌐</span>
          <span>{t('toolbar.langTo')}</span>
        </button>
      </nav>
    </header>
  );
}

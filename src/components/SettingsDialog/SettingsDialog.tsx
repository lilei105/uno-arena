import { useGameStore } from '../../stores/gameStore';
import { useUiStore } from '../../stores/uiStore';
import { useI18n, t } from '../../i18n/i18nStore';

const overlay: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'rgba(3, 8, 12, 0.7)',
  zIndex: 70,
};
const box: React.CSSProperties = {
  width: 'min(340px, 92vw)',
  background: 'linear-gradient(160deg, #0e1a22, #0a1218)',
  border: '1px solid rgba(120,160,170,0.25)',
  borderRadius: 16,
  padding: '24px',
};
const title: React.CSSProperties = { margin: '0 0 18px', color: '#eaf2f4', fontSize: 20, fontWeight: 800 };
const row: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '10px 0',
  color: '#cdd9dd',
  fontSize: 14,
};
const btnRow: React.CSSProperties = { display: 'flex', gap: 10, marginTop: 18 };
const btn: React.CSSProperties = {
  flex: 1,
  padding: '10px',
  borderRadius: 10,
  border: '1px solid rgba(120,160,170,0.3)',
  background: '#0c151b',
  color: '#cdd9dd',
  cursor: 'pointer',
  fontSize: 13,
};
const btnDanger: React.CSSProperties = { ...btn, borderColor: 'rgba(255,107,107,0.4)', color: '#ff9b9b' };

export function SettingsDialog() {
  useI18n((state) => state.language);
  const open = useUiStore((state) => state.settingsOpen);
  const setOpen = useUiStore((state) => state.setSettingsOpen);
  const soundEnabled = useGameStore((state) => state.game.soundEnabled);
  const toggleSound = useGameStore((state) => state.toggleSound);
  const backToStart = useGameStore((state) => state.backToStart);
  if (!open) return null;

  return (
    <div style={overlay}>
      <div style={box}>
        <h2 style={title}>{t('settings.title')}</h2>
        <label style={row}>
          <span>{t('settings.sound')}</span>
          <input type="checkbox" checked={soundEnabled} onChange={toggleSound} style={{ width: 18, height: 18, accentColor: '#3fae72' }} />
        </label>
        <div style={btnRow}>
          <button type="button" style={btn} onClick={() => setOpen(false)}>
            {t('settings.resume')}
          </button>
          <button type="button" style={btnDanger} onClick={backToStart}>
            {t('settings.back')}
          </button>
        </div>
      </div>
    </div>
  );
}

import { useGameStore } from '../../stores/gameStore';
import { useI18n, t } from '../../i18n/i18nStore';

const overlay: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'rgba(3, 8, 12, 0.75)',
  zIndex: 65,
};
const box: React.CSSProperties = { textAlign: 'center' };
const title: React.CSSProperties = { margin: '0 0 18px', color: '#eaf2f4', fontSize: 30, fontWeight: 900 };
const btn: React.CSSProperties = {
  padding: '12px 28px',
  borderRadius: 12,
  border: 'none',
  background: 'linear-gradient(90deg, #ffd341, #ff8e4f)',
  color: '#1a1206',
  fontWeight: 800,
  fontSize: 15,
  cursor: 'pointer',
};

export function PausedOverlay() {
  useI18n((state) => state.language);
  const phase = useGameStore((state) => state.game.phase);
  const togglePause = useGameStore((state) => state.togglePause);
  if (phase !== 'paused') return null;

  return (
    <div style={overlay}>
      <div style={box}>
        <h2 style={title}>{t('paused.title')}</h2>
        <button type="button" style={btn} onClick={togglePause}>
          {t('paused.resume')}
        </button>
      </div>
    </div>
  );
}

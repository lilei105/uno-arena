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
  width: 'min(440px, 92vw)',
  background: 'linear-gradient(160deg, #0e1a22, #0a1218)',
  border: '1px solid rgba(120,160,170,0.25)',
  borderRadius: 16,
  padding: '24px',
};
const title: React.CSSProperties = { margin: '0 0 12px', color: '#eaf2f4', fontSize: 20, fontWeight: 800 };
const body: React.CSSProperties = { margin: '0 0 18px', color: '#b6c4ca', fontSize: 13, lineHeight: 1.6 };
const close: React.CSSProperties = {
  width: '100%',
  padding: '10px',
  borderRadius: 10,
  border: 'none',
  background: 'linear-gradient(90deg, #ffd341, #ff8e4f)',
  color: '#1a1206',
  fontWeight: 800,
  cursor: 'pointer',
};

export function HelpDialog() {
  useI18n((state) => state.language);
  const open = useUiStore((state) => state.helpOpen);
  const setOpen = useUiStore((state) => state.setHelpOpen);
  if (!open) return null;

  return (
    <div style={overlay}>
      <div style={box}>
        <h2 style={title}>{t('help.title')}</h2>
        <p style={body}>{t('help.body')}</p>
        <button type="button" style={close} onClick={() => setOpen(false)}>
          OK
        </button>
      </div>
    </div>
  );
}

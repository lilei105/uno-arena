import { useGameStore } from '../../stores/gameStore';
import { useI18n, t } from '../../i18n/i18nStore';
import type { CardColor } from '../../game/core/model/Card';

const SWATCHES: { key: CardColor; labelKey: 'color.red' | 'color.yellow' | 'color.green' | 'color.blue'; bg: string }[] = [
  { key: 'red', labelKey: 'color.red', bg: '#d9362e' },
  { key: 'yellow', labelKey: 'color.yellow', bg: '#e4b92e' },
  { key: 'green', labelKey: 'color.green', bg: '#31a64a' },
  { key: 'blue', labelKey: 'color.blue', bg: '#2478d5' },
];

const overlay: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'rgba(3, 8, 12, 0.7)',
  zIndex: 50,
};
const box: React.CSSProperties = {
  background: 'linear-gradient(160deg, #0e1a22, #0a1218)',
  border: '1px solid rgba(120,160,170,0.25)',
  borderRadius: 16,
  padding: '26px 30px',
  textAlign: 'center',
};
const title: React.CSSProperties = { margin: '0 0 18px', color: '#eaf2f4', fontSize: 20, fontWeight: 800 };
const grid: React.CSSProperties = { display: 'flex', gap: 14 };
const swatch: React.CSSProperties = {
  width: 72,
  height: 72,
  borderRadius: 14,
  border: '3px solid rgba(255,255,255,0.85)',
  cursor: 'pointer',
  boxShadow: '0 8px 18px rgba(0,0,0,0.4)',
};

export function ColorPickerDialog() {
  useI18n((state) => state.language);
  const phase = useGameStore((state) => state.game.phase);
  const chooseColor = useGameStore((state) => state.chooseColor);
  if (phase !== 'awaiting-color') return null;

  return (
    <div style={overlay}>
      <div style={box}>
        <h2 style={title}>{t('color.title')}</h2>
        <div style={grid}>
          {SWATCHES.map((c) => (
            <button
              key={c.key}
              type="button"
              style={{ ...swatch, background: c.bg }}
              aria-label={t(c.labelKey)}
              onClick={() => chooseColor(c.key)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

import { useGameStore } from '../../stores/gameStore';
import { useI18n, t, tm } from '../../i18n/i18nStore';

const HIDDEN_PHASES = new Set(['round-over', 'paused', 'idle']);

const wrap: React.CSSProperties = {
  position: 'fixed',
  top: 70,
  left: '50%',
  transform: 'translateX(-50%)',
  zIndex: 40,
  pointerEvents: 'none',
};

export function TurnBanner() {
  useI18n((state) => state.language);
  const game = useGameStore((state) => state.game);
  if (HIDDEN_PHASES.has(game.phase)) return null;
  const current = game.players[game.currentPlayerIndex];
  if (!current) return null;

  const isHuman = current.type === 'human';
  const name = isHuman ? t('you') : current.name;
  const accent = isHuman ? '#ffd341' : '#7fd6ff';

  return (
    <div style={wrap}>
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          padding: '8px 18px',
          borderRadius: 999,
          background: 'rgba(8, 16, 22, 0.82)',
          border: `1.5px solid ${accent}`,
          boxShadow: `0 6px 18px rgba(0,0,0,0.45), 0 0 18px ${accent}55`,
          color: '#f4f8fa',
          fontSize: 15,
          fontWeight: 700,
          letterSpacing: 0.3,
        }}
      >
        <span style={{ color: accent, fontSize: 12 }}>▶</span>
        {tm('banner.turn', { name })}
      </div>
    </div>
  );
}

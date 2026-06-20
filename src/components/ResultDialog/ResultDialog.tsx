import { useGameStore } from '../../stores/gameStore';
import { useI18n, t } from '../../i18n/i18nStore';

const overlay: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'rgba(3, 8, 12, 0.78)',
  zIndex: 60,
};
const box: React.CSSProperties = {
  width: 'min(380px, 92vw)',
  background: 'linear-gradient(160deg, #0e1a22, #0a1218)',
  border: '1px solid rgba(120,160,170,0.25)',
  borderRadius: 18,
  padding: '30px 28px',
  textAlign: 'center',
};
const title: React.CSSProperties = { margin: '0 0 10px', fontSize: 28, fontWeight: 900 };
const text: React.CSSProperties = { margin: '0 0 22px', color: '#9fb0b6', fontSize: 14, lineHeight: 1.5 };
const row: React.CSSProperties = { display: 'flex', gap: 10, justifyContent: 'center' };
const btnPrimary: React.CSSProperties = {
  padding: '11px 20px',
  border: 'none',
  borderRadius: 10,
  background: 'linear-gradient(90deg, #ffd341, #ff8e4f)',
  color: '#1a1206',
  fontWeight: 800,
  fontSize: 14,
  cursor: 'pointer',
};
const btnGhost: React.CSSProperties = {
  padding: '11px 16px',
  border: '1px solid rgba(120,160,170,0.35)',
  borderRadius: 10,
  background: 'transparent',
  color: '#cdd9dd',
  fontSize: 16,
  cursor: 'pointer',
};

export function ResultDialog() {
  useI18n((state) => state.language);
  const game = useGameStore((state) => state.game);
  const lastConfig = useGameStore((state) => state.lastConfig);
  const newGame = useGameStore((state) => state.newGame);
  const backToStart = useGameStore((state) => state.backToStart);
  if (game.phase !== 'round-over') return null;

  const win = game.lastWinnerId === game.players[0]?.id;
  return (
    <div style={overlay}>
      <div style={box}>
        <h2 style={{ ...title, color: win ? '#ffd341' : '#ff6b6b' }}>{win ? t('result.win') : t('result.lose')}</h2>
        <p style={text}>{win ? t('result.winText') : t('result.loseText')}</p>
        <div style={row}>
          <button type="button" style={btnPrimary} onClick={() => lastConfig && newGame(lastConfig)}>
            {t('result.again')}
          </button>
          <button type="button" style={btnGhost} onClick={backToStart} aria-label="home">
            ⌂
          </button>
        </div>
      </div>
    </div>
  );
}

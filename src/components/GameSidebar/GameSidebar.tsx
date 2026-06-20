import { useGameStore } from '../../stores/gameStore';
import { useI18n, t, formatLog, colorName } from '../../i18n/i18nStore';
import styles from './GameSidebar.module.css';

const messageStyle: React.CSSProperties = {
  padding: '10px 12px',
  marginBottom: 12,
  borderRadius: 10,
  background: 'rgba(63, 174, 114, 0.14)',
  border: '1px solid rgba(63, 174, 114, 0.4)',
  color: '#eafff1',
  fontSize: 13,
  fontWeight: 600,
};

export function GameSidebar() {
  const game = useGameStore((state) => state.game);
  const message = useGameStore((state) => state.message);
  useI18n((state) => state.language);
  const currentPlayer = game.players[game.currentPlayerIndex];
  const lastIndex = game.logs.length - 1;

  return (
    <aside className={styles.sidebar} aria-label="Game information">
      {message ? <div style={messageStyle}>{message}</div> : null}

      <Panel title={t('sidebar.info')}>
        <InfoRow label={t('sidebar.round')} value={`${game.roundNumber} / ${game.totalRounds}`} />
        <InfoRow label={t('sidebar.turn')} value={currentPlayer?.name ?? ''} accent />
        <InfoRow label={t('phaser.currentColor')} value={colorName(game.currentColor)} />
        <InfoRow label={t('sidebar.deck')} value={String(game.drawPile.length)} />
        <InfoRow
          label={t('sidebar.direction')}
          value={game.direction === 1 ? t('sidebar.dirClockwise') : t('sidebar.dirCounter')}
        />
      </Panel>

      <Panel title={t('sidebar.log')} grow>
        <ol className={styles.logList}>
          {game.logs.map((log, index) => (
            <li key={log.id} className={index === lastIndex ? styles.activeLog : undefined}>
              {formatLog(log, game.players)}
            </li>
          ))}
        </ol>
      </Panel>

      <Panel title={t('sidebar.status')}>
        <div className={styles.statusGrid}>
          {game.players.map((player, index) => (
            <div key={player.id} className={styles.statusPlayer}>
              <span className={`${styles.avatar} ${index === game.currentPlayerIndex ? styles.activeAvatar : ''}`}>
                {player.type === 'human' ? t('you').slice(0, 1) : player.name.slice(0, 1)}
              </span>
              <span className={styles.playerName}>{player.type === 'human' ? t('you') : player.name}</span>
              <span className={styles.statusDot} />
            </div>
          ))}
        </div>
        <div className={styles.goalTip}>
          <span>★</span>
          {t('goalTip')}
        </div>
      </Panel>
    </aside>
  );
}

function Panel({
  title,
  children,
  grow = false,
}: {
  title: string;
  children: React.ReactNode;
  grow?: boolean;
}) {
  return (
    <section className={`${styles.panel} ${grow ? styles.grow : ''}`}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

function InfoRow({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={styles.infoRow}>
      <span>{label}</span>
      <strong className={accent ? styles.accent : undefined}>{value}</strong>
    </div>
  );
}

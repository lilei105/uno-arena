import { useGameStore } from '../../stores/gameStore';
import styles from './GameSidebar.module.css';

export function GameSidebar() {
  const game = useGameStore((state) => state.game);
  const currentPlayer = game.players[game.currentPlayerIndex];

  return (
    <aside className={styles.sidebar} aria-label="Game information">
      <Panel title="GAME INFO">
        <InfoRow label="ROUND" value={`${game.roundNumber} / ${game.totalRounds}`} />
        <InfoRow label="CURRENT TURN" value={currentPlayer.name} accent />
        <InfoRow label="CARDS IN DECK" value={String(game.drawPile.length)} />
        <InfoRow label="DIRECTION" value={game.direction === 1 ? 'CLOCKWISE' : 'COUNTER'} />
      </Panel>

      <Panel title="ACTION LOG" grow>
        <ol className={styles.logList}>
          {game.logs.map((log, index) => (
            <li key={log.id} className={index === 1 ? styles.activeLog : undefined}>
              {log.message}
            </li>
          ))}
        </ol>
      </Panel>

      <Panel title="MATCH STATUS">
        <div className={styles.statusGrid}>
          {game.players.map((player, index) => (
            <div key={player.id} className={styles.statusPlayer}>
              <span className={`${styles.avatar} ${index === game.currentPlayerIndex ? styles.activeAvatar : ''}`}>
                {player.type === 'human' ? 'Y' : player.name.slice(0, 1)}
              </span>
              <span className={styles.playerName}>{player.type === 'human' ? 'YOU' : player.name}</span>
              <span className={styles.statusDot} />
            </div>
          ))}
        </div>
        <div className={styles.goalTip}>
          <span>★</span>
          Be the first to get rid of all your cards.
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

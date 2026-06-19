import { PhaserGame } from '../../game/phaser/PhaserGame';
import { GameControls } from '../../components/GameControls/GameControls';
import { GameSidebar } from '../../components/GameSidebar/GameSidebar';
import { GameToolbar } from '../../components/GameToolbar/GameToolbar';
import styles from './GamePage.module.css';

export function GamePage() {
  return (
    <main className={styles.shell}>
      <section className={styles.tableArea} aria-label="Color Clash game table">
        <PhaserGame />
        <GameToolbar />
        <GameControls />
      </section>
      <GameSidebar />
    </main>
  );
}

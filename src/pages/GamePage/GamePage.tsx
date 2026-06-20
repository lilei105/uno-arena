import { PhaserGame } from '../../game/phaser/PhaserGame';
import { GameControls } from '../../components/GameControls/GameControls';
import { GameSidebar } from '../../components/GameSidebar/GameSidebar';
import { GameToolbar } from '../../components/GameToolbar/GameToolbar';
import { TurnBanner } from '../../components/TurnBanner/TurnBanner';
import { ColorPickerDialog } from '../../components/ColorPickerDialog/ColorPickerDialog';
import { ResultDialog } from '../../components/ResultDialog/ResultDialog';
import { PausedOverlay } from '../../components/PausedOverlay/PausedOverlay';
import { SettingsDialog } from '../../components/SettingsDialog/SettingsDialog';
import { HelpDialog } from '../../components/HelpDialog/HelpDialog';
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
      <TurnBanner />
      <ColorPickerDialog />
      <ResultDialog />
      <PausedOverlay />
      <SettingsDialog />
      <HelpDialog />
    </main>
  );
}

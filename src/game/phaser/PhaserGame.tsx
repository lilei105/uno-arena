import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { createGameConfig } from './config/createGameConfig';
import styles from './PhaserGame.module.css';

export function PhaserGame() {
  const parentRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    if (!parentRef.current || gameRef.current) return;
    gameRef.current = new Phaser.Game(createGameConfig(parentRef.current));

    return () => {
      gameRef.current?.destroy(true);
      gameRef.current = null;
    };
  }, []);

  return <div ref={parentRef} className={styles.gameCanvas} />;
}

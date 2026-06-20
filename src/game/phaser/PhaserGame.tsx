import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { createGameConfig } from './config/createGameConfig';
import { useI18n } from '../../i18n/i18nStore';
import styles from './PhaserGame.module.css';

export function PhaserGame() {
  const parentRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const language = useI18n((state) => state.language);

  useEffect(() => {
    if (!parentRef.current) return;
    // 语言切换时重建游戏：Phaser 的文字只在 create() 时绘制一次，
    // 整体重建比逐个追踪 add.text 对象去 setText 简单可靠。
    gameRef.current = new Phaser.Game(createGameConfig(parentRef.current));

    return () => {
      gameRef.current?.destroy(true);
      gameRef.current = null;
    };
  }, [language]);

  return <div ref={parentRef} className={styles.gameCanvas} />;
}

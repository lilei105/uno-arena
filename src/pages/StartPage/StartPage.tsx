import { useState } from 'react';
import { useGameStore } from '../../stores/gameStore';
import { useI18n, t, aiLevelName } from '../../i18n/i18nStore';
import type { AILevel } from '../../game/core/model/Player';
import styles from './StartPage.module.css';

const LEVELS: AILevel[] = ['easy', 'normal', 'hard'];

export function StartPage() {
  useI18n((state) => state.language);
  const newGame = useGameStore((state) => state.newGame);
  const [aiCount, setAiCount] = useState(3);
  const [aiLevel, setAiLevel] = useState<AILevel>('normal');
  const [unoPenalty, setUnoPenalty] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [spectatorMode, setSpectatorMode] = useState(false);

  return (
    <div className={styles.screen}>
      <div className={styles.card}>
        <h1 className={styles.title}>{t('start.title')}</h1>
        <p className={styles.intro}>{t('start.intro')}</p>

        <div className={styles.field}>
          <span>{t('start.aiCount')}</span>
          <select value={aiCount} onChange={(e) => setAiCount(Number(e.target.value))}>
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <span>{t('start.aiLevel')}</span>
          <div className={styles.seg}>
            {LEVELS.map((lvl) => (
              <button
                key={lvl}
                type="button"
                className={aiLevel === lvl ? styles.segActive : styles.segBtn}
                onClick={() => setAiLevel(lvl)}
              >
                {aiLevelName(lvl)}
              </button>
            ))}
          </div>
        </div>

        <Toggle label={t('start.unoPenalty')} desc={t('start.unoPenaltyDesc')} checked={unoPenalty} onChange={setUnoPenalty} />
        <Toggle label={t('start.sound')} checked={soundEnabled} onChange={setSoundEnabled} />
        <Toggle label={t('start.spectator')} desc={t('start.spectatorDesc')} checked={spectatorMode} onChange={setSpectatorMode} />

        <button className={styles.begin} type="button" onClick={() => newGame({ aiCount, aiLevel, unoPenalty, soundEnabled, spectatorMode })}>
          {t('start.begin')}
        </button>
      </div>
    </div>
  );
}

function Toggle({
  label,
  desc,
  checked,
  onChange,
}: {
  label: string;
  desc?: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className={styles.toggle}>
      <span>
        <span className={styles.toggleLabel}>{label}</span>
        {desc ? <span className={styles.toggleDesc}>{desc}</span> : null}
      </span>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

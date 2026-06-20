import { useEffect } from 'react';
import { GamePage } from '../pages/GamePage/GamePage';
import { StartPage } from '../pages/StartPage/StartPage';
import { useI18n, t } from '../i18n/i18nStore';
import { useGameStore } from '../stores/gameStore';

export function App() {
  const language = useI18n((state) => state.language);
  const screen = useGameStore((state) => state.screen);
  useEffect(() => {
    document.title = t('title');
  }, [language]);

  return screen === 'start' ? <StartPage /> : <GamePage />;
}

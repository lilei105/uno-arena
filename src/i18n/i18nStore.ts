import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { GameLogEntry } from '../game/core/model/GameState';
import type { PlayerState } from '../game/core/model/Player';
import type { CardColor, CardKind } from '../game/core/model/Card';
import {
  aiLevelNames,
  cardKindNames,
  colorNames,
  interpolate,
  logTemplates,
  ui,
  type DictKey,
  type Language,
} from './translations';
export { interpolate };

interface I18nState {
  language: Language;
  setLanguage: (language: Language) => void;
  toggleLanguage: () => void;
}

/**
 * 语言状态。默认中文，选择持久化到 localStorage（key: uno-lang）。
 * useI18n 既是 React hook（订阅后切换语言自动重渲染），也带 getState() 供 Phaser 在非 React 环境读取。
 */
export const useI18n = create<I18nState>()(
  persist(
    (set) => ({
      language: 'zh',
      setLanguage: (language) => set({ language }),
      toggleLanguage: () => set((state) => ({ language: state.language === 'zh' ? 'en' : 'zh' })),
    }),
    { name: 'uno-lang' },
  ),
);

/** 取一条结构化 UI 字符串。React / Phaser 通用。 */
export function t(key: DictKey): string {
  const { language } = useI18n.getState();
  return ui[language][key];
}

/** 取一条带 {placeholder} 插值的消息字符串。 */
export function tm(key: DictKey, params?: Record<string, string | number>): string {
  const { language } = useI18n.getState();
  return interpolate(ui[language][key], params ?? {});
}

export function colorName(color: CardColor): string {
  const { language } = useI18n.getState();
  return colorNames[language][color];
}

export function cardKindName(kind: Exclude<CardKind, 'number'>): string {
  const { language } = useI18n.getState();
  return cardKindNames[language][kind];
}

export function aiLevelName(level: PlayerState['aiLevel']): string {
  const { language } = useI18n.getState();
  return aiLevelNames[language][level ?? 'default'];
}

/** 按当前语言拼出一条日志的本地化句子。 */
export function formatLog(log: GameLogEntry, players: PlayerState[]): string {
  const { language } = useI18n.getState();
  const template = logTemplates[language];
  const nameOf = (id: string) => {
    const player = players.find((p) => p.id === id);
    return player ? (player.type === 'human' ? ui[language]['you'] : player.name) : '';
  };
  const name = nameOf(log.playerId);

  switch (log.event.kind) {
    case 'played-number':
      return interpolate(template.playedNumber, {
        name,
        color: colorNames[language][log.event.color],
        value: log.event.value,
      });
    case 'played-action':
      return interpolate(template.playedAction, {
        name,
        action: cardKindNames[language][log.event.cardKind],
      });
    case 'drew':
      return interpolate(template.drew, {
        name,
        n: log.event.amount,
        cards: log.event.amount === 1 ? 'card' : 'cards',
      });
    case 'color-chosen':
      return interpolate(template.colorChosen, {
        name,
        color: colorNames[language][log.event.color],
      });
    case 'uno-called':
      return interpolate(template.unoCalled, { name: nameOf(log.event.offenderId) });
    case 'uno-penalty':
      return interpolate(template.unoPenalty, {
        offender: nameOf(log.event.offenderId),
        challenger: nameOf(log.event.challengerId),
      });
    case 'challenge-missed':
      return interpolate(template.challengeMissed, { offender: nameOf(log.event.offenderId) });
    case 'challenge-timeout':
      return interpolate(template.challengeTimeout, { offender: nameOf(log.event.offenderId) });
    case 'round-won':
      return interpolate(template.roundWon, { name: nameOf(log.event.winnerId) });
    default:
      return '';
  }
}

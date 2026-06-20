import type { AILevel, PlayerState } from '../model/Player';
import type { GameState } from '../model/GameState';
import { createDeck, shuffle } from './deck';
import { createId } from './ids';

export interface NewGameConfig {
  aiCount: number; // 1-7
  aiLevel: AILevel;
  unoPenalty: boolean;
  soundEnabled: boolean;
  spectatorMode: boolean;
}

const AI_NAMES = ['Nova', 'Pixel', 'Panda', 'Vega', 'Echo', 'Luna', 'Bolt', 'Onyx', 'Quartz', 'Jett', 'Misty', 'Rune'];

function randomAiLevel(): AILevel {
  const levels: AILevel[] = ['easy', 'normal', 'hard'];
  return levels[Math.floor(Math.random() * levels.length)];
}

/**
 * 开新局：洗牌、每人发 7 张、抽首牌（拒绝 wild/wild-draw-four/draw-two，重抽；
 * skip/reverse 合法且不触发效果——对齐 master）。人类坐 0 号位先手。
 */
export function createInitialGameState(config: NewGameConfig): GameState {
  const { aiCount, aiLevel, unoPenalty, soundEnabled, spectatorMode } = config;
  const names = shuffle(AI_NAMES).slice(0, aiCount);

  const players: PlayerState[] = [
    {
      id: createId(),
      type: 'human',
      name: 'YOU',
      avatarId: 'human',
      seatIndex: 0,
      hand: [],
      status: 'active',
      aiLevel: spectatorMode ? 'hard' : undefined,
      hasCalledLastCard: false,
    },
    ...names.map((name, index) => ({
      id: createId(),
      type: 'ai' as const,
      name,
      avatarId: `ai-${index + 1}`,
      seatIndex: index + 1,
      hand: [] as PlayerState['hand'],
      status: 'waiting' as const,
      aiLevel: spectatorMode ? randomAiLevel() : aiLevel,
      hasCalledLastCard: false,
    })),
  ];

  let deck = shuffle(createDeck());
  for (let i = 0; i < 7; i += 1) {
    for (const player of players) player.hand.push(deck.pop()!);
  }

  let first = deck.pop()!;
  while (first.kind === 'wild' || first.kind === 'wild-draw-four' || first.kind === 'draw-two') {
    deck = shuffle([first, ...deck]);
    first = deck.pop()!;
  }

  return {
    gameId: createId(),
    phase: 'awaiting-input',
    players,
    currentPlayerIndex: 0,
    direction: 1,
    drawPile: deck,
    discardPile: [first],
    currentColor: first.color,
    turnNumber: 0,
    roundNumber: 1,
    totalRounds: 1,
    logs: [],
    playerSaidUno: false,
    playerHasDrawn: false,
    unoPrompted: false,
    pendingUno: null,
    aiLevel,
    unoPenalty,
    soundEnabled,
    spectatorMode,
  };
}

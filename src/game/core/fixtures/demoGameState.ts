import type { Card } from '../model/Card';
import type { GameState } from '../model/GameState';
import type { AILevel, PlayerState } from '../model/Player';

const colors = ['red', 'yellow', 'green', 'blue'] as const;
const aiLevels: AILevel[] = ['easy', 'normal', 'hard'];

function card(id: string, index: number): Card {
  const color = colors[index % colors.length];
  if (index === 8) return { id, color: 'blue', kind: 'reverse' };
  if (index === 9) return { id, color: 'wild', kind: 'wild' };
  if (index === 10) return { id, color: 'wild', kind: 'wild-draw-four' };
  return { id, color, kind: 'number', value: (index * 2 + 1) % 10 };
}

function hand(prefix: string, amount: number) {
  return Array.from({ length: amount }, (_, index) => card(`${prefix}-${index}`, index));
}

const aiNames = ['Nova', 'Pixel', 'Panda', 'Vega', 'Echo', 'Luna', 'Bolt'];

export const demoPlayers: PlayerState[] = [
  {
    id: 'human',
    type: 'human',
    name: 'YOU',
    avatarId: 'human-01',
    seatIndex: 0,
    hand: hand('human', 11),
    status: 'waiting',
    hasCalledLastCard: false,
  },
  ...aiNames.map<PlayerState>((name, index) => ({
    id: `ai-${index + 1}`,
    type: 'ai',
    name,
    avatarId: `ai-${index + 1}`,
    seatIndex: index + 1,
    hand: hand(`ai-${index + 1}`, [6, 7, 5, 6, 4, 6, 5][index]),
    status: index === 1 ? 'active' : 'waiting',
    aiLevel: aiLevels[index % aiLevels.length],
    hasCalledLastCard: false,
  })),
];

export const demoGameState: GameState = {
  gameId: 'demo-table',
  phase: 'ai-thinking',
  players: demoPlayers,
  currentPlayerIndex: 2,
  direction: 1,
  drawPile: hand('draw', 38),
  discardPile: [{ id: 'discard-top', color: 'red', kind: 'number', value: 5 }],
  currentColor: 'red',
  turnNumber: 12,
  roundNumber: 3,
  totalRounds: 10,
  playerSaidUno: false,
  playerHasDrawn: false,
  unoPrompted: false,
  pendingUno: null,
  aiLevel: 'normal',
  unoPenalty: true,
  soundEnabled: true,
  spectatorMode: false,
  logs: [
    { id: '1', playerId: 'ai-1', event: { kind: 'played-number', color: 'yellow', value: 7 }, createdAt: Date.now() - 6000 },
    { id: '2', playerId: 'ai-2', event: { kind: 'played-number', color: 'red', value: 5 }, createdAt: Date.now() - 5000 },
    { id: '3', playerId: 'ai-3', event: { kind: 'drew', amount: 2 }, createdAt: Date.now() - 4000 },
    { id: '4', playerId: 'ai-4', event: { kind: 'played-action', cardKind: 'reverse' }, createdAt: Date.now() - 3000 },
    { id: '5', playerId: 'ai-5', event: { kind: 'drew', amount: 1 }, createdAt: Date.now() - 2000 },
    { id: '6', playerId: 'ai-6', event: { kind: 'played-number', color: 'blue', value: 2 }, createdAt: Date.now() - 1000 },
  ],
};

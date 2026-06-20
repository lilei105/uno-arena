import type { Card, CardColor } from '../model/Card';
import type { AILevel } from '../model/Player';
import type { GameState } from '../model/GameState';
import { wouldBePlayableAfter } from './rules';
import { nextPlayerIndex, normalizePlayerIndex } from './turn';

const SUIT_COLORS: CardColor[] = ['red', 'yellow', 'green', 'blue'];
const ATTACK_KINDS = ['skip', 'reverse', 'draw-two', 'wild-draw-four'] as const;
const isAttack = (kind: Card['kind']) => (ATTACK_KINDS as readonly string[]).includes(kind);

export function countColors(cards: Card[]): Record<CardColor, number> {
  const counts: Record<CardColor, number> = { red: 0, yellow: 0, green: 0, blue: 0, wild: 0 };
  for (const card of cards) counts[card.color] += 1;
  return counts;
}

/** 手牌中数量最多的颜色；平局取 red（对齐 master 的 reduce 初值）。 */
export function bestColorForCards(cards: Card[]): CardColor {
  const counts = countColors(cards);
  return SUIT_COLORS.reduce<CardColor>((best, color) => (counts[color] > counts[best] ? color : best), 'red');
}

export function getAiUnoCallChance(level: AILevel): number {
  if (level === 'easy') return 0.58;
  if (level === 'hard') return 0.92;
  return 0.76;
}

export function getAiChallengeChance(level: AILevel): number {
  if (level === 'easy') return 0.38;
  if (level === 'hard') return 0.86;
  return 0.64;
}

function getPlayerLevel(state: GameState, playerIndex: number): AILevel {
  return state.players[playerIndex].aiLevel ?? state.aiLevel;
}

/** AI 选牌：easy=随机，normal=启发式打分，hard=多因子前瞻。 */
export function chooseAiCard(state: GameState, playerIndex: number, playable: Card[]): Card {
  const level = getPlayerLevel(state, playerIndex);
  if (level === 'easy') return playable[Math.floor(Math.random() * playable.length)];
  if (level === 'hard') return chooseHardAiCard(state, playerIndex, playable);
  return chooseNormalAiCard(state, playerIndex, playable);
}

/** AI 选色：手牌中数量最多的颜色。 */
export function chooseAiColor(state: GameState, playerIndex: number): CardColor {
  return bestColorForCards(state.players[playerIndex].hand);
}

function chooseNormalAiCard(state: GameState, playerIndex: number, playable: Card[]): Card {
  const player = state.players[playerIndex];
  const next = state.players[nextPlayerIndex(state, playerIndex)];
  const colorCounts = countColors(player.hand);

  const scored = playable.map((card) => {
    let score = 0;
    if (card.color !== 'wild') score += colorCounts[card.color] * 2;
    if (next.hand.length <= 2 && isAttack(card.kind)) score += 12;
    if (card.kind === 'draw-two') score += 6;
    if (card.kind === 'skip' || card.kind === 'reverse') score += 4;
    if (card.kind === 'wild-draw-four') score += 8;
    if (card.kind === 'wild') score += 3;
    return { card, score };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored[0].card;
}

function chooseHardAiCard(state: GameState, playerIndex: number, playable: Card[]): Card {
  const player = state.players[playerIndex];
  const playerCount = state.players.length;
  const twoPlayers = playerCount === 2;
  const next = state.players[normalizePlayerIndex(playerIndex + state.direction, playerCount)];
  const previous = state.players[normalizePlayerIndex(playerIndex - state.direction, playerCount)];
  const colorCounts = countColors(player.hand);
  const tableThreat = Math.min(
    ...state.players.filter((item) => item !== player).map((item) => item.hand.length),
  );

  const scored = playable.map((card) => {
    let score = 0;
    const remaining = player.hand.filter((item) => item.id !== card.id);
    const chosenColor =
      card.kind === 'wild' || card.kind === 'wild-draw-four' ? bestColorForCards(remaining) : card.color;
    const futurePlayable = remaining.filter((item) => wouldBePlayableAfter(item, card, chosenColor)).length;
    const remainingColors = countColors(remaining);
    const dominantColorCount = Math.max(...SUIT_COLORS.map((color) => remainingColors[color]));

    score += futurePlayable * 5;
    score += dominantColorCount * 2;
    score -= remaining.length * 0.35;

    if (card.color !== 'wild') {
      if (colorCounts[card.color] >= 3) score += 5;
      else if (colorCounts[card.color] === 1) score -= 2;
    }

    // 下家威胁（≤2 张）
    if (next.hand.length <= 2) {
      if (card.kind === 'skip') score += 20;
      else if (card.kind === 'reverse') score += twoPlayers ? 20 : 13;
      else if (card.kind === 'draw-two') score += 24;
      else if (card.kind === 'wild-draw-four') score += 28;
      else if (card.kind === 'number') score -= 8;
    }

    // 上家威胁：reverse 会把危险玩家拉近
    if (previous.hand.length <= 2 && card.kind === 'reverse' && !twoPlayers) score -= 10;

    // 全桌威胁
    if (tableThreat <= 2 && isAttack(card.kind)) score += 8;

    // 末期囤 wild / 死路惩罚
    if (remaining.length <= 2) {
      if (card.kind === 'wild' || card.kind === 'wild-draw-four') score += 10;
      if (futurePlayable === 0 && remaining.length > 0) score -= 16;
    } else {
      // 非末期别浪费 wild
      if (card.kind === 'wild') score -= 6;
      if (card.kind === 'wild-draw-four') score += next.hand.length <= 2 ? 0 : -8;
    }

    // 基础动作分
    if (card.kind === 'draw-two') score += 8;
    else if (card.kind === 'skip') score += 5;
    else if (card.kind === 'reverse') score += twoPlayers ? 8 : 3;
    else if (card.kind === 'wild-draw-four') score += 10;

    score += Math.random() * 0.8; // 抖动打破平局
    return { card, score };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored[0].card;
}

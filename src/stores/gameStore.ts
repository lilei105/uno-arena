import { create } from 'zustand';
import type { Card, CardColor } from '../game/core/model/Card';
import type { GameLogEntry, GameLogEvent, GameState } from '../game/core/model/GameState';
import { createInitialGameState, type NewGameConfig } from '../game/core/engine/gameFactory';
import { canPlay, playableCards } from '../game/core/engine/rules';
import { drawCards } from '../game/core/engine/draw';
import { applyCardEffect } from '../game/core/engine/effects';
import { advanceTurn } from '../game/core/engine/turn';
import { checkWin } from '../game/core/engine/win';
import { chooseAiCard, chooseAiColor, getAiUnoCallChance, getAiChallengeChance } from '../game/core/engine/ai';
import { createId } from '../game/core/engine/ids';
import { t, tm } from '../i18n/i18nStore';
import { playAudio, setupAudioGesture } from '../game/audio/audio';
import { startRunner, stopRunner } from '../game/core/runner/gameRunner';

const WILD_KINDS = new Set(['wild', 'wild-draw-four']);
const isWild = (kind: Card['kind']) => WILD_KINDS.has(kind);
const MAX_LOGS = 60;

function appendLog(state: GameState, playerId: string, event: GameLogEvent): GameState {
  const entry: GameLogEntry = { id: createId(), playerId, event, createdAt: Date.now() };
  const logs = [...state.logs, entry];
  return { ...state, logs: logs.slice(-MAX_LOGS) };
}

function logPlay(state: GameState, playerIndex: number, card: Card): GameState {
  const player = state.players[playerIndex];
  const event: GameLogEvent =
    card.kind === 'number'
      ? { kind: 'played-number', color: card.color, value: card.value ?? 0 }
      : { kind: 'played-action', cardKind: card.kind, chosenColor: isWild(card.kind) ? state.currentColor : undefined };
  return appendLog(state, player.id, event);
}

function commitCardToTable(state: GameState, playerIndex: number, card: Card): GameState {
  const players = state.players.map((player, index) =>
    index === playerIndex ? { ...player, hand: player.hand.filter((c) => c.id !== card.id) } : player,
  );
  const currentColor = isWild(card.kind) ? state.currentColor : card.color;
  return { ...state, players, discardPile: [...state.discardPile, card], currentColor };
}

function nextPhaseFor(state: GameState): GameState['phase'] {
  return state.currentPlayerIndex === 0 && !state.spectatorMode ? 'awaiting-input' : 'ai-thinking';
}

function randomAiChallengerId(state: GameState): string {
  const ais = state.players.filter((player) => player.type === 'ai');
  if (ais.length === 0) return 'ai';
  return ais[Math.floor(Math.random() * ais.length)].id;
}

export interface GameStore {
  game: GameState;
  screen: 'start' | 'game';
  message: string;
  lastConfig: NewGameConfig | undefined;
  newGame: (config: NewGameConfig) => void;
  backToStart: () => void;
  playCard: (cardId: string) => void;
  chooseColor: (color: CardColor) => void;
  drawCard: () => void;
  passTurn: () => void;
  applyAiMove: () => void;
  callUno: () => void;
  challengeUno: () => void;
  resolvePendingUno: (outcome: 'auto' | 'challenge' | 'timeout') => void;
  toggleSound: () => void;
  togglePause: () => void;
  selectCard: (cardId?: string) => void;
}

export const useGameStore = create<GameStore>((set, get) => {
  /** 结算效果 + 推进回合 + 设下一 phase（颜色与 UNO 已由调用方处理）。 */
  function finishPlay(state: GameState, playerIndex: number, card: Card) {
    const effect = applyCardEffect(state, card);
    if (effect.cue === 'reverse') playAudio('reverse', state.soundEnabled);
    else if (effect.cue === 'skip') playAudio('skip', state.soundEnabled);
    else if (effect.cue === 'draw_two') playAudio('draw-two', state.soundEnabled);
    else if (effect.cue === 'draw_four') playAudio('draw-four', state.soundEnabled);
    const logged = logPlay(effect.state, playerIndex, card);
    const advanced = advanceTurn(logged, effect.skipNext ? 2 : 1);
    const phase = nextPhaseFor(advanced);
    set({
      game: { ...advanced, phase, pendingUno: null },
      message: phase === 'awaiting-input' ? t('msg.yourTurn') : get().message,
    });
  }

  function finishRound(state: GameState, winnerIndex: number) {
    const winner = state.players[winnerIndex];
    playAudio(winnerIndex === 0 ? 'win' : 'lose', state.soundEnabled);
    const logged = appendLog(state, winner.id, { kind: 'round-won', winnerId: winner.id });
    set({
      game: { ...logged, phase: 'round-over', lastWinnerId: winner.id, pendingUno: null },
      message: winnerIndex === 0 ? t('result.win') : t('result.lose'),
    });
  }

  /**
   * UNO 门：在出牌提交、胜利判定、选色之后、效果结算之前调用。
   * 根据剩牌与谁出牌决定：直接继续 / 进入 uno-resolving / 进入 pending-uno-challenge。
   */
  function gateUno(state: GameState, playerIndex: number, card: Card) {
    const player = state.players[playerIndex];
    if (!state.unoPenalty || player.hand.length !== 1) {
      finishPlay(state, playerIndex, card);
      return;
    }
    const isHumanTurn = playerIndex === 0 && !state.spectatorMode;

    if (isHumanTurn) {
      if (state.playerSaidUno) {
        const s = appendLog(state, player.id, { kind: 'uno-called', offenderId: player.id });
        finishPlay(s, playerIndex, card);
        return;
      }
      // 人类忘喊 → 延迟后掷 AI 挑战概率
      set({
        game: { ...state, phase: 'uno-resolving', pendingUno: { offenderId: player.id, kind: 'human-forgot' } },
        message: t('msg.unoForgot'),
      });
      return;
    }

    // AI 出牌剩 1 张
    const level = player.aiLevel ?? state.aiLevel;
    if (Math.random() < getAiUnoCallChance(level)) {
      // AI 喊了 UNO（无罚牌，日志记录）
      const s = appendLog(state, player.id, { kind: 'uno-called', offenderId: player.id });
      playAudio('ai-uno', state.soundEnabled);
      finishPlay(s, playerIndex, card);
      return;
    }
    // AI 忘喊 → 人类挑战窗口
    playAudio('challenge-prompt', state.soundEnabled);
    set({
      game: { ...state, phase: 'pending-uno-challenge', pendingUno: { offenderId: player.id, kind: 'ai-forgot' } },
      message: tm('msg.challengePrompt', { name: player.name }),
    });
  }

  function applyUnoPenalty(state: GameState, offenderIndex: number): GameState {
    return drawCards(state, offenderIndex, 2).state;
  }

  /** 由 runner（延迟/超时）或 challengeUno（人类挑战）调用，收尾 UNO 时刻并继续回合。 */
  function resolvePendingUno(outcome: 'auto' | 'challenge' | 'timeout') {
    const game = get().game;
    const pending = game.pendingUno;
    if (!pending) return;
    const offenderIndex = game.players.findIndex((player) => player.id === pending.offenderId);
    if (offenderIndex < 0) return;
    const card = game.discardPile[game.discardPile.length - 1];
    let s: GameState = { ...game, pendingUno: null };
    let message = get().message;

    if (pending.kind === 'human-forgot') {
      // 人类忘喊：掷 AI 挑战概率（违例者是人类自己）
      const challengerId = randomAiChallengerId(s);
      if (Math.random() < getAiChallengeChance(s.aiLevel)) {
        s = applyUnoPenalty(s, offenderIndex);
        s = appendLog(s, pending.offenderId, { kind: 'uno-penalty', offenderId: pending.offenderId, challengerId });
        message = tm('msg.challengeSuccess', { name: t('you') });
        playAudio('penalty', s.soundEnabled);
      } else {
        s = appendLog(s, pending.offenderId, { kind: 'challenge-missed', offenderId: pending.offenderId });
        message = tm('msg.challengeMissed', { name: t('you') });
        playAudio('challenge-missed', s.soundEnabled);
      }
    } else if (pending.kind === 'ai-forgot') {
      if (outcome === 'challenge') {
        s = applyUnoPenalty(s, offenderIndex);
        s = appendLog(s, pending.offenderId, {
          kind: 'uno-penalty',
          offenderId: pending.offenderId,
          challengerId: s.players[0]?.id ?? 'human',
        });
        message = tm('msg.challengeSuccess', { name: s.players[offenderIndex].name });
        playAudio('challenge-success', s.soundEnabled);
      } else {
        s = appendLog(s, pending.offenderId, { kind: 'challenge-timeout', offenderId: pending.offenderId });
        message = tm('msg.challengeTimeout', { name: s.players[offenderIndex].name });
        playAudio('challenge-timeout', s.soundEnabled);
      }
    }

    set({ game: s, message });
    finishPlay(s, offenderIndex, card);
  }

  /** AI 打一张选定的牌（含自动选色），出牌后过 UNO 门。 */
  function aiPlay(state: GameState, playerIndex: number, card: Card) {
    let s = commitCardToTable(state, playerIndex, card);
    playAudio(card.kind === 'number' ? 'play-number' : 'play-action', s.soundEnabled);
    if (checkWin(s.players[playerIndex])) {
      finishRound(s, playerIndex);
      return;
    }
    if (isWild(card.kind)) {
      const color = chooseAiColor(s, playerIndex);
      s = appendLog({ ...s, currentColor: color }, s.players[playerIndex].id, { kind: 'color-chosen', color });
    }
    gateUno(s, playerIndex, card);
  }

  return {
    game: createInitialGameState({
      aiCount: 3,
      aiLevel: 'normal',
      unoPenalty: true,
      soundEnabled: true,
      spectatorMode: false,
    }),
    screen: 'start',
    message: '',
    lastConfig: undefined,

    newGame(config) {
      const game = createInitialGameState(config);
      stopRunner();
      const phase: GameState['phase'] = config.spectatorMode ? 'ai-thinking' : 'awaiting-input';
      set({
        game: { ...game, phase },
        screen: 'game',
        lastConfig: config,
        message: config.spectatorMode ? t('msg.spectatorStart') : t('msg.yourTurn'),
      });
      startRunner();
      setupAudioGesture();
      playAudio(config.spectatorMode ? 'spectator-start' : 'start', config.soundEnabled);
    },

    backToStart() {
      stopRunner();
      set({ screen: 'start', message: '' });
    },

    playCard(cardId) {
      const game = get().game;
      if (game.phase !== 'awaiting-input' && game.phase !== 'awaiting-pass') return;
      const card = game.players[0].hand.find((c) => c.id === cardId);
      if (!card) return;
      if (!canPlay(game, card)) {
        set({ message: t('msg.invalid') });
        playAudio('invalid', game.soundEnabled);
        return;
      }
      const s = commitCardToTable(game, 0, card);
      playAudio(card.kind === 'number' ? 'play-number' : 'play-action', game.soundEnabled);
      if (checkWin(s.players[0])) {
        finishRound(s, 0);
        return;
      }
      if (isWild(card.kind)) {
        set({ game: { ...s, phase: 'awaiting-color', selectedCardId: card.id }, message: t('color.title') });
        return;
      }
      gateUno(s, 0, card);
    },

    chooseColor(color) {
      const game = get().game;
      if (game.phase !== 'awaiting-color') return;
      const card = game.discardPile[game.discardPile.length - 1];
      const colorEvent =
        color === 'red' ? 'color-red' : color === 'yellow' ? 'color-yellow' : color === 'green' ? 'color-green' : 'color-blue';
      playAudio(colorEvent, game.soundEnabled);
      let s: GameState = { ...game, currentColor: color, selectedCardId: undefined };
      s = appendLog(s, s.players[0].id, { kind: 'color-chosen', color });
      gateUno(s, 0, card);
    },

    drawCard() {
      const game = get().game;
      if (game.phase !== 'awaiting-input' || game.playerHasDrawn) return;
      playAudio('draw', game.soundEnabled);
      const { state: s2, drawn } = drawCards(game, 0, 1);
      const s = appendLog({ ...s2, playerHasDrawn: true }, game.players[0].id, { kind: 'drew', amount: 1 });
      const drawnCard = drawn[0];
      if (canPlay(s, drawnCard)) {
        set({ game: { ...s, phase: 'awaiting-pass' }, message: t('msg.drewPlayable') });
      } else {
        const advanced = advanceTurn(s, 1);
        const phase = nextPhaseFor(advanced);
        set({
          game: { ...advanced, phase },
          message: phase === 'awaiting-input' ? t('msg.yourTurn') : t('msg.drewUnplayable'),
        });
      }
    },

    passTurn() {
      const game = get().game;
      if (game.phase !== 'awaiting-pass') return;
      const advanced = advanceTurn(game, 1);
      const phase = nextPhaseFor(advanced);
      set({ game: { ...advanced, phase }, message: phase === 'awaiting-input' ? t('msg.yourTurn') : get().message });
    },

    applyAiMove() {
      const game = get().game;
      if (game.phase !== 'ai-thinking') return;
      const idx = game.currentPlayerIndex;
      const playable = playableCards(game, idx);
      if (playable.length === 0) {
        const { state: s2, drawn } = drawCards(game, idx, 1);
        const s = appendLog(s2, game.players[idx].id, { kind: 'drew', amount: 1 });
        const drawnCard = drawn[0];
        if (canPlay(s, drawnCard)) {
          aiPlay(s, idx, drawnCard);
        } else {
          const advanced = advanceTurn(s, 1);
          const phase = nextPhaseFor(advanced);
          set({
            game: { ...advanced, phase },
            message: phase === 'awaiting-input' ? t('msg.yourTurn') : get().message,
          });
        }
        return;
      }
      const card = chooseAiCard(game, idx, playable);
      aiPlay(game, idx, card);
    },

    callUno() {
      const game = get().game;
      const human = game.players[0];
      if (!human || game.currentPlayerIndex !== 0 || human.hand.length !== 2 || game.playerSaidUno) return;
      playAudio('player-uno', game.soundEnabled);
      set({ game: { ...game, playerSaidUno: true }, message: t('msg.unoCalled') });
    },

    challengeUno() {
      const game = get().game;
      if (game.phase !== 'pending-uno-challenge' || !game.pendingUno) return;
      // 不需要 stopRunner：resolvePendingUno → finishPlay 改 phase 会触发 runner.clearAll 清掉窗口 timer
      resolvePendingUno('challenge');
    },

    resolvePendingUno(outcome) {
      resolvePendingUno(outcome);
    },

    toggleSound() {
      const game = get().game;
      const enabling = !game.soundEnabled;
      set({ game: { ...game, soundEnabled: enabling } });
      if (enabling) {
        setupAudioGesture();
        playAudio('toggle-on', true);
      }
    },

    togglePause() {
      const game = get().game;
      if (game.phase === 'paused') {
        set({ game: { ...game, phase: nextPhaseFor(game) } });
        startRunner();
      } else if (game.phase !== 'round-over' && game.phase !== 'idle') {
        stopRunner();
        set({ game: { ...game, phase: 'paused' } });
      }
    },

    selectCard(cardId) {
      const game = get().game;
      set({
        game: { ...game, selectedCardId: game.selectedCardId === cardId ? undefined : cardId },
      });
    },
  };
});

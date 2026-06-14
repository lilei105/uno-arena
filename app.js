const COLORS = ["red", "yellow", "green", "blue"];
const COLOR_NAMES = {
  red: "红色",
  yellow: "黄色",
  green: "绿色",
  blue: "蓝色",
};

const ACTION_LABELS = {
  skip: "跳过",
  reverse: "反转",
  draw2: "+2",
  wild: "变色",
  wild4: "+4",
};

const VOICE_LINES = {
  start: ["开桌！牌已经发好，准备开秀。", "欢迎来到 UNO 牌桌，第一回合开始！"],
  yourTurn: ["到你啦，打出节奏！", "你的回合，牌桌交给你。", "轮到你了，来一手漂亮的。"],
  uno: ["UNO！最后一张，稳住！", "漂亮，UNO！全场注意。"],
  penalty: ["哎呀，忘喊 UNO，罚抽两张。", "慢了一拍，UNO 惩罚来了。"],
  draw: ["抽一张，看看手气。", "摸牌！希望是救星。"],
  win: ["你赢了！这把收得漂亮。", "胜利！这手牌打得真利落。"],
  lose: ["AI 先出完了。下一局把场子找回来。", "这局 AI 偷走了胜利，再来一把。"],
};

const AI_NAMES = [
  "闪电阿洛",
  "蓝莓队长",
  "反转大师",
  "摸牌小王",
  "跳过侠",
  "红桃阿七",
  "绿光玩家",
  "黄牌博士",
  "乌诺猎手",
  "牌桌小风",
  "加四先生",
  "霓虹莉莉",
];

const AI_UNO_CALL_CHANCE = 0.76;
const AI_CHALLENGE_CHANCE = 0.64;
const HUMAN_CHALLENGE_WINDOW_MS = 3200;
const AI_LEVELS = ["easy", "normal", "hard"];
const AI_LEVEL_NAMES = {
  easy: "简单",
  normal: "普通",
  hard: "困难",
};

const state = {
  players: [],
  deck: [],
  discard: [],
  currentColor: "red",
  currentPlayer: 0,
  direction: 1,
  gameOver: false,
  playerSaidUno: false,
  playerHasDrawn: false,
  aiLevel: "normal",
  unoPenalty: true,
  soundEnabled: true,
  spectatorMode: false,
  lastVoiceAt: 0,
  unoPrompted: false,
  pendingUnoChallenge: null,
};

const startScreen = document.querySelector("#start-screen");
const gameScreen = document.querySelector("#game-screen");
const settingsForm = document.querySelector("#game-settings");
const settingsDialog = document.querySelector("#settings-dialog");
const openSettingsButton = document.querySelector("#open-settings");
const aiCountInput = document.querySelector("#ai-count");
const aiLevelInput = document.querySelector("#ai-level");
const unoPenaltyInput = document.querySelector("#uno-penalty");
const soundEnabledInput = document.querySelector("#sound-enabled");
const spectatorModeInput = document.querySelector("#spectator-mode");
const opponentRing = document.querySelector("#opponent-ring");
const turnTrackEl = document.querySelector("#turn-track");
const playerHandEl = document.querySelector("#player-hand");
const currentCardEl = document.querySelector("#current-card");
const currentColorEl = document.querySelector("#current-color");
const turnLabelEl = document.querySelector("#turn-label");
const directionLabelEl = document.querySelector("#direction-label");
const messageEl = document.querySelector("#message");
const deckCountEl = document.querySelector("#deck-count");
const playerCountEl = document.querySelector("#player-count");
const drawButton = document.querySelector("#draw-button");
const drawPile = document.querySelector("#draw-pile");
const passButton = document.querySelector("#pass-button");
const unoButton = document.querySelector("#uno-button");
const challengeButton = document.querySelector("#challenge-button");
const restartButton = document.querySelector("#restart-button");
const soundToggle = document.querySelector("#sound-toggle");
const effectLayer = document.querySelector("#effect-layer");
const colorDialog = document.querySelector("#color-dialog");
const resultDialog = document.querySelector("#result-dialog");
const resultTitle = document.querySelector("#result-title");
const resultText = document.querySelector("#result-text");
const resultRestart = document.querySelector("#result-restart");

const sound = {
  context: null,
  master: null,
};

settingsForm.addEventListener("submit", (event) => {
  event.preventDefault();
  startGame(
    Number(aiCountInput.value),
    aiLevelInput.value,
    unoPenaltyInput.checked,
    soundEnabledInput.checked,
    spectatorModeInput.checked,
  );
});

openSettingsButton.addEventListener("click", () => settingsDialog.showModal());
drawButton.addEventListener("click", () => drawForHuman());
drawPile.addEventListener("click", () => drawForHuman());
passButton.addEventListener("click", () => endHumanTurn());
restartButton.addEventListener("click", () => showStart());
resultRestart.addEventListener("click", () => showStart());
challengeButton.addEventListener("click", () => challengeUno());

unoButton.addEventListener("click", () => {
  playSound("uno");
  speak(pickLine("uno"), { force: true });
  state.playerSaidUno = true;
  setMessage("UNO! 已喊出，稳住这最后一张。");
  render();
});

soundToggle.addEventListener("click", () => {
  state.soundEnabled = !state.soundEnabled;
  if (state.soundEnabled) {
    setupAudio();
    playSound("toggle");
    speak("声音开了，继续开打。", { force: true });
  } else {
    window.speechSynthesis?.cancel();
  }
  render();
});

function setupAudio() {
  if (sound.context) {
    sound.context.resume();
    return;
  }
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  sound.context = new AudioContext();
  sound.master = sound.context.createGain();
  sound.master.gain.value = 0.28;
  sound.master.connect(sound.context.destination);
}

function playSound(name) {
  if (!state.soundEnabled) return;
  setupAudio();
  if (!sound.context || !sound.master) return;

  const now = sound.context.currentTime;
  const recipes = {
    start: () => {
      playNoise(now, 0.2, 900, 0.05);
      playTone(392, now + 0.04, 0.08, "triangle", 0.07);
      playTone(523.25, now + 0.13, 0.1, "triangle", 0.08);
      playTone(783.99, now + 0.24, 0.18, "triangle", 0.1);
    },
    play: () => {
      playTone(420, now, 0.04, "square", 0.045);
      playTone(810, now + 0.035, 0.08, "triangle", 0.08);
    },
    draw: () => {
      playNoise(now, 0.18, 520, 0.07);
      playTone(170, now + 0.03, 0.09, "sine", 0.045);
    },
    action: () => {
      playTone(270, now, 0.08, "sawtooth", 0.055);
      playTone(520, now + 0.07, 0.1, "sawtooth", 0.055);
      playTone(760, now + 0.15, 0.11, "triangle", 0.07);
    },
    color: () => {
      playTone(690, now, 0.06, "triangle", 0.06);
      playTone(980, now + 0.07, 0.11, "triangle", 0.08);
    },
    uno: () => {
      playTone(587.33, now, 0.08, "triangle", 0.08);
      playTone(880, now + 0.08, 0.16, "triangle", 0.11);
      playTone(1174.66, now + 0.2, 0.18, "triangle", 0.09);
    },
    penalty: () => {
      playTone(150, now, 0.17, "sawtooth", 0.09);
      playTone(95, now + 0.12, 0.22, "sawtooth", 0.08);
    },
    turn: () => playTone(540, now, 0.09, "sine", 0.055),
    win: () => {
      [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
        playTone(frequency, now + index * 0.1, 0.16, "triangle", 0.09);
      });
    },
    lose: () => {
      playTone(330, now, 0.12, "sine", 0.07);
      playTone(220, now + 0.11, 0.18, "sine", 0.07);
    },
    toggle: () => playTone(740, now, 0.08, "triangle", 0.06),
    invalid: () => playTone(120, now, 0.1, "square", 0.04),
  };

  recipes[name]?.();
}

function speak(text, options = {}) {
  if (!state.soundEnabled || !("speechSynthesis" in window)) return;
  const { force = false, minGap = 520 } = options;
  const now = performance.now();
  if (!force && now - state.lastVoiceAt < minGap) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "zh-CN";
  utterance.rate = 1.38;
  utterance.pitch = 1.22;
  utterance.volume = 0.92;
  utterance.voice = pickVoice();
  state.lastVoiceAt = now;
  window.speechSynthesis.speak(utterance);
}

function pickVoice() {
  const voices = window.speechSynthesis?.getVoices?.() || [];
  return (
    voices.find((voice) => voice.lang === "zh-CN" && /female|xiaoxiao|xiaoyi|huihui|hanhan/i.test(voice.name)) ||
    voices.find((voice) => voice.lang.startsWith("zh")) ||
    null
  );
}

function pickLine(key) {
  const lines = VOICE_LINES[key];
  if (Array.isArray(lines)) return lines[Math.floor(Math.random() * lines.length)];
  return lines;
}

function playTone(frequency, start, duration, type = "sine", volume = 0.08) {
  const oscillator = sound.context.createOscillator();
  const gain = sound.context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(sound.master);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

function playNoise(start, duration, filterFrequency, volume = 0.05) {
  const sampleRate = sound.context.sampleRate;
  const buffer = sound.context.createBuffer(1, sampleRate * duration, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  const source = sound.context.createBufferSource();
  const filter = sound.context.createBiquadFilter();
  const gain = sound.context.createGain();
  filter.type = "bandpass";
  filter.frequency.value = filterFrequency;
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.buffer = buffer;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(sound.master);
  source.start(start);
}

function startGame(aiCount, aiLevel, unoPenalty, soundEnabled, spectatorMode = false) {
  const aiNames = shuffle(AI_NAMES).slice(0, aiCount);
  state.players = [
    { name: spectatorMode ? "你 · 困难AI" : "你", hand: [], isHuman: true, aiLevel: "hard" },
    ...Array.from({ length: aiCount }, (_, index) => ({
      name: aiNames[index] || `AI ${index + 1}`,
      hand: [],
      isHuman: false,
      aiLevel: spectatorMode ? randomAiLevel() : aiLevel,
    })),
  ];
  state.deck = shuffle(createDeck());
  state.discard = [];
  state.currentPlayer = 0;
  state.direction = 1;
  state.gameOver = false;
  state.playerSaidUno = false;
  state.playerHasDrawn = false;
  state.unoPrompted = false;
  clearPendingUnoChallenge(false);
  state.aiLevel = aiLevel;
  state.unoPenalty = unoPenalty;
  state.soundEnabled = soundEnabled;
  state.spectatorMode = spectatorMode;

  if (state.soundEnabled) setupAudio();

  for (let i = 0; i < 7; i += 1) {
    state.players.forEach((player) => player.hand.push(drawCard()));
  }

  let firstCard = drawCard();
  while (["wild", "wild4", "draw2"].includes(firstCard.type)) {
    state.deck.unshift(firstCard);
    state.deck = shuffle(state.deck);
    firstCard = drawCard();
  }

  state.discard.push(firstCard);
  state.currentColor = firstCard.color;
  startScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");
  setMessage("你的回合，选择一张可出的牌。");
  playSound("start");
  speak(spectatorMode ? "观战模式启动，整桌 AI 自动开打。" : pickLine("start"), { force: true });
  render();
  if (state.spectatorMode) {
    window.setTimeout(playAiTurn, 850);
  }
}

function showStart() {
  window.speechSynthesis?.cancel();
  clearPendingUnoChallenge();
  resultDialog.close();
  gameScreen.classList.add("hidden");
  startScreen.classList.remove("hidden");
}

function createDeck() {
  const deck = [];
  COLORS.forEach((color) => {
    deck.push(createCard(color, "number", 0));
    for (let value = 1; value <= 9; value += 1) {
      deck.push(createCard(color, "number", value), createCard(color, "number", value));
    }
    ["skip", "reverse", "draw2"].forEach((type) => {
      deck.push(createCard(color, type), createCard(color, type));
    });
  });
  for (let i = 0; i < 4; i += 1) {
    deck.push(createCard(null, "wild"), createCard(null, "wild4"));
  }
  return deck;
}

function createCard(color, type, value = null) {
  return {
    id: createId(),
    color,
    type,
    value,
  };
}

function createId() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function shuffle(cards) {
  const copy = [...cards];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function drawCard() {
  if (state.deck.length === 0) recycleDiscardPile();
  return state.deck.pop() || createCard(COLORS[Math.floor(Math.random() * COLORS.length)], "number", 0);
}

function recycleDiscardPile() {
  const topCard = state.discard.pop();
  state.deck = shuffle(state.discard);
  state.discard = [topCard];
}

function getTopCard() {
  return state.discard[state.discard.length - 1];
}

function canPlay(card) {
  const topCard = getTopCard();
  if (card.type === "wild" || card.type === "wild4") return true;
  if (card.color === state.currentColor) return true;
  if (card.type === "number" && topCard.type === "number" && card.value === topCard.value) return true;
  return card.type !== "number" && card.type === topCard.type;
}

function playHumanCard(cardId) {
  if (state.currentPlayer !== 0 || state.gameOver) return;
  const player = state.players[0];
  const cardIndex = player.hand.findIndex((card) => card.id === cardId);
  if (cardIndex < 0) return;

  const card = player.hand[cardIndex];
  if (!canPlay(card)) {
    playSound("invalid");
    setMessage("这张牌现在不能出。");
    return;
  }

  player.hand.splice(cardIndex, 1);
  animatePlay(card, 0);
  playSound(card.type === "number" ? "play" : "action");
  playCard(card, player, shouldApplyUnoPenalty(player));
}

function playCard(card, player, applyUnoPenalty = false) {
  state.discard.push(card);
  if (card.color) state.currentColor = card.color;

  if (player.hand.length === 0) {
    finishGame(player);
    return;
  }

  if (card.type === "wild" || card.type === "wild4") {
    if (player.isHuman && !state.spectatorMode) {
      askHumanColor(card, applyUnoPenalty);
      return;
    }
    state.currentColor = chooseAiColor(player);
    speak(`${player.name} 改成 ${COLOR_NAMES[state.currentColor]}。`, { minGap: 650 });
  }

  handleUnoMoment(player, card, applyUnoPenalty, () => applyCardEffect(card, false));
}

function shouldApplyUnoPenalty(player) {
  return state.unoPenalty && player.isHuman && player.hand.length === 1 && !state.playerSaidUno;
}

function handleUnoMoment(player, card, humanForgotUno, continueGame) {
  const playerIndex = state.players.indexOf(player);
  if (!state.unoPenalty || player.hand.length !== 1) {
    continueGame();
    return;
  }

  if (player.isHuman && state.spectatorMode) {
    if (Math.random() < getAiUnoCallChance(player)) {
      playSound("uno");
      setMessage("你的困难 AI 喊了 UNO！");
      speak("你的 AI 喊了 UNO。", { minGap: 420 });
      render();
      window.setTimeout(continueGame, 520);
      return;
    }

    setMessage("你的困难 AI 忘喊 UNO，对手正在判断是否挑战。");
    render();
    window.setTimeout(() => {
      if (Math.random() < getAiChallengeChance(randomAiPlayer())) {
        const challenger = randomAiPlayer();
        applyUnoPenaltyTo(playerIndex);
        setMessage(`${challenger.name} 挑战成功！你的 AI 罚抽 2 张。`);
        speak(`${challenger.name} 抓到了，你的 AI 罚抽两张。`, { force: true });
      } else {
        setMessage("对手没抓住，你的 AI 逃过 UNO 惩罚。");
      }
      render();
      window.setTimeout(continueGame, 620);
    }, 900);
    return;
  }

  if (player.isHuman) {
    if (!humanForgotUno) {
      playSound("uno");
      speak("你喊了 UNO，稳！", { force: true });
      continueGame();
      return;
    }

    setMessage("你忘记喊 UNO！AI 正在盯着你的手牌。");
    render();
    window.setTimeout(() => {
      if (Math.random() < getAiChallengeChance()) {
        const challenger = randomAiPlayer();
        applyUnoPenaltyTo(playerIndex);
        setMessage(`${challenger.name} 挑战成功！你罚抽 2 张。`);
        speak(`${challenger.name} 抓到了！罚抽两张。`, { force: true });
      } else {
        setMessage("AI 没反应过来，你侥幸逃过 UNO 惩罚。");
        speak("AI 慢了一拍，你逃过一劫。", { force: true });
      }
      render();
      window.setTimeout(continueGame, 620);
    }, 1100);
    return;
  }

  const callChance = getAiUnoCallChance();
  if (Math.random() < callChance) {
    playSound("uno");
    setMessage(`${player.name} 喊了 UNO！`);
    speak(`${player.name}，UNO！`, { minGap: 420 });
    render();
    window.setTimeout(continueGame, 520);
    return;
  }

  const timeoutId = window.setTimeout(() => {
    if (!state.pendingUnoChallenge || state.pendingUnoChallenge.playerIndex !== playerIndex) return;
    clearPendingUnoChallenge(false);
    setMessage(`${player.name} 忘喊 UNO，但你没有挑战。`);
    speak("挑战窗口结束。", { minGap: 500 });
    render();
    continueGame();
  }, HUMAN_CHALLENGE_WINDOW_MS);

  state.pendingUnoChallenge = {
    playerIndex,
    continueGame,
    timeoutId,
  };
  setMessage(`${player.name} 只剩 1 张但没喊 UNO！你可以挑战。`);
  playSound("penalty");
  speak(`${player.name} 好像忘喊 UNO 了，快挑战！`, { force: true });
  render();
}

function applyHumanUnoPenalty() {
  state.players[0].hand.push(drawCard(), drawCard());
  playSound("penalty");
  speak(pickLine("penalty"), { force: true });
  return "忘记喊 UNO，罚抽 2 张。";
}

function applyUnoPenaltyTo(playerIndex) {
  const player = state.players[playerIndex];
  player.hand.push(drawCard(), drawCard());
  playSound("penalty");
}

function challengeUno() {
  const pending = state.pendingUnoChallenge;
  if (!pending) return;
  const offender = state.players[pending.playerIndex];
  clearPendingUnoChallenge(false);
  applyUnoPenaltyTo(pending.playerIndex);
  setMessage(`挑战成功！${offender.name} 罚抽 2 张。`);
  speak(`挑战成功！${offender.name} 罚抽两张。`, { force: true });
  render();
  window.setTimeout(pending.continueGame, 620);
}

function clearPendingUnoChallenge(shouldRender = true) {
  if (state.pendingUnoChallenge?.timeoutId) {
    window.clearTimeout(state.pendingUnoChallenge.timeoutId);
  }
  state.pendingUnoChallenge = null;
  if (shouldRender && state.players.length) render();
}

function randomAiPlayer() {
  const aiPlayers = state.players.filter((player) => !player.isHuman);
  return aiPlayers[Math.floor(Math.random() * aiPlayers.length)] || { name: "AI" };
}

function getAiUnoCallChance() {
  const level = getPlayerAiLevel(currentPlayer());
  if (level === "easy") return 0.58;
  if (level === "hard") return 0.92;
  return AI_UNO_CALL_CHANCE;
}

function getAiChallengeChance(player = currentPlayer()) {
  const level = getPlayerAiLevel(player);
  if (level === "easy") return 0.38;
  if (level === "hard") return 0.86;
  return AI_CHALLENGE_CHANCE;
}

function askHumanColor(card, applyUnoPenalty) {
  colorDialog.showModal();
  colorDialog.addEventListener(
    "close",
    () => {
      const selectedColor = colorDialog.returnValue || "red";
      state.currentColor = selectedColor;
      playSound("color");
      speak(`${COLOR_NAMES[selectedColor]}，就这个颜色。`, { force: true });
      handleUnoMoment(state.players[0], card, applyUnoPenalty, () => applyCardEffect(card, false));
    },
    { once: true },
  );
}

function applyCardEffect(card, applyUnoPenalty = false) {
  let skipNext = false;
  let message = `${currentPlayer().name} 打出了 ${cardLabel(card)}。`;

  if (card.type === "reverse") {
    state.direction *= -1;
    if (state.players.length === 2) skipNext = true;
    message = "方向反转。";
    speak("反转！方向变了。", { minGap: 650 });
  }

  if (card.type === "skip") {
    skipNext = true;
    message = "下一位被跳过。";
    speak("跳过！下一位先等等。", { minGap: 650 });
  }

  if (card.type === "draw2" || card.type === "wild4") {
    const target = nextPlayer();
    const count = card.type === "draw2" ? 2 : 4;
    for (let i = 0; i < count; i += 1) target.hand.push(drawCard());
    skipNext = true;
    message = `${target.name} 抽 ${count} 张并跳过。`;
    speak(`${target.name} 吃下 ${count} 张。`, { minGap: 650 });
  }

  if (applyUnoPenalty) message = `${message} ${applyHumanUnoPenalty()}`;

  setMessage(message);
  advanceTurn(skipNext ? 2 : 1);
}

function advanceTurn(steps = 1) {
  state.currentPlayer = normalizePlayerIndex(state.currentPlayer + state.direction * steps);
  state.playerHasDrawn = false;
  if (state.currentPlayer === 0) {
    state.playerSaidUno = false;
    if (state.spectatorMode) {
      setMessage("轮到你的困难 AI 自动决策。");
      render();
      window.setTimeout(playAiTurn, 850);
      return;
    }
    setMessage("轮到你了。");
    playSound("turn");
    speak(pickLine("yourTurn"), { force: true });
    render();
    return;
  }
  render();
  window.setTimeout(playAiTurn, 850);
}

function nextPlayer() {
  return state.players[normalizePlayerIndex(state.currentPlayer + state.direction)];
}

function currentPlayer() {
  return state.players[state.currentPlayer];
}

function normalizePlayerIndex(index) {
  const length = state.players.length;
  return ((index % length) + length) % length;
}

function drawForHuman() {
  if (state.currentPlayer !== 0 || state.gameOver || state.playerHasDrawn) return;
  const card = drawCard();
  state.players[0].hand.push(card);
  state.playerHasDrawn = true;
  animateDraw();
  playSound("draw");
  speak(pickLine("draw"), { force: true });
  if (canPlay(card)) {
    setMessage(`你抽到了 ${cardLabel(card)}，可以打出或结束回合。`);
    passButton.classList.remove("hidden");
  } else {
    setMessage("你抽了一张牌，无法打出。");
    window.setTimeout(() => advanceTurn(), 520);
  }
  render();
}

function endHumanTurn() {
  if (state.currentPlayer !== 0 || !state.playerHasDrawn) return;
  advanceTurn();
}

function playAiTurn() {
  if (state.gameOver || (state.currentPlayer === 0 && !state.spectatorMode)) return;
  const player = currentPlayer();
  const playableCards = player.hand.filter(canPlay);

  if (playableCards.length === 0) {
    const drawnCard = drawCard();
    player.hand.push(drawnCard);
    animateDraw();
    playSound("draw");
    if (canPlay(drawnCard)) {
      setMessage(`${player.name} 抽牌后打出了一张牌。`);
      playAiCard(player, drawnCard);
      return;
    }
    setMessage(`${player.name} 抽了一张牌并结束回合。`);
    render();
    window.setTimeout(() => advanceTurn(), 680);
    return;
  }

  playAiCard(player, chooseAiCard(player, playableCards));
}

function playAiCard(player, card) {
  const cardIndex = player.hand.findIndex((item) => item.id === card.id);
  player.hand.splice(cardIndex, 1);
  animatePlay(card, state.currentPlayer);
  playSound(card.type === "number" ? "play" : "action");
  playCard(card, player);
}

function chooseAiCard(player, playableCards) {
  const level = getPlayerAiLevel(player);
  if (level === "easy") {
    return playableCards[Math.floor(Math.random() * playableCards.length)];
  }

  if (level === "hard") {
    return chooseHardAiCard(player, playableCards);
  }

  return chooseNormalAiCard(player, playableCards);
}

function getPlayerAiLevel(player) {
  return player?.aiLevel || state.aiLevel;
}

function randomAiLevel() {
  return AI_LEVELS[Math.floor(Math.random() * AI_LEVELS.length)];
}

function chooseNormalAiCard(player, playableCards) {
  const next = nextPlayer();
  const colorCounts = countColors(player.hand);
  const scored = playableCards.map((card) => {
    let score = 0;
    if (card.color) score += colorCounts[card.color] * 2;
    if (next.hand.length <= 2 && ["skip", "reverse", "draw2", "wild4"].includes(card.type)) score += 12;
    if (card.type === "draw2") score += 6;
    if (card.type === "skip" || card.type === "reverse") score += 4;
    if (card.type === "wild4") score += 8;
    if (card.type === "wild") score += 3;
    return { card, score };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored[0].card;
}

function chooseHardAiCard(player, playableCards) {
  const playerIndex = state.players.indexOf(player);
  const nextIndex = normalizePlayerIndex(playerIndex + state.direction);
  const next = state.players[nextIndex];
  const previousIndex = normalizePlayerIndex(playerIndex - state.direction);
  const previous = state.players[previousIndex];
  const colorCounts = countColors(player.hand);
  const tableThreat = Math.min(...state.players.filter((item) => item !== player).map((item) => item.hand.length));

  const scored = playableCards.map((card) => {
    const remaining = player.hand.filter((item) => item.id !== card.id);
    const chosenColor = card.type === "wild" || card.type === "wild4" ? bestColorForCards(remaining) : card.color;
    const futurePlayable = remaining.filter((item) => wouldBePlayableAfter(item, card, chosenColor)).length;
    const remainingColors = countColors(remaining);
    const dominantColorCount = Math.max(...COLORS.map((color) => remainingColors[color]));

    let score = 0;
    score += futurePlayable * 5;
    score += dominantColorCount * 2;
    score -= remaining.length * 0.35;

    if (card.color && colorCounts[card.color] >= 3) score += 5;
    if (card.color && colorCounts[card.color] === 1) score -= 2;

    if (next.hand.length <= 2) {
      if (card.type === "skip") score += 20;
      if (card.type === "reverse") score += state.players.length === 2 ? 20 : 13;
      if (card.type === "draw2") score += 24;
      if (card.type === "wild4") score += 28;
      if (card.type === "number") score -= 8;
    }

    if (previous.hand.length <= 2 && card.type === "reverse" && state.players.length > 2) {
      score -= 10;
    }

    if (tableThreat <= 2 && ["draw2", "wild4", "skip", "reverse"].includes(card.type)) {
      score += 8;
    }

    if (remaining.length <= 2) {
      if (card.type === "wild" || card.type === "wild4") score += 10;
      if (futurePlayable === 0 && remaining.length > 0) score -= 16;
    } else {
      if (card.type === "wild") score -= 6;
      if (card.type === "wild4") score -= next.hand.length <= 2 ? 0 : 8;
    }

    if (card.type === "draw2") score += 8;
    if (card.type === "skip") score += 5;
    if (card.type === "reverse") score += state.players.length === 2 ? 8 : 3;
    if (card.type === "wild4") score += 10;

    score += Math.random() * 0.8;
    return { card, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0].card;
}

function wouldBePlayableAfter(candidate, playedCard, chosenColor) {
  if (candidate.type === "wild" || candidate.type === "wild4") return true;
  if (candidate.color === chosenColor) return true;
  if (candidate.type === "number" && playedCard.type === "number" && candidate.value === playedCard.value) return true;
  return candidate.type !== "number" && candidate.type === playedCard.type;
}

function bestColorForCards(cards) {
  const colorCounts = countColors(cards);
  return COLORS.reduce((best, color) => (colorCounts[color] > colorCounts[best] ? color : best), "red");
}

function chooseAiColor(player) {
  return bestColorForCards(player.hand);
}

function countColors(cards) {
  return COLORS.reduce((counts, color) => {
    counts[color] = cards.filter((card) => card.color === color).length;
    return counts;
  }, {});
}

function finishGame(player) {
  state.gameOver = true;
  render();
  playSound(player.isHuman ? "win" : "lose");
  speak(player.isHuman ? pickLine("win") : pickLine("lose"), { force: true });
  resultTitle.textContent = player.isHuman ? "你赢了！" : `${player.name} 获胜`;
  resultText.textContent = player.isHuman
    ? "漂亮，最后一张牌也打出去了。"
    : "这局被 AI 抢先出完了，再来一把很合理。";
  resultDialog.showModal();
}

function animatePlay(card, playerIndex) {
  const flying = document.createElement("span");
  flying.className = "flying-card";
  flying.style.setProperty("--fly-color", card.color ? colorToCss(card.color) : "linear-gradient(135deg, var(--red), var(--yellow), var(--green), var(--blue))");
  const starts = [
    ["50%", "105%"],
  ];
  if (playerIndex > 0) {
    const point = getSeatPoint(playerIndex - 1, state.players.length - 1);
    starts[playerIndex] = [`${point.x}%`, `${point.y}%`];
  }
  const [x, y] = starts[playerIndex] || ["50%", "-6%"];
  flying.style.setProperty("--from-x", x);
  flying.style.setProperty("--from-y", y);
  effectLayer.append(flying);
  flying.addEventListener("animationend", () => flying.remove());
}

function animateDraw() {
  const burst = document.createElement("span");
  burst.className = "draw-burst";
  effectLayer.append(burst);
  burst.addEventListener("animationend", () => burst.remove());
}

function render() {
  renderSeats();
  renderTurnTrack();
  renderPlayerHand();
  renderCard(currentCardEl, getTopCard());
  currentColorEl.textContent = COLOR_NAMES[state.currentColor];
  currentColorEl.style.color = colorToCss(state.currentColor);
  deckCountEl.textContent = state.deck.length;
  playerCountEl.textContent = state.players[0].hand.length;
  turnLabelEl.textContent = state.currentPlayer === 0 ? "你的回合" : `${currentPlayer().name} 的回合`;
  directionLabelEl.textContent = state.direction === 1 ? "顺时针" : "逆时针";
  soundToggle.textContent = state.soundEnabled ? "声音：开" : "声音：关";

  const isHumanTurn = state.currentPlayer === 0 && !state.gameOver && !state.spectatorMode;
  drawButton.disabled = !isHumanTurn || state.playerHasDrawn;
  drawPile.disabled = !isHumanTurn || state.playerHasDrawn;
  passButton.classList.toggle("hidden", !isHumanTurn || !state.playerHasDrawn);
  challengeButton.classList.toggle("hidden", !state.pendingUnoChallenge || state.spectatorMode);
  unoButton.disabled = !isHumanTurn || state.players[0].hand.length !== 2;
  unoButton.classList.toggle("active", isHumanTurn && state.players[0].hand.length === 2 && !state.playerSaidUno);

  if (isHumanTurn && state.players[0].hand.length === 2 && !state.playerSaidUno) {
    if (!state.unoPrompted) {
      state.unoPrompted = true;
      speak("你快要只剩一张了，记得先喊 UNO！", { force: true });
    }
  } else {
    state.unoPrompted = false;
  }
}

function renderSeats() {
  opponentRing.innerHTML = "";
  const opponents = state.players.slice(1);
  state.players.slice(1).forEach((player, offset) => {
    const index = offset + 1;
    const seat = document.createElement("div");
    seat.className = "opponent-seat";
    const point = getSeatPoint(offset, opponents.length);
    seat.style.setProperty("--seat-x", `${point.x}%`);
    seat.style.setProperty("--seat-y", `${point.y}%`);
    const card = document.createElement("article");
    card.className = `opponent-card ${opponents.length > 4 ? "compact" : ""} ${
      state.currentPlayer === index ? "current" : ""
    }`;
    card.innerHTML = `
      <div class="avatar">${player.name.slice(0, 1)}</div>
      <div class="opponent-meta">
        <strong>${player.name}</strong>
        <span class="difficulty-badge ${getPlayerAiLevel(player)}">${AI_LEVEL_NAMES[getPlayerAiLevel(player)]}</span>
        <p class="eyebrow">${player.hand.length} 张牌</p>
      </div>
      <div class="mini-cards" aria-hidden="true"></div>
    `;
    const miniCards = card.querySelector(".mini-cards");
    Array.from({ length: Math.min(player.hand.length, 8) }).forEach((_, miniIndex) => {
      const mini = document.createElement("span");
      mini.className = "mini-card";
      mini.style.setProperty("--mini-rotate", `${-10 + miniIndex * 3}deg`);
      mini.style.setProperty("--mini-y", `${Math.abs(3 - miniIndex) * 0.8}px`);
      miniCards.append(mini);
    });
    seat.append(card);
    opponentRing.append(seat);
  });
}

function getSeatPoint(offset, total) {
  if (total === 1) return { x: 50, y: 9 };
  const start = -105;
  const end = 105;
  const angle = total === 1 ? -90 : start + (offset * (end - start)) / (total - 1);
  const radiusX = total > 4 ? 39 : 43;
  const radiusY = total > 4 ? 40 : 36;
  return {
    x: 50 + Math.sin((angle * Math.PI) / 180) * radiusX,
    y: 50 - Math.cos((angle * Math.PI) / 180) * radiusY,
  };
}

function renderTurnTrack() {
  turnTrackEl.innerHTML = "";
  const order = Array.from({ length: state.players.length }, (_, step) =>
    normalizePlayerIndex(state.currentPlayer + state.direction * step),
  );
  order.forEach((playerIndex, orderIndex) => {
    const chip = document.createElement("span");
    chip.className = `turn-chip ${orderIndex === 0 ? "current" : ""} ${orderIndex === 1 ? "next" : ""}`;
    chip.textContent = state.players[playerIndex].name;
    turnTrackEl.append(chip);
  });
}

function renderPlayerHand() {
  playerHandEl.innerHTML = "";
  state.players[0].hand.forEach((card) => {
    const cardEl = document.createElement("button");
    const isPlayable = canPlay(card) && state.currentPlayer === 0;
    cardEl.type = "button";
    cardEl.className = `uno-card ${card.color || "wild"} ${isPlayable ? "playable" : ""}`;
    cardEl.disabled = state.currentPlayer !== 0 || !canPlay(card) || state.gameOver;
    cardEl.addEventListener("click", () => playHumanCard(card.id));
    renderCard(cardEl, card);
    cardEl.classList.toggle("playable", isPlayable);
    playerHandEl.append(cardEl);
  });
}

function renderCard(element, card) {
  const keep = ["discard-card", "playable"].filter((className) => element.classList.contains(className));
  if (card.type !== "number") keep.push("action-card");
  element.className = `uno-card ${card.color || "wild"} ${keep.join(" ")}`;
  element.innerHTML = `
    <span class="corner">${cardShortLabel(card)}</span>
    <span class="value">${cardShortLabel(card)}</span>
    <span class="corner bottom">${cardShortLabel(card)}</span>
  `;
}

function cardLabel(card) {
  const color = card.color ? `${COLOR_NAMES[card.color]} ` : "";
  return `${color}${cardShortLabel(card)}`;
}

function cardShortLabel(card) {
  return card.type === "number" ? String(card.value) : ACTION_LABELS[card.type];
}

function colorToCss(color) {
  return getComputedStyle(document.documentElement).getPropertyValue(`--${color}`).trim();
}

function setMessage(text) {
  messageEl.textContent = text;
}

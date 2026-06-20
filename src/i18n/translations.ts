import type { AILevel } from '../game/core/model/Player';
import type { CardColor, CardKind } from '../game/core/model/Card';

export type Language = 'zh' | 'en';

/**
 * 结构化 UI 字符串字典。两套语言共用同一组语义 key。
 * 新增字符串时务必同时给 zh / en 两个对象补上同名字段。
 */
export const ui = {
  zh: {
    'title': '色彩对决',
    'brand': '色彩对决',
    'mode': '卡牌对战',
    'toolbar.sound': '声音',
    'toolbar.help': '帮助',
    'toolbar.settings': '设置',
    'toolbar.pause': '暂停',
    // 语言切换按钮显示的是「目标语言」的标签
    'toolbar.langTo': 'EN',
    'controls.draw': '抽牌',
    'controls.play': '出牌',
    'controls.sort': '排序',
    'controls.hint': '提示',
    'sidebar.info': '本局信息',
    'sidebar.round': '回合',
    'sidebar.turn': '当前出牌',
    'banner.turn': '{name} 出牌中',
    'sidebar.deck': '牌堆剩余',
    'sidebar.direction': '方向',
    'sidebar.dirClockwise': '顺时针',
    'sidebar.dirCounter': '逆时针',
    'sidebar.log': '出牌记录',
    'sidebar.status': '对战状态',
    'you': '你',
    'goalTip': '率先出完所有手牌即获胜',
    'phaser.currentColor': '当前颜色',
    'phaser.drawPile': '抽牌堆',
    'phaser.discardPile': '弃牌堆',
    'human.unoBadge': '剩1\n张!',
    'start.title': '色彩对决',
    'start.intro': 'UNO 风格卡牌对战，率先出完手牌即获胜。',
    'start.aiCount': 'AI 对手数量',
    'start.aiLevel': 'AI 难度',
    'start.unoPenalty': 'UNO 罚牌',
    'start.unoPenaltyDesc': '剩 1 张忘喊 UNO 会被罚抽 2 张',
    'start.sound': '音效',
    'start.spectator': '旁观模式',
    'start.spectatorDesc': '你不出牌，看 AI 互打',
    'start.begin': '开始游戏',
    'color.title': '选择颜色',
    'color.red': '红色',
    'color.yellow': '黄色',
    'color.green': '绿色',
    'color.blue': '蓝色',
    'action.uno': 'UNO!',
    'action.challenge': '挑战!',
    'action.pass': '过牌',
    'result.win': '你赢了！',
    'result.lose': '你输了',
    'result.winText': '漂亮，最后一张牌也打出去了。',
    'result.loseText': '这局被 AI 抢先出完了，再来一把。',
    'result.again': '再来一局',
    'msg.yourTurn': '轮到你了',
    'msg.invalid': '这张牌不能出',
    'msg.drewPlayable': '抽到一张能出的牌，出牌或过牌。',
    'msg.drewUnplayable': '抽到的牌不能出，自动过牌。',
    'msg.reversed': '方向反转',
    'msg.skipped': '跳过下家',
    'msg.drawN': '下家抽 {n} 张',
    'msg.unoCalled': 'UNO！已喊出。',
    'msg.aiCalledUno': '{name} 喊了 UNO',
    'msg.unoForgot': '你忘记喊 UNO！AI 正在盯着你的手牌。',
    'msg.challengePrompt': '{name} 只剩 1 张但没喊 UNO，点挑战！',
    'msg.challengeSuccess': '挑战成功！{name} 罚抽 2 张。',
    'msg.challengeMissed': '{name} 忘喊 UNO 但没人挑战。',
    'msg.challengeTimeout': '{name} 忘喊 UNO，但你没有挑战。',
    'msg.spectatorStart': '旁观模式：AI 自己打，你只管看。',
    'settings.title': '设置',
    'settings.sound': '音效',
    'settings.back': '返回主菜单',
    'settings.resume': '继续游戏',
    'paused.title': '已暂停',
    'paused.resume': '继续',
    'help.title': '玩法',
    'help.body': '出与桌面顶牌同色、同数字或同类型的牌；不能出就抽牌。功能牌：跳过 / 反转 / +2 / 万能 / 万能+4。剩 1 张前记得点 UNO，否则可能被罚抽 2 张。率先出完手牌即获胜。',
  },
  en: {
    'title': 'Color Clash',
    'brand': 'COLOR CLASH',
    'mode': 'CARD BATTLE',
    'toolbar.sound': 'Sound',
    'toolbar.help': 'Help',
    'toolbar.settings': 'Settings',
    'toolbar.pause': 'Pause',
    'toolbar.langTo': '中',
    'controls.draw': 'Draw Card',
    'controls.play': 'Play',
    'controls.sort': 'Sort',
    'controls.hint': 'Hint',
    'sidebar.info': 'GAME INFO',
    'sidebar.round': 'ROUND',
    'sidebar.turn': 'CURRENT TURN',
    'banner.turn': "{name}'s turn",
    'sidebar.deck': 'CARDS IN DECK',
    'sidebar.direction': 'DIRECTION',
    'sidebar.dirClockwise': 'CLOCKWISE',
    'sidebar.dirCounter': 'COUNTER',
    'sidebar.log': 'ACTION LOG',
    'sidebar.status': 'MATCH STATUS',
    'you': 'YOU',
    'goalTip': 'Be the first to get rid of all your cards.',
    'phaser.currentColor': 'CURRENT COLOR',
    'phaser.drawPile': 'DRAW PILE',
    'phaser.discardPile': 'DISCARD PILE',
    'human.unoBadge': '1\nCARD!',
    'start.title': 'Color Clash',
    'start.intro': 'UNO-style card battle. Be the first to empty your hand.',
    'start.aiCount': 'AI opponents',
    'start.aiLevel': 'AI difficulty',
    'start.unoPenalty': 'UNO penalty',
    'start.unoPenaltyDesc': 'Forget to call UNO at 1 card → draw 2',
    'start.sound': 'Sound',
    'start.spectator': 'Spectator mode',
    'start.spectatorDesc': "You don't play; watch the AI battle",
    'start.begin': 'Start Game',
    'color.title': 'Choose a color',
    'color.red': 'Red',
    'color.yellow': 'Yellow',
    'color.green': 'Green',
    'color.blue': 'Blue',
    'action.uno': 'UNO!',
    'action.challenge': 'Challenge!',
    'action.pass': 'Pass',
    'result.win': 'You win!',
    'result.lose': 'You lose',
    'result.winText': 'Nice — that last card is gone.',
    'result.loseText': 'The AI emptied first. Rematch?',
    'result.again': 'Play again',
    'msg.yourTurn': 'Your turn',
    'msg.invalid': "You can't play that card",
    'msg.drewPlayable': 'Drew a playable card. Play it or pass.',
    'msg.drewUnplayable': 'Drew an unplayable card. Auto-pass.',
    'msg.reversed': 'Direction reversed',
    'msg.skipped': 'Next player skipped',
    'msg.drawN': 'Next draws {n}',
    'msg.unoCalled': 'UNO! Called.',
    'msg.aiCalledUno': '{name} called UNO',
    'msg.unoForgot': 'You forgot to call UNO! The AI is watching.',
    'msg.challengePrompt': '{name} is at 1 card without UNO — challenge!',
    'msg.challengeSuccess': 'Challenge won! {name} draws 2.',
    'msg.challengeMissed': '{name} forgot UNO but no one challenged.',
    'msg.challengeTimeout': '{name} forgot UNO, but you did not challenge.',
    'msg.spectatorStart': 'Spectator mode: the AI plays itself.',
    'settings.title': 'Settings',
    'settings.sound': 'Sound',
    'settings.back': 'Back to menu',
    'settings.resume': 'Resume',
    'paused.title': 'Paused',
    'paused.resume': 'Resume',
    'help.title': 'How to play',
    'help.body': "Play a card matching the top card's color, number, or type; otherwise draw. Actions: Skip / Reverse / +2 / Wild / Wild +4. Call UNO before your last card or risk a 2-card penalty. First to empty their hand wins.",
  },
} as const;

export type DictKey = keyof typeof ui.zh;

// 卡牌颜色名称（日志 / 文案用）
export const colorNames: Record<Language, Record<CardColor, string>> = {
  zh: { red: '红', yellow: '黄', green: '绿', blue: '蓝', wild: '万能' },
  en: { red: 'red', yellow: 'yellow', green: 'green', blue: 'blue', wild: 'wild' },
};

// 功能牌名称（功能图例 + 日志用）
export const cardKindNames: Record<Language, Record<Exclude<CardKind, 'number'>, string>> = {
  zh: {
    skip: '跳过',
    reverse: '反转',
    'draw-two': '抽两张',
    wild: '万能',
    'wild-draw-four': '万能+4',
  },
  en: {
    skip: 'Skip',
    reverse: 'Reverse',
    'draw-two': 'Draw Two',
    wild: 'Wild',
    'wild-draw-four': 'Wild Draw Four',
  },
};

// AI 难度标签
export const aiLevelNames: Record<Language, Record<AILevel | 'default', string>> = {
  zh: { easy: '简单', normal: '普通', hard: '困难', default: 'AI' },
  en: { easy: 'EASY', normal: 'NORMAL', hard: 'HARD', default: 'AI' },
};

/**
 * 日志句子模板。占位符：{name} {color} {value} {action} {n}
 * 由 i18nStore.formatLog 负责填充。
 */
export const logTemplates: Record<Language, LogTemplate> = {
  zh: {
    playedNumber: '{name} 打出 {color} {value}',
    playedAction: '{name} 打出 {action}',
    drew: '{name} 抽了 {n} 张牌',
    colorChosen: '{name} 选择了 {color}',
    unoCalled: '{name} 喊了 UNO',
    unoPenalty: '{offender} 忘喊 UNO，{challenger} 挑战成功，罚抽 2 张',
    challengeMissed: '{offender} 忘喊 UNO 但没人挑战',
    challengeTimeout: '{offender} 忘喊 UNO，你没有挑战',
    roundWon: '{name} 获胜',
  },
  en: {
    playedNumber: '{name} played {color} {value}',
    playedAction: '{name} played {action}',
    drew: '{name} drew {n} {cards}',
    colorChosen: '{name} chose {color}',
    unoCalled: '{name} called UNO',
    unoPenalty: '{offender} forgot UNO — {challenger} caught it (+2)',
    challengeMissed: '{offender} forgot UNO but got away',
    challengeTimeout: '{offender} forgot UNO — you did not challenge',
    roundWon: '{name} wins',
  },
};

export interface LogTemplate {
  playedNumber: string;
  playedAction: string;
  drew: string;
  colorChosen: string;
  unoCalled: string;
  unoPenalty: string;
  challengeMissed: string;
  challengeTimeout: string;
  roundWon: string;
}

/** 把 {placeholder} 替换成 params 中的值 */
export function interpolate(template: string, params: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(params[key] ?? ''));
}

# UNO 风格单机网页版游戏 UI 详细设计方案

## 1. 设计目标

本方案以已生成的“COLOR CLASH”八人牌桌 UI 稿为视觉目标，实现一款：

- 浏览器运行的单机牌类游戏
- 1 名真人玩家
- 1～7 名 AI 玩家
- PC 浏览器优先
- 平板和手机横屏可用
- 具有完整发牌、抽牌、出牌、功能牌和结算动画
- 整体呈现“2D 画面 + 伪 3D 质感”
- 不使用真正的 3D 模型和 Three.js

推荐技术组合：

```text
React
TypeScript
Phaser
Zustand
Vite
CSS Modules
Vitest
IndexedDB
```

---

## 2. 整体技术边界

整个页面分成两个区域：

```text
浏览器页面
├── React 页面层
│   ├── 首页
│   ├── 新游戏设置
│   ├── 顶部菜单
│   ├── 右侧游戏信息
│   ├── 操作日志
│   ├── 设置弹窗
│   └── 结算弹窗
│
└── Phaser 游戏画布
    ├── 牌桌
    ├── AI 座位
    ├── 玩家手牌
    ├── 抽牌堆
    ├── 弃牌堆
    ├── 回合指示
    ├── 卡牌动画
    └── 游戏特效
```

### 2.1 React 负责什么

React 负责偏网页界面的部分：

- 页面路由
- 开始游戏界面
- AI 数量和难度设置
- 游戏规则设置
- 顶部声音、帮助、设置、暂停按钮
- 右侧游戏信息面板
- 操作日志
- 结算界面
- 确认弹窗
- 本地设置
- 响应式布局

### 2.2 Phaser 负责什么

Phaser 只负责牌桌内部：

- 绿色牌桌背景
- 7 个 AI 玩家座位
- 真人玩家头像区域
- 所有卡牌
- 发牌、抽牌和出牌动画
- 手牌展开和重排
- 当前玩家光效
- 回合方向
- 当前颜色提示
- 功能牌特效
- “剩余一张牌”提示

### 2.3 规则引擎独立

UNO 风格规则不能直接写进 Phaser Scene。

应拆成纯 TypeScript 模块：

```text
game-core/
├── model/
│   ├── Card.ts
│   ├── Player.ts
│   ├── GameState.ts
│   └── GameSettings.ts
├── rules/
│   ├── RuleEngine.ts
│   ├── PlayValidator.ts
│   ├── ActionResolver.ts
│   ├── TurnResolver.ts
│   └── ScoreCalculator.ts
├── commands/
│   ├── DrawCardCommand.ts
│   ├── PlayCardCommand.ts
│   ├── ChooseColorCommand.ts
│   └── CallLastCardCommand.ts
└── ai/
    ├── EasyAI.ts
    ├── NormalAI.ts
    └── HardAI.ts
```

Phaser 不判断一张牌能否打出，只接收规则引擎产生的动作结果并播放动画。

---

## 3. 基础画布设计

### 3.1 设计分辨率

建议使用：

```text
基础逻辑分辨率：1920 × 1080
画面比例：16:9
最低建议显示尺寸：1280 × 720
推荐显示尺寸：1600 × 900 以上
```

若右侧信息栏由 React 独立渲染，Phaser Canvas 可设计为：

```text
1536 × 1080
```

### 3.2 页面区域分配

| 区域 | 坐标范围 | 尺寸 |
|---|---:|---:|
| Phaser 牌桌 | x=0～1535 | 1536 × 1080 |
| 右侧信息栏 | x=1536～1919 | 384 × 1080 |
| 顶部栏 | 全宽 | 高约 90 |
| 底部操作栏 | 牌桌区域底部 | 高约 145 |

页面布局：

```text
┌──────────────────────────────┬──────────┐
│                              │          │
│      Phaser 1536×1080        │ React    │
│                              │ 侧边栏   │
│                              │ 384px    │
└──────────────────────────────┴──────────┘
```

### 3.3 缩放方式

```text
scale mode：FIT
auto center：CENTER_BOTH
保持 16:9
不拉伸
不改变逻辑坐标
空白区域由页面背景填充
```

---

## 4. Phaser Scene 设计

建议划分：

```text
BootScene
PreloadScene
GameScene
OverlayScene
EffectScene（可选）
```

### BootScene

负责：

- Phaser 初始化
- 检查渲染器
- 设置全局缩放
- 设置设备信息
- 初始化事件总线
- 跳转到 PreloadScene

### PreloadScene

负责：

- 加载牌桌背景
- 加载卡牌图集
- 加载头像图集
- 加载按钮图标
- 加载粒子素材
- 加载字体
- 显示加载进度
- 加载完成后进入 GameScene

### GameScene

负责：

- 座位
- 卡牌
- 牌堆
- 回合动画
- 鼠标和触摸操作
- 接收游戏状态
- 播放动作序列

### OverlayScene

负责：

- 颜色选择面板
- 暂停遮罩
- “1 CARD”提示
- 游戏内提示文字
- 临时教程箭头

OverlayScene 与 GameScene 并行运行，始终位于牌桌之上。

---

## 5. 图层设计

建议在 GameScene 中建立以下图层：

```text
GameScene
├── backgroundLayer
├── tableDecorationLayer
├── seatLayer
├── staticCardLayer
├── handCardLayer
├── animationLayer
├── effectLayer
└── interactionLayer
```

### 5.1 图层规范

| 图层 | Scene depth | 内容 |
|---|---:|---|
| backgroundLayer | 0 | 房间暗色背景、木质桌框 |
| tableDecorationLayer | 100 | 绿色桌布、方向箭头、颜色指示 |
| seatLayer | 200 | AI 头像、名字、牌数、状态灯 |
| staticCardLayer | 300 | 抽牌堆、弃牌堆、AI 静态手牌 |
| handCardLayer | 400 | 真人玩家手牌 |
| animationLayer | 600 | 正在飞行、翻转或移动的卡牌 |
| effectLayer | 800 | 粒子、光圈、功能牌效果 |
| interactionLayer | 900 | 拖拽区域、提示箭头、点击热区 |

禁止在业务代码里随意使用：

```text
setDepth(999999)
```

所有对象必须遵守统一深度区间。

### 5.2 Container 的用途

每一个复杂视觉组件都做成 Container：

```text
AISeatContainer
CardContainer
DrawPileContainer
DiscardPileContainer
PlayerProfileContainer
TurnIndicatorContainer
LastCardAlertContainer
```

---

## 6. 牌桌布局

### 6.1 牌桌背景

牌桌建议拆成两层资源：

```text
room_background.webp
table_surface.webp
```

#### 房间背景

包括：

- 接近黑色的外围区域
- 木质边框
- 顶部暗色环境
- 四角轻微暗角
- 柔和环境光

#### 绿色桌面

包括：

- 深绿色或墨绿色桌布
- 中心略亮
- 四周略暗
- 很轻的绒布纹理
- 椭圆形桌面
- 不要把卡牌或文字画进背景

避免将座位、牌堆等动态元素烘焙到背景图中。

### 6.2 牌桌坐标区域

按 1536×1080 逻辑分辨率：

```text
牌桌中心：768, 505
牌桌视觉范围：
x = 35～1500
y = 80～930
```

底部 780～1080 是真人手牌和按钮区域，牌桌可以延伸到其后方。

---

## 7. 八人座位布局

座位由固定布局模板控制，不要运行时用复杂椭圆公式临时计算。

### 7.1 八人模式坐标

| 玩家 | 中心坐标 | 朝向 | 手牌展开方向 |
|---|---:|---:|---|
| AI 7 | 150, 210 | 右下 | 横向 |
| AI 1 | 465, 145 | 下 | 横向 |
| AI 2 | 770, 125 | 下 | 横向 |
| AI 3 | 1080, 150 | 下 | 横向 |
| AI 4 | 1340, 385 | 左下 | 横向 |
| AI 5 | 170, 690 | 右上 | 横向 |
| AI 6 | 145, 440 | 右 | 横向 |
| 真人 | 190, 910 | 右 | 底部扇形 |

实际位置要根据头像素材和桌面背景做 10～30 像素微调。

### 7.2 少于七个 AI 时

必须准备多个座位模板：

```text
layout-2-players
layout-3-players
layout-4-players
layout-5-players
layout-6-players
layout-7-players
layout-8-players
```

不能简单隐藏空座位，否则会造成玩家分布不均和桌面留白不自然。

---

## 8. AI 座位组件

每个 AI 玩家是一个 `AISeatContainer`。

### 8.1 结构

```text
AISeatContainer
├── turnGlow
├── avatarFrame
├── avatarImage
├── statusDot
├── namePlate
├── nameText
├── cardBackGroup
├── cardCountBadge
├── cardCountText
├── thinkingIndicator
└── lastCardWarning
```

### 8.2 视觉规格

#### 头像

```text
尺寸：88×88
圆形裁切
外圈深色边框
正常状态：灰蓝边框
当前玩家：金黄色光圈
只剩一张：橙红色闪烁
已出局：降低到 45% 透明度
```

#### 名牌

```text
尺寸：115×42
深色半透明背景
圆角 18
字体：22～26 px
文本：AI 1、AI 2……
```

#### 状态灯

```text
绿色：正常
黄色：正在思考
红色：最后一张
灰色：已结束
```

### 8.3 AI 手牌显示

| 手牌数量 | 展示方式 |
|---:|---|
| 1～7 | 每张显示一部分 |
| 8～12 | 最多显示 7 个卡背 |
| 13 以上 | 固定显示 7 个卡背并扩大数量徽章 |

数量徽章才是准确手牌数。

### 8.4 当前回合状态

当前 AI 的座位显示：

- 金色头像外圈
- 外圈缓慢呼吸
- 状态灯变黄
- 名称旁出现三个跳动圆点
- 牌背轻微抬高 4 像素
- 其余 AI 降低约 10% 亮度

---

## 9. 真人玩家区域

### 9.1 结构

```text
HumanPlayerContainer
├── avatarGlow
├── avatarFrame
├── avatarImage
├── namePlate
├── nameText
├── statusDot
├── lastCardBadge
└── turnMarker
```

### 9.2 玩家头像

```text
中心坐标：115, 900
头像尺寸：115×115
当前回合：金黄色呼吸光
非当前回合：正常暗蓝边框
```

### 9.3 “1 CARD”提示

可使用：

```text
1 CARD!
LAST CARD!
只剩一张！
```

出现动画：

```text
位置：头像右上方
scale 0 → 1.15 → 1
rotation -8° → 4° → 0°
持续 450 ms
```

附带：

- 三颗星形粒子
- 小幅震动
- 短提示音
- 保持显示 1.2 秒
- 然后缩小到头像旁的徽章

---

## 10. 卡牌组件设计

### 10.1 牌面风格

卡牌使用原创设计，保持四颜色、数字和功能符号的易识别性：

```text
红色
黄色
绿色
蓝色
万能牌深色底
```

卡牌比例：

```text
宽：120
高：174
圆角：15
白色外边框：6
```

真人手牌尺寸：

```text
正常：108×157
悬停：118×171
```

AI 卡背尺寸：

```text
约 58×84
```

### 10.2 CardContainer 结构

```text
CardContainer
├── dropShadow
├── cardFrame
├── cardFace
├── centerSymbol
├── topLeftLabel
├── bottomRightLabel
├── selectionGlow
├── playableGlow
└── interactionZone
```

### 10.3 卡牌资源方案

推荐：

> SVG 原始素材 + 构建阶段导出 PNG/WebP + Phaser Texture Atlas

资源：

```text
cards.webp
cards.json
```

帧名称示例：

```text
red-0
red-1
red-2
red-skip
red-reverse
red-draw-two
blue-0
...
wild
wild-draw-four
card-back
```

### 10.4 阴影

静态卡牌阴影：

```text
偏移：x=5，y=8
透明度：0.35
```

悬停阴影：

```text
偏移：x=8，y=14
透明度：0.45
scale：1.05
```

---

## 11. 真人手牌布局算法

### 11.1 视觉目标

- 底部居中
- 轻微扇形
- 中间牌位置最高
- 两边略向下
- 每张牌适当旋转
- 前后重叠
- 当前选择牌抬起
- 超过一定数量后压缩间距

### 11.2 数量与间距

| 手牌数 | 卡牌间距 | 最大旋转角 |
|---:|---:|---:|
| 1～5 | 82 px | 6° |
| 6～9 | 65 px | 9° |
| 10～13 | 50 px | 12° |
| 14～18 | 38 px | 14° |
| 19 以上 | 29 px | 16° |

### 11.3 扇形曲线

```text
centerX = 790
baseY = 940
```

每张牌：

- x：根据索引均匀展开
- rotation：从负角度渐变到正角度
- y：两侧稍低，中间稍高
- depth：从左到右递增

示意：

```text
最左牌：rotation -12°
中间牌：rotation 0°
最右牌：rotation +12°
```

### 11.4 悬停效果

```text
y 上移 42 px
scale 1.08
depth 提升到当前手牌最高
高亮透明度由 0 到 1
持续 120 ms
```

移开：

```text
返回布局目标位置
持续 150 ms
```

### 11.5 选择状态

点击一张可出牌：

```text
上移 60 px
金色或白色描边
下方出现微光
Play 按钮变为可用
```

点击不可出牌：

```text
左右晃动 3 次
红色边缘闪烁
播放轻微错误音
不改变选择状态
```

### 11.6 手牌过多

当手牌超过 20 张：

- 缩小卡牌至 90%
- 降低间距
- 允许左右拖动手牌区域
- 中间显示完整牌
- 两侧牌轻微淡出
- 提供“整理”按钮

---

## 12. 中央牌区

中央牌区包含：

```text
抽牌堆
弃牌堆
当前颜色
回合方向
功能牌说明图标
```

### 12.1 抽牌堆

```text
x=520
y=510
```

视觉：

- 4～6 张偏移卡背模拟厚度
- 顶部一张完整卡背
- 下方文字“DRAW PILE”
- 数量显示
- 可点击区域略大于卡牌

### 12.2 弃牌堆

```text
x=770
y=505
```

只保留顶部 3～5 张视觉对象：

```text
最上层：当前牌
下一层：轻微旋转 -3°
再下一层：轻微旋转 +4°
```

### 12.3 当前颜色

```text
x=770
y=330
```

结构：

```text
CURRENT COLOR 文本
颜色圆形指示器
外圈呼吸光
```

### 12.4 回合方向

围绕弃牌堆显示两段或三段箭头：

```text
顺时针：绿色
逆时针：蓝绿色
```

打出反转牌后：

1. 原箭头缩小；
2. 箭头颜色闪亮；
3. 旋转方向快速反转；
4. 恢复正常速度。

总动画约 700 ms。

---

## 13. 底部操作按钮

参考 UI 稿放置：

```text
Draw Card
Play
Sort
Hint
```

### 13.1 坐标建议

| 按钮 | 中心坐标 |
|---|---:|
| Draw Card | 410, 1010 |
| Play | 700, 1010 |
| Sort | 980, 1010 |
| Hint | 1260, 1010 |

### 13.2 技术选择

建议按钮由 React DOM 实现，覆盖在 Canvas 底部，便于：

- 文字清晰
- 无障碍
- 多语言
- 响应式布局
- 键盘焦点

### 13.3 按钮状态

#### Draw Card

- 可用：蓝色、悬停变亮、点击下压
- 不可用：40% 亮度、禁止点击

#### Play

```text
未选择：暗灰绿色
已选择：明亮绿色
```

#### Sort

点击后循环切换：

```text
按颜色
按数字
按功能
```

#### Hint

点击后：

- 合法牌轻微闪烁
- 推荐牌抬起
- 不自动出牌

---

## 14. 右侧 React 信息栏

### 14.1 面板宽度

```text
桌面端：360～400 px
中等屏幕：300～340 px
小屏横屏：折叠为抽屉
```

### 14.2 模块

```text
Game Info
Action Log
Match Status
Goal Tip
```

### 14.3 Game Info

显示：

- 当前局数
- 总局数
- 当前玩家
- 抽牌堆剩余数量
- 当前方向
- 当前颜色

### 14.4 Action Log

日志示例：

```text
AI 1 打出黄色 7
AI 2 打出红色 5
AI 3 抽取 2 张牌
AI 4 打出反转牌
你选择了蓝色
```

结构化日志：

```ts
interface GameLogEntry {
  id: string;
  playerId: string;
  actionType: string;
  card?: CardSnapshot;
  amount?: number;
  color?: CardColor;
  createdAt: number;
}
```

### 14.5 Match Status

显示：

- 小头像
- 玩家名称
- 手牌数量
- 当前状态
- 是否已经结束
- 排名

---

## 15. 动画系统

建立统一的 `AnimationDirector`：

```text
AnimationDirector
├── dealInitialCards()
├── drawCards()
├── playCard()
├── reorderHand()
├── activateSeat()
├── playSkipEffect()
├── playReverseEffect()
├── playDrawEffect()
├── playWildEffect()
├── showLastCardAlert()
└── playWinSequence()
```

### 15.1 动作队列

规则层产生：

```text
AI 2 出红色 +2
下家抽两张
轮到 AI 4
```

视觉动作队列：

```text
1. AI 2 手牌抬起
2. 卡牌飞向弃牌堆
3. 播放 +2 特效
4. AI 3 抽两张牌
5. AI 3 牌数更新
6. 激活 AI 4
```

建议状态：

```text
IDLE
ANIMATING
WAITING_FOR_PLAYER
WAITING_FOR_AI
CHOOSING_COLOR
PAUSED
ROUND_OVER
```

`ANIMATING` 状态时禁止玩家点击牌或抽牌堆。

---

## 16. 发牌动画

### 16.1 初始流程

1. 牌堆出现；
2. 洗牌晃动；
3. 按顺序为每名玩家发牌；
4. 每次发一张；
5. AI 牌移动为卡背；
6. 真人牌在飞行过程中翻为正面；
7. 发牌完成后翻开第一张弃牌；
8. 激活首位玩家。

### 16.2 动画参数

```text
持续时间：180～240 ms
轨迹：轻微弧线
起点：抽牌堆
终点：玩家座位
旋转：随机 -12°～12°
缩放：0.85 → 1
```

建议：

```text
每 70～90 ms 发出下一张
允许多张牌同时飞行
总发牌时间控制在 4～6 秒
```

用户可点击跳过发牌动画。

---

## 17. 抽牌动画

### 17.1 真人抽牌

1. 抽牌堆顶部卡背抬起；
2. 向玩家手牌区域飞行；
3. 飞行中翻面；
4. 插入手牌；
5. 手牌整体重新布局。

持续：

```text
500～650 ms
```

### 17.2 AI 抽牌

1. 卡背从抽牌堆飞向 AI；
2. AI 牌数徽章更新；
3. 对应牌背组轻微展开；
4. 不展示真实牌面。

多张牌抽取时：

```text
间隔 100～140 ms
```

---

## 18. 出牌动画

### 18.1 真人出牌

1. 选中牌抬起；
2. 点击 Play 或双击牌；
3. 从 handCardLayer 移至 animationLayer；
4. 其他手牌开始收拢；
5. 牌沿弧线飞向弃牌堆；
6. 牌轻微旋转；
7. 落牌时缩放 1.08 → 1；
8. 发出轻微冲击波；
9. 移入 staticCardLayer；
10. 继续解析功能效果。

持续：

```text
420～550 ms
```

### 18.2 AI 出牌

1. 对应 AI 手牌整体微抬；
2. 一张卡背移出；
3. 飞行前半程保持卡背；
4. 中段翻为正面；
5. 落到弃牌堆。

---

## 19. 功能牌特效

### 19.1 Skip

- 黄色禁止符号
- 快速盖章效果
- 头像短暂变暗
- 下一个玩家被激活
- 持续约 550 ms

### 19.2 Reverse

- 中央方向箭头放大
- 快速旋转
- 改变方向
- 依次闪亮玩家头像
- 持续约 700 ms

### 19.3 Draw Two

- 弃牌中央出现 `+2`
- 两张半透明卡背向目标玩家飞行
- 目标头像轻微震动
- 手牌数量递增

### 19.4 Wild

- 中央出现四色光晕
- 背景降低亮度
- 显示颜色选择面板
- 用户选择后颜色扩散
- 当前颜色指示器更新

### 19.5 Wild Draw Four

- 四色粒子爆发
- 中央出现 `+4`
- 四张卡背快速飞向目标玩家
- 目标座位红色闪烁
- 播放较强音效

---

## 20. 颜色选择界面

打出万能牌时，OverlayScene 显示：

```text
半透明暗色遮罩
中央四色按钮
红、黄、绿、蓝
```

排列：

```text
红：左上
黄：右上
绿：左下
蓝：右下
```

悬停：

- 放大 1.12
- 外圈发光
- 显示颜色名称

选中后：

- 其他三色缩小消失
- 选中颜色扩散覆盖中央
- 遮罩消失

---

## 21. 交互规则

### 21.1 支持方式

桌面端：

- 鼠标悬停
- 单击选择
- 双击直接出牌
- 拖拽到弃牌堆出牌

移动端：

- 单击选择
- 再次单击出牌
- 拖拽出牌

### 21.2 拖拽出牌

流程：

```text
pointerdown
→ 卡牌进入拖拽状态
→ 提升到 animationLayer
→ 跟随指针
→ 进入弃牌区时高亮
→ pointerup
```

合法：

- 播放出牌动画

不合法：

- 弹回原位
- 红色晃动提示

### 21.3 避免误触

拖拽阈值：

```text
移动超过 8～12 px 才算拖拽
```

否则算普通点击。

---

## 22. UI 状态同步

建立桥接层：

```text
GameController
├── 接收 React 指令
├── 调用 RuleEngine
├── 更新 GameStore
├── 生成 VisualAction
└── 交给 Phaser AnimationDirector
```

数据流：

```text
用户点击卡牌
    ↓
Phaser 发送 SelectCard
    ↓
GameController 校验
    ↓
Store 更新 selectedCardId
    ↓
React 按钮状态更新
```

出牌数据流：

```text
React 点击 Play
    ↓
GameController.playSelectedCard()
    ↓
RuleEngine 执行
    ↓
产生 GameEvents
    ↓
转换为 VisualActions
    ↓
Phaser 顺序播放动画
```

---

## 23. 游戏状态模型

```ts
interface GameState {
  gameId: string;
  phase: GamePhase;
  settings: GameSettings;

  players: PlayerState[];
  currentPlayerIndex: number;
  direction: 1 | -1;

  drawPile: Card[];
  discardPile: Card[];

  currentColor: CardColor;
  pendingDrawCount: number;

  selectedCardId?: string;
  winnerOrder: string[];

  turnNumber: number;
  roundNumber: number;
}
```

玩家状态：

```ts
interface PlayerState {
  id: string;
  type: "human" | "ai";
  name: string;
  avatarId: string;
  seatIndex: number;

  hand: Card[];
  status: PlayerStatus;
  aiLevel?: "easy" | "normal" | "hard";

  hasCalledLastCard: boolean;
  finishRank?: number;
}
```

---

## 24. AI 视觉节奏

| 难度 | 思考时间 |
|---|---:|
| 简单 | 500～900 ms |
| 普通 | 700～1300 ms |
| 困难 | 900～1600 ms |

为避免 7 个 AI 连续行动太慢，提供：

```text
动画速度：正常 / 快速 / 极速
```

快速模式整体 Tween 时长乘 0.65。

---

## 25. 资源清单

### 25.1 背景

```text
room-background.webp
table-surface.webp
table-border.webp
top-shadow.webp
bottom-panel-bg.webp
```

### 25.2 卡牌

```text
cards-atlas.webp
cards-atlas.json
card-shadow.webp
card-playable-glow.webp
card-selected-glow.webp
```

### 25.3 头像

```text
human-avatar-01～08
ai-avatar-robot
ai-avatar-cat
ai-avatar-panda
ai-avatar-fox
ai-avatar-dog
ai-avatar-girl
ai-avatar-bot
```

### 25.4 UI 图标

```text
sound-on
sound-off
help
settings
pause
play
draw
sort
hint
skip
reverse
draw-two
wild
wild-draw-four
clockwise
counter-clockwise
```

### 25.5 特效

```text
glow-circle
spark
star
impact-ring
warning-burst
color-particle
smoke-soft
```

### 25.6 音频

```text
bgm-main
card-hover
card-select
card-play
card-draw
card-land
invalid-action
turn-start
skip-effect
reverse-effect
draw-two-effect
wild-effect
last-card-alert
round-win
game-win
button-click
```

---

## 26. 字体和文字

建议：

- 英文：较粗的游戏 UI 无衬线字体
- 中文：思源黑体或系统可商用黑体
- 数字牌面：独立粗体数字字体

| 内容 | 大小 |
|---|---:|
| 游戏 Logo | 42～52 |
| 玩家名称 | 22～26 |
| 按钮文字 | 24～30 |
| 侧栏标题 | 22～26 |
| 侧栏正文 | 16～20 |
| 牌数徽章 | 24～30 |

卡牌数字建议做进牌面图集，保证视觉一致。

---

## 27. 性能设计

### 27.1 对象复用

建立：

```text
CardViewPool
```

抽牌、发牌时复用 CardContainer。

### 27.2 限制可见弃牌

只显示弃牌堆顶部 3～5 张。

### 27.3 限制 AI 卡背

每名 AI 最多绘制 7 个卡背。

### 27.4 避免复杂 Mask

复杂遮罩只在必要位置使用。

### 27.5 纹理图集

所有小图标、牌面和头像尽量使用 Texture Atlas。

---

## 28. 响应式设计

### 28.1 桌面宽屏

大于 1440 px：

- 完整右侧栏
- 完整 AI 手牌
- 四个底部按钮
- 操作日志完整展开

### 28.2 中等尺寸

1024～1439 px：

- 右侧栏缩窄
- AI 头像缩小约 10%
- 日志只显示最近 5 条
- 卡牌略缩小

### 28.3 手机横屏

- 右侧栏折叠
- 顶部只保留图标
- 底部按钮变为紧凑图标按钮
- AI 手牌仅显示 3～5 个卡背
- 操作日志放进抽屉
- 人类手牌支持左右滑动

### 28.4 竖屏

第一版不建议完整支持。

提示：

```text
请旋转设备，以横屏模式开始游戏
```

---

## 29. 美术还原原则

1. 背景必须有暗角和环境光；
2. 牌桌不能是纯绿色矩形；
3. 卡牌必须有白边、阴影和层叠；
4. 头像必须有圆形外框和当前回合光圈；
5. 中央牌区要有明显视觉焦点；
6. 手牌必须是扇形，而不是普通横排；
7. 按钮要有渐变、边框和按压状态；
8. 信息栏要与牌桌形成明暗对比；
9. 功能牌特效必须短促，不应遮挡画面太久；
10. 所有动画必须有统一速度和缓动风格。

推荐 Tween 缓动：

```text
普通移动：Cubic.Out
弹出提示：Back.Out
卡牌落下：Quad.Out
界面淡入：Sine.Out
错误晃动：Sine.InOut
```

---

## 30. 实现阶段划分

### 第一阶段：静态 UI 还原

完成：

- 牌桌
- 八个座位
- 中央牌堆
- 真人手牌
- 右侧栏
- 底部按钮
- 响应式缩放

验收：

> 在不运行游戏规则的情况下，截图与 UI 稿整体布局和视觉风格接近。

### 第二阶段：基本交互

完成：

- 手牌 hover
- 选择卡牌
- 拖拽
- 抽牌堆点击
- 出牌动画
- 手牌重新排列

### 第三阶段：完整规则

完成：

- 数字牌
- Skip
- Reverse
- Draw Two
- Wild
- Wild Draw Four
- 胜负判断
- 计分

### 第四阶段：AI

完成：

- 1～7 名 AI
- 三档 AI
- AI 行为节奏
- AI 状态表现

### 第五阶段：完整体验

完成：

- 音效
- 粒子
- 设置
- 暂停
- 本地存档
- 统计
- 结算动画
- 移动端横屏

---

## 31. UI 还原验收标准

### 布局

- 八名玩家在牌桌周围分布均匀；
- 中央牌区无遮挡；
- 真人手牌不遮挡头像和按钮；
- 右侧栏与牌桌高度一致；
- 1280×720 下无关键元素被裁切。

### 卡牌

- 手牌数量变化时平滑重排；
- 牌面和卡背清晰；
- 悬停牌始终显示在最上层；
- 出牌过程中不会被其他手牌遮挡；
- 动画完成后对象进入正确 Layer。

### 动画

- 正常出牌总时长不超过 600 ms；
- AI 每回合不应产生超过约 2 秒的无反馈等待；
- 连续功能牌效果不会相互覆盖；
- 动画中不允许重复提交操作。

### 状态一致性

- 视觉手牌数与规则状态一致；
- 当前玩家光圈与真实回合一致；
- 当前颜色始终正确；
- 日志与动画行为一致；
- 暂停后动画和 AI 均停止。

---

## 32. 推荐项目目录

```text
src/
├── app/
│   ├── App.tsx
│   ├── routes/
│   └── providers/
│
├── pages/
│   ├── HomePage/
│   ├── NewGamePage/
│   └── GamePage/
│
├── components/
│   ├── GameInfoPanel/
│   ├── ActionLog/
│   ├── MatchStatus/
│   ├── GameToolbar/
│   └── GameControls/
│
├── game/
│   ├── phaser/
│   │   ├── config/
│   │   ├── scenes/
│   │   │   ├── BootScene.ts
│   │   │   ├── PreloadScene.ts
│   │   │   ├── GameScene.ts
│   │   │   └── OverlayScene.ts
│   │   ├── layers/
│   │   ├── objects/
│   │   │   ├── CardView.ts
│   │   │   ├── AISeatView.ts
│   │   │   ├── HumanSeatView.ts
│   │   │   ├── DrawPileView.ts
│   │   │   └── DiscardPileView.ts
│   │   ├── animation/
│   │   │   ├── AnimationDirector.ts
│   │   │   ├── AnimationQueue.ts
│   │   │   └── effects/
│   │   └── layout/
│   │       ├── SeatLayouts.ts
│   │       └── HandLayout.ts
│   │
│   ├── core/
│   │   ├── model/
│   │   ├── rules/
│   │   ├── commands/
│   │   └── events/
│   │
│   ├── ai/
│   ├── controller/
│   └── bridge/
│
├── stores/
│   ├── gameStore.ts
│   └── settingsStore.ts
│
├── assets/
│   ├── atlases/
│   ├── backgrounds/
│   ├── audio/
│   └── fonts/
│
└── tests/
    ├── rules/
    ├── ai/
    └── integration/
```

---

## 33. 最终实现原则

这款游戏应形成三个清晰部分：

```text
纯 TypeScript：规则和 AI
Phaser：牌桌视觉与动画
React：页面、按钮和信息展示
```

实现顺序：

> 先完全还原静态牌桌，再实现卡牌动画，最后接入规则和 AI。

这样可以避免开发人员一开始忙于规则，却直到项目后期才发现牌桌布局、卡牌重叠和动画系统无法达到 UI 稿效果。

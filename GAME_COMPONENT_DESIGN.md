# 游戏组件设计文档

> 配套 `REQUIREMENTS.md` 第 4.1-4.5 节
> 文档版本: v1.0 · 2026-05-25

---

## 1. 组件树

```
<GameBoard client:load>          // React 岛屿入口, 单一状态机
├── <Header />                   // 标题 + 主题切换 (复用 Astro Header 时省略)
├── <StatusBar />                // 提示 Toast 容器
├── <Board>                      // 5×6 棋盘
│   └── <Row> ×6
│       └── <Tile> ×5            // 翻牌动画 + 颜色状态
├── <Keyboard>                   // 虚拟键盘
│   └── <Key> ×28                // 26 字母 + Enter + Backspace
└── <GameOverModal>              // 局结束弹窗 (Portal)
    ├── <StatsPanel>             // 胜率/连胜/分布柱状图
    ├── <ShareButton>
    └── <PlayAgainButton>
```

所有组件都在 **同一个 React 岛屿** 内,通过 props/context 通信,避免多岛屿状态同步问题。

---

## 2. 状态机设计

### 2.1 状态类型

```ts
type TileState = 'empty' | 'tbd' | 'correct' | 'present' | 'absent';
type GameStatus = 'idle' | 'playing' | 'revealing' | 'won' | 'lost';
type KeyState = 'unused' | 'correct' | 'present' | 'absent';

interface GameState {
  answer: string;                  // 当前局答案 (大写)
  guesses: string[];               // 已提交的猜测 (大写)
  currentGuess: string;            // 当前正在输入的猜测
  status: GameStatus;
  startedAt: number;
  toast: string | null;            // 当前提示文本
  keyStates: Record<string, KeyState>;  // 键盘字母累积状态
  stats: GameStats;
  showModal: boolean;
}
```

### 2.2 状态转移

```
idle ──init()──> playing
playing ──submitGuess()──> revealing
revealing ──animationEnd()──> playing | won | lost
won|lost ──newGame()──> playing
```

### 2.3 Reducer 草图

```ts
type Action =
  | { type: 'INIT'; answer: string }
  | { type: 'TYPE_LETTER'; letter: string }
  | { type: 'BACKSPACE' }
  | { type: 'SUBMIT' }
  | { type: 'REVEAL_DONE' }      // 翻牌动画结束触发
  | { type: 'SHOW_TOAST'; message: string }
  | { type: 'HIDE_TOAST' }
  | { type: 'NEW_GAME' }
  | { type: 'CLOSE_MODAL' };

function reducer(state: GameState, action: Action): GameState { ... }
```

使用 `useReducer` 而非分散 `useState`, 保证状态变更可预测,便于持久化整快照到 localStorage。

---

## 3. 核心算法

### 3.1 evaluateGuess (重复字母正确处理)

```ts
function evaluateGuess(guess: string, answer: string): TileState[] {
  const result: TileState[] = Array(5).fill('absent');
  const answerChars: (string | null)[] = answer.split('');

  // Pass 1: 标记 correct, 同时把已匹配的答案位置置 null
  for (let i = 0; i < 5; i++) {
    if (guess[i] === answer[i]) {
      result[i] = 'correct';
      answerChars[i] = null;
    }
  }

  // Pass 2: 标记 present, 消耗剩余字母配额
  for (let i = 0; i < 5; i++) {
    if (result[i] === 'correct') continue;
    const idx = answerChars.indexOf(guess[i]);
    if (idx !== -1) {
      result[i] = 'present';
      answerChars[idx] = null;
    }
  }

  return result;
}
```

### 3.2 键盘状态聚合

每次猜测后更新键盘按键颜色,**只升级不降级** (correct > present > absent > unused):

```ts
const priority = { correct: 3, present: 2, absent: 1, unused: 0 };
function mergeKeyState(prev: KeyState, next: KeyState): KeyState {
  return priority[next] > priority[prev] ? next : prev;
}
```

### 3.3 随机答案

```ts
function getRandomAnswer(history: string[] = []): string {
  // 避免最近 20 局重复
  const recent = new Set(history.slice(-20));
  const pool = ANSWERS.filter(w => !recent.has(w));
  return pool[Math.floor(Math.random() * pool.length)];
}
```

---

## 4. 动画规范

| 动画 | 触发 | 时长 | Easing | 备注 |
|---|---|---|---|---|
| Tile 输入弹跳 | 字母输入 | 100ms | ease-out | scale 1 → 1.1 → 1 |
| Tile 翻转 | 提交后逐格 | 600ms/格 | ease-in-out | 250ms 间隔, rotateX 180° 中点切色 |
| 行抖动 | 非法单词 | 600ms | — | translateX ±10px ×4 |
| 胜利波浪 | 胜利 | 500ms/格 | ease-in-out | 100ms 间隔, translateY -20px 回 0 |
| Toast 淡入淡出 | 提示 | 200ms 进 / 1000ms 停 / 200ms 退 | ease | top 中央 |
| Modal 滑入 | 局结束 | 300ms | ease-out | translateY 20px 回 0 + 透明度 |

**性能要点:**

- 全部用 CSS transform + opacity, 不触发 layout
- 翻牌时用 `will-change: transform` 提前合成层
- 翻牌动画期间禁用所有输入 (status = 'revealing')

---

## 5. 输入处理

### 5.1 物理键盘

```ts
useEffect(() => {
  const onKey = (e: KeyboardEvent) => {
    if (state.status !== 'playing') return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Enter') dispatch({ type: 'SUBMIT' });
    else if (e.key === 'Backspace') dispatch({ type: 'BACKSPACE' });
    else if (/^[a-zA-Z]$/.test(e.key)) {
      dispatch({ type: 'TYPE_LETTER', letter: e.key.toUpperCase() });
    }
  };
  window.addEventListener('keydown', onKey);
  return () => window.removeEventListener('keydown', onKey);
}, [state.status]);
```

### 5.2 虚拟键盘

- 移动端禁用浏览器自带键盘 (不渲染 `<input>`,纯 div + 监听)
- 按键 `touchstart` + `click` 都触发 (避免 300ms 延迟)
- 长按 Backspace 不连续删除 (避免误删)

### 5.3 输入校验

| 场景 | 提示文案 |
|---|---|
| 不足 5 字母提交 | `Not enough letters` |
| 不在词库 | `Not in word list` |
| 已猜过同一词 | `Already guessed` |
| 胜利 | `Genius / Magnificent / Impressive / Splendid / Great / Phew` (按猜中行数) |
| 失败 | `The word was XXXXX` |

---

## 6. localStorage 持久化

### 6.1 Key 设计

```
infwordle.stats      → GameStats
infwordle.prefs      → Preferences
infwordle.current    → 当前局快照 (中途刷新可恢复)
infwordle.history    → 最近 20 局答案 (去重用)
```

### 6.2 写时机

| 数据 | 写时机 |
|---|---|
| current | 每次 SUBMIT 后 |
| stats | 局结束时 |
| prefs | 主题切换时 |
| history | 新局开始时 |

### 6.3 读时机

- 组件挂载时 (init effect) 一次性读取全部
- SSR/Astro 阶段不读 (localStorage 不存在),只在 `useEffect` 中读
- 主题切换防闪烁: `Layout.astro` 中 `<head>` 顶部插入 inline script 读取 `infwordle.prefs.theme` 并设置 `data-theme`

---

## 7. 分享文案生成

```ts
function buildShareText(guesses: string[], answer: string, won: boolean): string {
  const score = won ? `${guesses.length}/6` : 'X/6';
  const grid = guesses.map(g =>
    evaluateGuess(g, answer)
      .map(s => s === 'correct' ? '🟩' : s === 'present' ? '🟨' : '⬛')
      .join('')
  ).join('\n');
  return `Infinite Wordle ${score}\n\n${grid}\n\nhttps://infinitewordle.net`;
}
```

深色模式时绿色用 `🟩` 替换 `⬛` 为 `⬜` (跟随用户偏好)。

---

## 8. 文件结构

```
src/
├── components/
│   ├── game/
│   │   ├── GameBoard.tsx          ← 岛屿入口
│   │   ├── Board.tsx
│   │   ├── Row.tsx
│   │   ├── Tile.tsx
│   │   ├── Keyboard.tsx
│   │   ├── Key.tsx
│   │   ├── GameOverModal.tsx
│   │   ├── StatsPanel.tsx
│   │   ├── Toast.tsx
│   │   ├── reducer.ts             ← 状态机
│   │   ├── types.ts               ← 类型定义
│   │   └── game.module.css        ← 动画 keyframes
│   ├── Header.astro
│   ├── Footer.astro
│   ├── AdSlot.astro
│   └── ThemeToggle.tsx
├── data/
│   ├── answers.json
│   └── valid-guesses.json
├── lib/
│   ├── evaluate.ts                ← evaluateGuess
│   ├── storage.ts                 ← localStorage 封装
│   ├── share.ts                   ← buildShareText + Web Share
│   └── words.ts                   ← 词库加载 + 校验
├── layouts/
│   └── Layout.astro
├── pages/
│   ├── index.astro
│   ├── unlimited/index.astro
│   ├── unblocked/index.astro
│   ├── how-to-play/index.astro
│   ├── about/index.astro
│   ├── privacy/index.astro
│   ├── terms/index.astro
│   └── 404.astro
└── styles/
    └── global.css
```

---

## 9. 关键 UI 细节

### 9.1 Tile 状态视觉

```
empty:    边框 #D3D6DA, 背景透明, 无文字
tbd:      边框 #878A8C, 背景透明, 黑字 (用户已输入未提交)
correct:  边框/背景 #6AAA64, 白字
present:  边框/背景 #C9B458, 白字
absent:   边框/背景 #787C7E, 白字
```

### 9.2 键盘按键

- 高度 58px, 圆角 4px, 字体 700 13px
- `Enter` 字号小一号 (12px), `←` 显示删除图标
- 按下时 `transform: scale(0.95)` + 背景变深 10%
- 状态色与 Tile 一致

### 9.3 焦点与可访问性

- 所有按钮 `aria-label`
- Tile `role="img"` + `aria-label="X, correct"`
- Modal 打开后 focus trap, Esc 关闭
- 键盘 tabindex 正常顺序
- 颜色对比度 WCAG AA (绿/黄背景配白字均通过)

### 9.4 错误处理

- localStorage 不可用 → 内存态降级,游戏可玩,不持久化
- JSON 词库加载失败 → 显示"Failed to load game data, please refresh"
- 主题切换前置 inline script 失败 → 默认浅色

---

## 10. 测试矩阵

| 测试项 | 工具 | 覆盖 |
|---|---|---|
| `evaluateGuess` 单元测试 | vitest | 重复字母 6 个 case |
| 状态机 reducer 测试 | vitest | 每个 action 类型 |
| 键盘事件 | Playwright | 物理 + 虚拟双路径 |
| 翻牌动画时序 | 手动 | 600ms × 5 = 3s 准确 |
| 移动端触摸 | Chrome DevTools | iPhone SE / 14 |
| localStorage 持久化 | Playwright | 刷新页面恢复局 |
| 主题切换无闪烁 | 手动 | 深色模式下硬刷新 |
| Lighthouse | CI | Performance ≥ 95 |

---

## 11. 风险与权衡

| 风险 | 应对 |
|---|---|
| 词库太大影响首屏 | valid-guesses 动态 import,首屏只加载 answers |
| 翻牌动画在低端机卡顿 | 降级方案: `prefers-reduced-motion` 直接显示结果 |
| localStorage 配额超限 | 历史最多保留 20 条,stats 字段精简 |
| 多个 React 岛屿之间状态不同步 | 强制单岛屿,所有交互组件嵌在 GameBoard 内 |
| 移动端键盘弹起遮挡棋盘 | 不渲染真 input,纯 div + 监听物理/虚拟键盘事件 |
| 旋转屏方向变化布局错乱 | 棋盘容器使用 aspect-ratio + max-height 100dvh |

---

## 12. 实施顺序 (对应 REQUIREMENTS Phase 1-2)

1. 先实现 `evaluateGuess` + 单元测试 (纯函数, 最易验证)
2. 写 reducer + 类型,不接 UI,用 console 跑通一局
3. 渲染静态 Board (5×6 空格)
4. 接入 reducer, 实现键盘输入填字
5. 实现 SUBMIT + 翻牌动画
6. 加入 Keyboard 组件,接入虚拟输入
7. 加入 Toast / Modal / Stats / Share
8. 接入 localStorage 持久化
9. 移动端适配
10. 性能与可访问性 polish

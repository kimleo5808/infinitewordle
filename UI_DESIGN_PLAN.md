# Infinite Wordle UI 设计方案

> 方法论: frontend-design — 选定明确美学方向并精准执行
> 配套文档: REQUIREMENTS.md / GAME_COMPONENT_DESIGN.md / SEO_CONTENT_PLAN.md
> 文档版本: v1.0 · 2026-05-25

---

## 1. 美学定位

### 1.1 一句话定调

> **"Quiet Editorial"** ——把首页做成一本精致的小书,游戏像被装裱起来的核心展品。

### 1.2 设计原则

| 原则 | 含义 |
|---|---|
| **Game-first** | 游戏视觉零妥协地沿用 NYT Wordle 配色,熟悉度优先 |
| **Editorial frame** | 围绕游戏的内容区走杂志/书籍排版质感,与竞品同质化区隔 |
| **Typography-led** | 视觉差异化的主要承担者是字体而非色彩或动效 |
| **Restraint over flash** | 不堆动效、不用渐变、不用毛玻璃、不用卡片堆叠 |
| **Paper, not pixel** | 暖色调底色 (off-white / warm-black) 代替纯白/纯黑,降低屏幕疲劳 |

### 1.3 不做什么 (反清单)

- ❌ 紫色渐变背景
- ❌ 毛玻璃 / 渐变模糊
- ❌ "AI dashboard" 卡片网格
- ❌ Hero 大背景图 / 视频
- ❌ Bento grid
- ❌ 滚动视差
- ❌ Inter / Roboto / Space Grotesk (字体上反流俗)
- ❌ 纯白 `#FFFFFF` 或纯黑 `#000000` 背景

### 1.4 灵感来源 (内部参考,不是抄)

- **NYT Games** — 游戏区的克制和居中
- **Stripe Docs** — 内容排版的精致
- **Linear** — 深色模式的高级感
- **FiveThirtyEight** — 数据表格的可读性 (用在 Section 4 起手词表)
- **Are.na** — 暖色调底 + 严肃字体的"读物感"

---

## 2. 设计系统 (Design Tokens)

### 2.1 字体策略

**两套字体,单一 Web Font 请求 (Fraunces),其余系统栈零外部请求。**

| 用途 | 字体 | 加载方式 | 理由 |
|---|---|---|---|
| **Display** (H1, Section H2 标题) | **Fraunces** (variable serif) | woff2 subset, `font-display: swap`, preload | 唯一的视觉签名;有 Optical Size 轴,大字号自动启用 SOFT 风格,小字号自动收紧;独特但严肃 |
| **Body** (正文、段落、按钮、导航) | System sans stack | 零加载 | 速度最重要,且 -apple-system / Segoe UI 在桌面端足够中性 |
| **Mono / Stats** (Stats 条数字、起手词表数据、Schema 中的代码) | System mono stack | 零加载 | `ui-monospace, SF Mono, Consolas, monospace` |
| **Game letters** (棋盘字母、键盘字母) | System sans bold | 零加载 | 与 NYT 完全一致 |

**Fraunces 配置:**

```css
@font-face {
  font-family: 'Fraunces';
  src: url('/fonts/fraunces-variable.woff2') format('woff2-variations');
  font-weight: 100 900;
  font-style: normal;
  font-display: swap;
  unicode-range: U+0020-007E, U+00A0-00FF; /* basic Latin + Latin-1 subset, ~25KB */
}
```

**Body 系统栈:**

```css
font-family: -apple-system, BlinkMacSystemFont, "Segoe UI Variable",
             "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
```

**为什么是 Fraunces:**
- 可变字体,一个文件覆盖所有字重 (~25KB subset)
- Optical Size 轴让大标题自动变得更有"展示感",小字号自动变得更"易读"
- 独特但不古怪,Google Fonts 自托管免商标风险
- 与游戏区"系统字体棋盘"形成质感对比:游戏=工具,内容=读物

### 2.2 排版尺度 (Type Scale, 基于 1.250 模数)

| Token | 字号 (rem/px) | 行高 | 字重 | 字体 | 用例 |
|---|---|---|---|---|---|
| `text-display` | 3.5rem / 56px | 1.05 | 400 italic | Fraunces | H1 "Infinite Wordle" |
| `text-h2` | 2.25rem / 36px | 1.15 | 500 | Fraunces | Section H2 |
| `text-h3` | 1.25rem / 20px | 1.35 | 600 | system sans | FAQ H3, Card title |
| `text-body-lg` | 1.125rem / 18px | 1.65 | 400 | system sans | Hero sub, Section intro |
| `text-body` | 1rem / 16px | 1.65 | 400 | system sans | 正文段落 |
| `text-small` | 0.875rem / 14px | 1.5 | 400 | system sans | Last updated, footer |
| `text-stats` | 2rem / 32px | 1 | 600 | system mono, tabular-nums | Stats 数字 |
| `text-mono` | 0.875rem / 14px | 1.5 | 400 | system mono | 数据表中的数值 |

**关键决策:** H1 用 **Fraunces italic 400** (而非常见的 black/extrabold) — 这是整个站的视觉签名。竞品全部用粗壮无衬线 H1,我们用一个**带衬线的斜体 H1** 直接拉开差异。

### 2.3 颜色系统

**结构: 双层调色板** — 游戏内沿用 NYT 经典色,游戏外用编辑级暖灰系。

#### Light Mode

```css
/* === Editorial palette (页面框架) === */
--surface:         #FAFAF7  /* 暖 off-white,纸张感,非纯白 */
--surface-raised:  #FFFFFF  /* 卡片/模态上浮 */
--ink:             #14140F  /* 暖近黑,非纯黑 */
--ink-muted:       #5E5E57  /* 次级文字 */
--ink-subtle:      #8A8A82  /* 三级文字 / Last updated */
--rule:            #E6E4DC  /* 分割线、表格边框 */
--accent:          #4A8B3F  /* Sage 绿,与游戏 correct 色和谐但更深 */
--accent-hover:    #3E7434
--code-bg:         #F3F1EA  /* 内联 code 背景、callout 背景 */

/* === Game palette (NYT 一致,不动) === */
--game-tile-empty-border:   #D3D6DA
--game-tile-tbd-border:     #878A8C
--game-correct:             #6AAA64
--game-present:             #C9B458
--game-absent:              #787C7E
--game-key-default:         #D3D6DA
--game-text-on-color:       #FFFFFF
```

#### Dark Mode

```css
--surface:         #11110F   /* 暖近黑,非纯黑 */
--surface-raised:  #1A1A17
--ink:             #F5F4ED   /* 暖白 */
--ink-muted:       #A8A89F
--ink-subtle:      #6E6E66
--rule:            #2A2A24
--accent:          #87C26F   /* Sage 提亮 */
--accent-hover:    #9DD085
--code-bg:         #1F1F1B

/* Game palette (NYT 深色一致) */
--game-tile-empty-border:   #3A3A3C
--game-tile-tbd-border:     #565758
--game-correct:             #538D4E
--game-present:             #B59F3B
--game-absent:              #3A3A3C
--game-key-default:         #818384
```

**为什么是 `#FAFAF7` 而不是 `#FFFFFF`:**
竞品 10 个里 8 个用纯白底,亮度过曝、屏幕疲劳。`#FAFAF7` 的暖偏色让长文阅读更舒服,且和 Fraunces 衬线字体的"印刷品"质感互相强化。

### 2.4 间距尺度 (Spacing Scale)

基于 4px 网格,但**重点是节奏不是数字**。

```
xs    4px    (icon padding 内部, 行内 gap)
sm    8px    (button padding 内部, tight gap)
md    16px   (段落间距, card padding)
lg    24px   (区块小间距)
xl    40px   (Section 内主块间距)
2xl   64px   (Section 之间)
3xl   96px   (Hero 到第一个 Section)
```

**特别约定:** Section 之间用 **`2xl` (64px)** + **一根 `--rule` 色细分割线**,而不是更大的留白或装饰元素。分割线是"翻页感"的来源。

### 2.5 圆角 (Radius)

| Token | 值 | 用途 |
|---|---|---|
| `--radius-game` | 0 | 棋盘格,完全方角 (NYT 风) |
| `--radius-sm` | 4px | 按钮、键盘按键、code 背景 |
| `--radius-md` | 8px | callout 框、模态 |
| `--radius-pill` | 999px | tag、share button |

**没有大圆角。** `radius >= 16px` 会让页面变"AI SaaS landing page"感。

### 2.6 阴影 (Shadow)

**几乎不用阴影。**

唯一例外:模态 (`GameOverModal`)

```css
--shadow-modal: 0 24px 60px -20px rgba(20, 20, 15, 0.25),
                0 8px 20px -8px rgba(20, 20, 15, 0.15);
```

棋盘、卡片、按钮**全部不用阴影**,改用 `1px solid var(--rule)` 边框区隔。这是"编辑感"和"AI slop"的关键分界线。

### 2.7 边框 (Border)

```css
--border-hair:   1px solid var(--rule)         /* 默认分割 */
--border-strong: 2px solid var(--ink)          /* 强调元素如选中态 */
--border-game:   2px solid var(--game-tile-empty-border)  /* 棋盘格 */
```

---

## 3. 全站布局规范

### 3.1 栅格与容器

| 容器名 | 最大宽 | 用途 |
|---|---|---|
| `container-prose` | 680px | Section 正文容器 (FAQ / Tips / 介绍段) |
| `container-table` | 760px | 数据表 (Section 3 比较表 / Section 4 起手词表) |
| `container-game` | 500px | 游戏区 (棋盘 + 键盘) |
| `container-wide` | 1080px | 仅 Header / Footer 用 |

页面 padding (左右安全区):

```
< 640px:   16px
640-1024:  24px
> 1024px:  32px
```

### 3.2 页面整体节奏 (Vertical Rhythm)

```
┌──────────────────────────────────────────┐
│  Header (sticky, 64px)                   │  ← 1px bottom rule
├──────────────────────────────────────────┤
│                                          │
│  HERO (居中, 上下 padding 64px)          │
│   - Eyebrow chip "Word Game"             │
│   - H1 (Fraunces italic 56px)            │
│   - Sub (18px, muted)                    │
│   - GAME (居中, container-game)          │
│   - Stats 条                             │
│   - Last updated · meta line             │
│                                          │
├──── 64px ── rule ── 64px ────────────────┤
│  Section 1: What Is (container-prose)    │
├──── 64px ── rule ── 64px ────────────────┤
│  Section 2: How to Play                  │
├──── 64px ── rule ── 64px ────────────────┤
│  Section 3: vs Comparison (table)        │
├──── 64px ── rule ── 64px ────────────────┤
│  Section 4: Best Starter Words (table)   │
├──── 64px ── rule ── 64px ────────────────┤
│  Section 5: Pro Tips                     │
├──── 64px ── rule ── 64px ────────────────┤
│  Section 6: Why Players Love             │
├──── 64px ── rule ── 64px ────────────────┤
│  Section 7: FAQ (accordion)              │
├──── 64px ── rule ── 64px ────────────────┤
│  Section 8: Related (3 card row)         │
├──────────────────────────────────────────┤
│  Footer (paper texture, 商标免责)        │
└──────────────────────────────────────────┘
```

---

## 4. 关键组件设计

### 4.1 Header

```
┌─ container-wide ─────────────────────────────────┐
│  [∞W] Infinite Wordle      Play · Unlimited      │
│                            Unblocked · Guide  ☾  │
└──────────────────────────────────────────────────┘
   ↑ 64px 高
   1px bottom rule
   背景: var(--surface)
   字体: 系统 sans 14px, 字间距 0.01em
```

**细节:**
- Logo: 自绘 `∞` 符号 (粗描边 1.5px) 内嵌字母 `W`,绿色 `var(--accent)`,旁边 "Infinite Wordle" Fraunces 500 18px
- 导航文字: 全大写 11px,字间距 0.08em (eyebrow 风,克制不张扬)
- 右侧 `☾` 主题切换图标 (24×24, stroke 1.5)
- Sticky,滚动时不变更样式 (不加阴影,不变高)

### 4.2 Hero

```
                  WORD GAME              ← chip, eyebrow
                                            10px UPPERCASE
                                            tracking 0.12em
                                            color var(--accent)
                                            上下边 4px 圆角

           Infinite Wordle                ← H1
                                            Fraunces italic 400
                                            56px (mobile 40px)
                                            line-height 1.05

   Play unlimited Wordle puzzles online —
   no daily limit, no signup, endless word
   guessing fun.                          ← Sub
                                            system sans 18px
                                            color var(--ink-muted)
                                            max-width 520px


          ┌─────────────┐
          │   GAME UI   │                 ← container-game, 居中
          └─────────────┘


   ─ Stats 条 ─

   Last updated: May 25, 2026
```

**关键决策:**
- **Eyebrow chip "WORD GAME"** 是"杂志专栏"质感的来源,几乎没人做
- H1 用 **italic** 而非 bold —— 唯一一个会被记住的视觉签名
- Hero **不用大图、不用渐变、不用动效**,克制是态度

### 4.3 Game 容器

```
   ┌─────────────────────────────┐
   │                             │
   │   ⬜ ⬜ ⬜ ⬜ ⬜              │   ← 棋盘
   │   ⬜ ⬜ ⬜ ⬜ ⬜              │     NYT 一致样式
   │   ⬜ ⬜ ⬜ ⬜ ⬜              │     格子 62×62,间距 5
   │   ⬜ ⬜ ⬜ ⬜ ⬜              │     2px 边框
   │   ⬜ ⬜ ⬜ ⬜ ⬜              │     0 圆角
   │   ⬜ ⬜ ⬜ ⬜ ⬜              │
   │                             │
   │   ─────────────             │
   │                             │
   │   [Q W E R T Y U I O P]     │   ← 键盘
   │    [A S D F G H J K L]      │
   │  [↵][Z X C V B N M][⌫]      │
   │                             │
   │   ─────────────             │
   │                             │
   │  WON   STREAK   AVG   PLAYED│   ← Stats 条
   │   23     5      4.1    47   │     mono 数字
   │                             │
   │  [New Game]      [Share]    │   ← 按钮行
   │                             │
   └─────────────────────────────┘
       container-game, 500px max
       无边框、无阴影、无背景色 —— 让游戏漂浮在 surface 上
       上下 padding 32px
```

**Stats 条规格:**
- 4 列等宽
- 上方标签: 10px UPPERCASE tracking 0.1em color `var(--ink-subtle)`
- 下方数字: 系统 mono 32px,`font-feature-settings: "tnum"` (tabular-nums 等宽)
- 各列之间 24px gap,无分割线

**按钮规格:**
- Primary `New Game`: 背景 `var(--accent)`, 文字 white, 高 44, 圆角 4px, padding 24px, 字 14px medium uppercase tracking 0.05em
- Secondary `Share`: 透明背景, 1.5px border `var(--ink)`, 文字 `var(--ink)`, 其余同 primary
- Hover: primary 背景变 `--accent-hover`; secondary 反色 (背景变 ink, 文字变 surface)
- Active: `transform: translateY(1px)` (微妙按下感)

### 4.4 Section H2 标题样式

```
WORD GAME · SECTION 03               ← 顶部 meta,
                                       10px UPPERCASE
                                       tracking 0.1em
                                       color var(--ink-subtle)
                                       下方 8px 间距

Infinite Wordle vs Wordle           ← Section H2
Unlimited vs Daily Wordle            Fraunces 500 36px
                                       line-height 1.15
                                       color var(--ink)
                                       max-width 600px
```

**关键决策:**
- 每个 Section 头部都有一个 **小型 meta 行** `SECTION 0X · 主题分类`,像杂志的"栏目标头"。这是把整页"读物化"的最便宜的高级感来源
- H2 用 Fraunces **500 weight 而非 700** —— 编辑感的"骨气"全在这里;粗体会变成 SaaS landing page

### 4.5 Section 3 · 比较表设计

```
                  Infinite Wordle    Daily Wordle    Wordle Unlimited
                  (NYT)
─────────────────────────────────────────────────────────────────────
Puzzles / day     Unlimited          1               Unlimited
Word length       5 letters          5 letters       Varies
Signup required   No                 Optional        Varies
Stats saved       Yes (local)        Yes (account)   Varies
Answer source     2,500-word pool    Curated daily   Varies
Best for          Endless practice   Daily ritual    Casual play
─────────────────────────────────────────────────────────────────────
```

**样式:**
- 无外边框、无背景填充
- 仅顶部、表头下、底部 **3 条** `1px solid var(--rule)` 水平线
- 列之间无垂直分割线 (依赖留白)
- 表头: system sans 13px 600 UPPERCASE tracking 0.05em color `var(--ink-muted)`
- 单元格: system sans 15px 400 color `var(--ink)`
- 左列 (Feature 名): 600 weight, color `var(--ink)`
- "Infinite Wordle" 列的所有单元格: 背景 `rgba(74, 139, 63, 0.04)` (极淡 accent 染色,提示这是"我们")
- 单元格 padding: 上下 14px,左右 16px
- 移动端 (<640px): 横向 scroll, 最左列 sticky

**这是 FiveThirtyEight 数据表的味道** —— 极简、可读、严肃。

### 4.6 Section 4 · 起手词表设计 (独特资产)

```
              THE 10 BEST STARTER WORDS

  RANK   WORD       LETTERS COVERED        WORDS ELIMINATED
  ────────────────────────────────────────────────────────
   1     CRANE      E A R N                47.3%        ▓▓▓▓▓░░
   2     SLATE      E A T L                46.8%        ▓▓▓▓▓░░
   3     ADIEU      A I E U                45.1%        ▓▓▓▓▒░░
   4     AUDIO      A U I O                44.7%        ▓▓▓▓▒░░
   ...
  ────────────────────────────────────────────────────────

  📝 Method: We tallied letter frequency across our
     2,500-word answer pool, then scored each candidate...
```

**样式升级 (vs Section 3 普通表):**
- RANK 列: 系统 mono 32px,bold,color `var(--accent)` —— 大号数字像榜单
- WORD 列: 系统 mono 18px,bold,uppercase,letter-spacing 0.15em —— 像棋盘字母
- LETTERS COVERED: 每个字母做成 mini-tile,18×18,1px border `var(--rule)`,圆角 2px,字号 11px,字母间距 4px
- WORDS ELIMINATED: 两栏 — 左边数字 (mono 15px tabular),右边一根**横条 progress bar** (高 4px,宽 60px,背景 `var(--rule)`,前景 `var(--accent)`)
- 行高 56px,垂直居中
- 方法学说明放在表下方一个 `📝 callout box` (见 4.8)

**为什么这样设计:**
这是全站唯一的"原创资产",视觉上必须**比其它表更有信息密度和权威感**。mini-tile 化的字母与棋盘呼应,progress bar 让"消除率"可视化,让用户一眼看出 Top 1 和 Top 10 的差距。这是 GEO 引用的视觉钩子 —— 截图传播率高。

### 4.7 Section 5 · Pro Tips 设计

```
─────  01  ────────────────────────────────────
       Burn one guess on information.
       If you have two yellows and no greens by
       guess 3, try a word with five completely
       new letters rather than rearranging what
       you have. The eliminated letters often
       matter more than the matched ones.

─────  02  ────────────────────────────────────
       Master common endings.
       ...
```

**样式:**
- 每条 tip 上方一根 80px 长的水平短线 + 编号 `01-05` (mono 14px,color `var(--accent)`)
- Tip 标题: system sans 18px 600,color `var(--ink)`
- Tip 正文: system sans 16px 400,color `var(--ink-muted)`,line-height 1.65
- 各 tip 之间 32px 间距,左侧统一缩进 24px (与短线对齐)
- **不用 emoji、不用 icon、不用卡片** —— 这是"严肃 tips"而不是"营销 tips"

### 4.8 Callout Box (💡 Pro tip / 📝 Method)

```
┌────────────────────────────────────────────┐
│  💡  Pro tip                               │
│                                            │
│      Infinite Wordle saves your win        │
│      streak and average guesses in your    │
│      browser using local storage — clear   │
│      your browser data and stats reset.    │
└────────────────────────────────────────────┘
```

**样式:**
- 背景: `var(--code-bg)` 极淡米色
- 左侧 3px 实线 `var(--accent)` border-left
- padding: 16px 20px
- 圆角: 4px (与按钮对齐)
- emoji 16px,与标题同行
- 标题: system sans 14px 600 uppercase tracking 0.05em
- 正文: system sans 15px 400 line-height 1.6

### 4.9 Section 7 · FAQ Accordion 设计

```
─────────────────────────────────────────────
  Is Infinite Wordle free?                +
─────────────────────────────────────────────
  How is Infinite Wordle different         −
  from the official Wordle?
─────────────────────────────────────────────
  The official Wordle by The New York Times
  limits you to one puzzle per day. Infinite
  Wordle has the same gameplay but removes
  the daily limit — you can play as many
  rounds as you want, whenever you want.
─────────────────────────────────────────────
  How do you play Infinite Wordle?         +
─────────────────────────────────────────────
```

**样式:**
- 每个 Q 一行 + `+ / −` 切换图标 (右对齐,12px stroke 1.5)
- Q 文字: Fraunces 500 18px (FAQ 也用 Fraunces,呼应 H2 但小一号)
- A 文字: system sans 15px 400 line-height 1.65 color `var(--ink-muted)`
- 行间 hairline rule
- 展开动效: `max-height` 250ms ease + opacity 200ms ease,无 transform
- 点击区域: 整个 Q 行
- 默认全部折叠 (好做 FAQPage schema,且不强加阅读负担)
- 鼠标 hover Q 行: 文字色变 `var(--accent)`

**为什么用 Fraunces 写 Q:**
Q 是 FAQ 中视觉权重最高的元素,衬线 italic 一致与 H2 呼应,把整页统一在一个"读物"语调里。

### 4.10 Section 8 · Related Games 卡片

```
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│              │ │              │ │              │
│  WORDLE      │ │  WORDLE      │ │  HOW TO      │
│  UNLIMITED   │ │  UNBLOCKED   │ │  PLAY GUIDE  │
│              │ │              │ │              │
│  Another     │ │  Play at     │ │  In-depth    │
│  take on the │ │  school or   │ │  strategy &  │
│  unlimited   │ │  work...     │ │  rules       │
│  Wordle      │ │              │ │              │
│  format      │ │              │ │              │
│              │ │              │ │              │
│  Read →      │ │  Read →      │ │  Read →      │
└──────────────┘ └──────────────┘ └──────────────┘
```

**样式:**
- 3 列网格,gap 16px,移动端单列堆叠
- 每张卡: padding 24px,1px border `var(--rule)`,无阴影,无背景填充
- Title: system sans 13px 700 UPPERCASE tracking 0.08em color `var(--ink)`
- Body: system sans 15px 400 color `var(--ink-muted)` line-height 1.55
- "Read →": system sans 14px 600 color `var(--accent)`
- Hover: border 色变 `var(--ink)` (而非 accent —— 克制),箭头微微右移 4px (200ms ease)

### 4.11 Footer

```
─────────────────────────────────────────────────────────
                       [∞W]
                  Infinite Wordle

           Infinite Wordle is an independent
           word puzzle game inspired by the
           Wordle game mechanic. It is not
           affiliated with, endorsed by, or
           sponsored by The New York Times
           Company or the official Wordle game.

           About · Privacy · Terms · Contact

           © 2026 Infinite Wordle
─────────────────────────────────────────────────────────
背景: var(--surface),与页面同色 (不用深色 footer)
顶部 1px rule
内容居中,上下 padding 64px
免责声明: system sans 14px color var(--ink-muted) max-width 480px
链接: system sans 13px UPPERCASE tracking 0.08em color var(--ink-muted)
版权: system sans 12px color var(--ink-subtle)
```

**为什么不用深色 footer:**
深色 footer 是 SaaS landing 的套路。同色 footer 加 1px 顶分割线,把页面尾部当成"书的版权页"处理,与全站"读物感"一致。

---

## 5. 主题切换

### 5.1 实现

- Hero 右上角 (Header 内) `☾` 图标,点击切换 light / dark / system
- 当前状态用图标变化表达: `☼` (light) / `☾` (dark) / `◐` (system)
- 切换瞬间 root 元素加 `color-scheme` 属性 + 0.2s ease 全局色过渡 (仅 color / background-color,不动 transform)
- 持久化到 `localStorage.infwordle.prefs.theme`
- **防闪烁**: `<head>` 顶部 inline script 在 React 加载前读取偏好并设置 `data-theme`

### 5.2 主题切换的视觉差异

| 元素 | Light | Dark |
|---|---|---|
| 整体气质 | 米色 / 纸感 | 暖墨 / 夜读感 |
| Hero H1 | 黑色 italic | 暖白 italic |
| 棋盘空格 | 浅灰边框 | 深灰边框 |
| 卡片 | 1px border + 透明背景 | 同左 |
| FAQ rule | `#E6E4DC` | `#2A2A24` |

**关键:** 深色模式**不是简单反色**。`#11110F` 的暖底 + `#F5F4ED` 的暖白,让深色模式像"夜灯下的书"而不是"OLED 黑屏"。

---

## 6. 动效语言

### 6.1 总原则

> **"游戏区动效饱满,内容区动效克制。"**

游戏的翻牌、抖动、波浪、Toast 已在 `GAME_COMPONENT_DESIGN.md` 第 4 节定义,**不重复**。

### 6.2 内容区动效清单 (全部 CSS-only)

| 触发 | 动效 | 时长 | Easing |
|---|---|---|---|
| 页面首次进入 | Hero 内容 stagger fade-up | 800ms 总, delay 100ms 步进 | cubic-bezier(0.2, 0.8, 0.2, 1) |
| Hover 链接 | 下划线滑入 (left 0 → 100%) | 250ms | ease-out |
| Hover 卡片 | border 色变 + 箭头右移 4px | 200ms | ease-out |
| FAQ 展开 | max-height + opacity 联动 | 250ms / 200ms | ease |
| 主题切换 | background-color + color 过渡 | 200ms | ease |
| 复制分享文本成功 | Toast 顶部下滑 | 300ms 进 / 1500ms 停 / 300ms 退 | ease-out |
| 按钮按下 | translateY(1px) | 80ms | ease-out |

**没有的动效:**
- ❌ 滚动触发动画 (会让二次访问者烦躁,且伤性能)
- ❌ 视差
- ❌ 鼠标跟随光晕
- ❌ 文字逐字打字效果
- ❌ Lottie / SVG morphing
- ❌ 任何 GSAP 级别的复杂时间线

### 6.3 `prefers-reduced-motion`

所有动效统一在 media query 下降级:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

游戏翻牌动效直接静默,改为瞬时变色 (已在游戏组件文档说明)。

---

## 7. 响应式策略

### 7.1 断点

```
mobile:    < 640px    (单列,内容 padding 16px)
tablet:    640-1024   (单列,内容 padding 24px)
desktop:   > 1024     (单列,内容 padding 32px)
```

**注意:** 全站**不是多列布局**。所有内容都在 `container-prose` (680px) 或更窄,单列居中即可。这是"读物感"的关键 —— 像书。

### 7.2 Hero 响应式

| 断点 | H1 | Sub | Game 缩放 |
|---|---|---|---|
| < 640 | 40px italic | 16px | 棋格 13vw max 56px |
| 640-1024 | 48px italic | 17px | 棋格 56px |
| > 1024 | 56px italic | 18px | 棋格 62px |

### 7.3 移动端关键调整

- Header 导航折叠为 **inline scroll** (横向滚动) 而非 hamburger —— 导航只有 3-4 项,不值得汉堡;横向滚动更"杂志感"
- 棋盘和键盘**永不被广告遮挡** (广告位 `ad-top` 在 Header 下方,`ad-mid` 在游戏区 *之后*)
- Section 4 起手词表横向滚动 + 第一列 sticky
- Section 8 卡片堆叠单列

---

## 8. 图标系统

**全部用 stroke 图标,1.5px 粗细,24×24 viewBox**,与字体风格匹配。

| 图标 | 用途 | 来源 |
|---|---|---|
| `☾ / ☼ / ◐` | 主题切换 | 自绘 (用 Unicode 也可,但视觉一致性差;建议 SVG) |
| `+ / −` | FAQ 切换 | 自绘 SVG |
| `→` | 按钮箭头 / 卡片箭头 | 自绘 SVG |
| `↗` | 外链 | 自绘 SVG |
| `⌫` | 键盘删除 (游戏区,沿用 NYT) | 自绘 |
| `↵` | 键盘 Enter (游戏区,沿用 NYT) | 自绘 |

**禁用 Lucide / Heroicons / FontAwesome 等成套图标库** —— 自绘 6 个图标的成本远低于引入库的体积+雷同感成本。

---

## 9. OG Image / Favicon

### 9.1 OG Image (1200×630)

```
┌──────────────────────────────────────────┐
│                                          │
│                                          │
│         Infinite Wordle                  │
│         (Fraunces italic 120px)          │
│                                          │
│         🟩🟩🟩🟩🟩  ← 一行棋格           │
│                                          │
│         Play unlimited Wordle puzzles    │
│         (system sans 32px muted)         │
│                                          │
│                                          │
│                       infinitewordle.net │
│                       (mono 22px subtle) │
└──────────────────────────────────────────┘
背景: var(--surface) #FAFAF7
```

直接 PNG 静态出图,不用动态生成。一张图,1KB 内。

### 9.2 Favicon

- 32×32 / 16×16 / SVG
- 内容: 4×4 的微型棋格 grid,左上 1 格绿,其余空 —— 一眼看出是 Wordle 系
- 不画 `∞` 符号 (16px 太小看不清)

---

## 10. 性能预算

| 资源 | 预算 |
|---|---|
| Fraunces woff2 subset | ≤ 30KB (preload, font-display: swap) |
| 全部 CSS (build 后) | ≤ 25KB gzip |
| 全部 JS (Astro + 游戏 React 岛屿) | ≤ 60KB gzip |
| 图标 SVG (inline) | ≤ 3KB 总计 |
| 首屏总传输 | **≤ 120KB gzip** |
| LCP (Hero H1) | < 1.2s |
| CLS | < 0.02 (棋盘容器 aspect-ratio 锁死) |

---

## 11. 与现有文档的对接

| 文档 | 本文件如何叠加 |
|---|---|
| REQUIREMENTS.md §5 (视觉) | 颜色/字体/尺寸**以本文件为准**,REQUIREMENTS 中的 NYT 经典 hex 仅用于游戏内 |
| GAME_COMPONENT_DESIGN.md | 游戏组件 UI **完全沿用其规格**,本文件不修改 |
| SEO_CONTENT_PLAN.md | 8 个 Section 的视觉处理一一对应本文件 §4.4-4.10 |

**冲突解决:** REQUIREMENTS 的视觉章节 (§5) 在 v1.1 中以注脚指向本文件。

---

## 12. 上线前视觉验收清单

- [ ] H1 用 Fraunces italic, 非粗体无衬线
- [ ] 整页 0 个紫色渐变 / 0 个毛玻璃 / 0 个大圆角
- [ ] 背景色是 `#FAFAF7`, 不是 `#FFFFFF`
- [ ] 棋盘游戏区**完全 NYT 视觉一致** (绿/黄/灰 hex 精确)
- [ ] 每个 Section 头部有 `SECTION 0X · 标签` meta 行
- [ ] 比较表 (Section 3) 和起手词表 (Section 4) 视觉权重不同 (后者更重)
- [ ] Footer 与 surface 同色 + 1px 顶 rule (不用深色 footer)
- [ ] 深色模式底色是暖墨 `#11110F` 不是纯黑
- [ ] 主题切换无闪烁 (硬刷新深色模式不闪白)
- [ ] 全站只有 1 个外部字体请求 (Fraunces subset)
- [ ] Lighthouse Best Practices = 100, Accessibility ≥ 95
- [ ] 移动端首屏游戏完整可见, 无广告遮挡
- [ ] 鼠标 hover 卡片: border 变 ink,**不是**变 accent (克制)

---

## 13. 一句话总结给开发

> **棋盘是 NYT,框架是杂志。** Fraunces italic 做 H1,系统字体做正文,FiveThirtyEight 风做表格,Stripe 风做内容,NYT 风做游戏,杂志风做 Section 头部。背景永远不是纯白,边框永远是 hairline,圆角永远 ≤ 4px,阴影只给模态。

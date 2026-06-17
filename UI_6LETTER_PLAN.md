# /6-letter-wordle/ UI 设计方案 (frontend-design)

> 美学方向: 沿用全站 **Quiet Editorial** (见 UI_DESIGN_PLAN.md), 游戏区 NYT 视觉零妥协
> 本页唯一新挑战: 棋盘 5列→6列 的响应式重算 + 一张独特 SVG 走查图解
> 版本 v1.0 · 2026-06-17

---

## 1. 设计定调 (与全站一致, 不另起炉灶)

本页**不发明新风格** —— 完全复用现有设计系统 (Fraunces italic 标题 / 系统栈正文 / 暖 off-white `#FAFAF7` 底 / Sage accent / hairline rule / 暗色模式)。差异化已由全站字体+暖底承担, 本页只需把"6 字母"这件事在棋盘和一处独特图解上表达好。

**反清单 (继续遵守)**: 无紫色渐变 / 无毛玻璃 / 无 bento grid / 无 Hero 大图 / 非纯白纯黑底 / 不用 Inter·Roboto。

---

## 2. 页面布局 (单栏纵向, 游戏置顶)

```
┌─ Header (复用全站) ──────────────────────┐
│  Infinite Wordle        [nav]  [🌓 theme]  │
└────────────────────────────────────────────┘

   ── HERO (居中, 收窄到内容栏宽) ──
   H1: 6 Letter Wordle        ← Fraunces italic 400, text-display
   Sub: Guess the hidden six-letter word…  ← text-body-lg, ink-muted
   Last updated: Jun 17, 2026  ← text-small, ink-subtle

   ── GAME (居中, "被装裱的展品") ──
   [ 6×6 棋盘 ]   ← max-width 580 容器内居中
   [ 虚拟键盘 ]
   [ Stats 条 ]   [New Game] [Share]
   ── hairline rule ──

   ── EDITORIAL CONTENT (读物栏, max-width 680px 居中) ──
   ## What Is 6 Letter Wordle?      ← Fraunces 500, text-h2
   正文段落…                          ← 系统栈, text-body, 行高1.65
   ## How to Play … (含 HowTo)
   ## 6 vs 5 Letter (对比表)
   ## Best 6-Letter Starter Words (数据表, FiveThirtyEight 式)
   ## Watch It Get Solved  ←★ 内联 SVG 图解 (居中, 带 figure caption)
   ## Pro Tips
   ## FAQ (hairline 分隔的 Q/A 列表)
   ## More Ways to Play (内链卡片行)

┌─ Footer (复用全站, 含 NYT 免责) ───────────┐
└────────────────────────────────────────────┘
```

**节奏**: 游戏区与内容区之间用一条 `--rule` hairline + 大间距 (section-gap) 分隔, 强化"展品 vs 读物"的两层质感。内容区行宽收窄到 ~680px (约 70 字符/行), 提升长文可读性。

---

## 3. 棋盘 6 列响应式 (本页核心改动)

现状 5 列: `--tile-size:60px`, gap 5px → 板宽 320px。容器 max-width 580px。
移动端: `--tile-size: min(13vw, 56px)`。

**改为按列数驱动 (让 Board 组件通用化, 服务后续 4/7 字母页):**

```css
.gameRoot { --cols: 6; }              /* 由组件 prop 注入 */
.board { grid-template-columns: repeat(var(--cols), var(--tile-size)); }

/* 桌面: 6 字母用 56px 略小于 5 字母的 60px, 视觉更平衡, 板宽 = 6*56+5*5 = 361px */
:root { --tile-size: 56px; }

/* 移动端: tile 由"可用宽度 / 列数"推导, 避免 6 列溢出 */
@media (max-width: 500px) {
  .gameRoot {
    --tile-size: min(
      calc((100vw - 2*16px - (var(--cols) - 1) * var(--tile-gap)) / var(--cols)),
      56px
    );
  }
}
```

要点:
- **字号随 tile 缩放**: `font-size: calc(var(--tile-size) * 0.55)` 已是相对值, 自动适配, 无需改。
- **键盘宽度不随棋盘变** (键盘是 26 字母固定布局), 维持 max-width 580px, 与更宽的 6 列棋盘视觉协调。
- 翻牌/抖动/pop 动效**全部复用** (与列数无关)。
- 这套 `--cols` 方案让同一 Board/Row/Tile 组件直接支撑 4/6/7 字母页, 零重复。

---

## 4. 关键组件样式 (复用 + 微调)

| 组件 | 处理 |
|---|---|
| Header / Footer / ThemeToggle | 100% 复用 |
| Board / Row / Tile / Keyboard | 复用, 仅参数化列数 (见 §3) |
| Stats 条 | 复用 (system mono, tabular-nums) |
| 对比表 (6 vs 5) | 复用首页表格样式: hairline 边框, 表头 ink-muted, 斑马纹用 `--code-bg` 极淡 |
| 起手词数据表 | FiveThirtyEight 式: 数值列右对齐 + system mono + tabular-nums; 消除率列可加极细 sage 条形背景做"数据可视化" |
| FAQ | 复用首页 H3 + 段落, Q 之间 hairline 分隔 |
| 内链卡片 | 复用 "More Ways to Play" 卡片样式 |
| Callout 💡 Pro tip | `--code-bg` 底 + 左侧 2px sage 竖条 |

---

## 5. 独特资产: SVG 走查图解 (Section 5)

竞品几乎无人做真正图解 —— 这是视觉差异点。

**设计**: 一张 6×6 的"解题过程"棋盘 SVG, 展示从起手到解出的若干行, 每行用 NYT 游戏色 (correct `#6AAA64` / present `#C9B458` / absent `#787C7E`) 着色, 字母用系统 sans bold 白字。风格与棋盘一致 (圆角 4px tile), 但作为静态插画内联在内容流中, 配 `<figcaption>` 说明。

要点:
- **双主题**: 用 `currentColor` + CSS 变量让空 tile 边框在亮/暗模式自适应; 游戏色为固定值 (NYT 一致)。
- **轻量内联**: 纯 `<rect>` + `<text>`, 无外部依赖, 可直接嵌入 .astro。
- **响应式**: `viewBox` + `width:100%; max-width:360px`, 居中。
- 字母选真实可解的一局 (如 STARED → 最终答案), 与正文走查文字一一对应。

→ 我接下来直接生成这张 SVG。

---

## 6. 动效 (克制)

- 页面载入: Hero H1 + sub 轻微 stagger fade-up (复用首页, animation-delay 50/120ms), 仅此一处编排动效。
- 棋盘交互动效 (翻牌/pop/shake) 复用游戏组件, 不新增。
- 不做滚动视差、不做滚动触发的花哨入场 —— 符合 "Restraint over flash"。

---

## 7. 无障碍 / 性能

- 棋盘 `role="grid"`, tile `aria-label` 含字母+状态 (复用)。
- 对比/数据表用真实 `<table>` 语义。
- SVG 加 `<title>`/`<desc>` 供读屏。
- 内联关键 CSS (Astro `inlineStylesheets:'auto'` 已配), 6 字母词库懒加载, 不阻塞首屏。
- 目标 Lighthouse ≥95 (对齐全站)。
```

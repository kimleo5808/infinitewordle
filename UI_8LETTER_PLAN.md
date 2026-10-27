# /8-letter-wordle/ UI 设计方案 (frontend-design)

> 美学方向: 沿用全站 **Quiet Editorial**(见 `UI_DESIGN_PLAN.md`),游戏区保持 NYT 经典配色
> 本页新挑战: 8 列棋盘的首屏高度预算 + 一张让人记住的「候选词漏斗」单元图
> 配套: `SEO_8LETTER_PLAN.md` · 版本 v1.0 · 2026-10-27

---

## 1. 设计定调

**不另起风格。** 完全复用现有设计系统:
- 标题 Fraunces(`--font-display`),正文系统字体栈
- 暖白底、Sage 绿 accent(`--accent`)、hairline 分隔线
- 亮暗两套主题

**本页让人记住的一件事:** Section 3 的「候选词漏斗」。用小方格直接画出「开局后还剩多少个词」:
- 4 字母一行有 123 个灰格
- 8 字母一行只剩 5 个格

不用读数字就能看懂「字母越多,每一猜信息越多」。方格本身就是 Wordle 的视觉语言,和站点调性一致。

**反清单(继续遵守):** 无紫色渐变、无毛玻璃、无 bento grid、无 Hero 大图、不用 Inter / Roboto 做标题。

---

## 2. 页面布局

```
┌─ Header(复用全站)─────────────────────────┐
└──────────────────────────────────────────┘
 ═══════════ 第一屏:只有游戏 ═══════════
   H1: 8 Letter Wordle          ← Fraunces, text-display
   Sub: Guess the hidden eight-letter word…  ← 1 行(桌面)/ 2 行(手机)
   ┌──────────────────────────┐
   │   8 × 6 棋盘              │
   │   虚拟键盘                │
   │   [New Game]  [Share]     │
   └──────────────────────────┘
 ═══════════ 第二屏起:SEO 内容 ═══════════
   ── hairline ──
   Section 01 · Overview · Updated Oct 2026   ← eyebrow,Last updated 放这里
   ## What Is 8 Letter Wordle?
   ## How to Play(5 个 H3 步骤)
   ## Is It Harder?  ← ★ 图 B:候选词漏斗
   ## vs 5-Letter(对比表)
   ## Best Starter Words(数据表)
   ## How Answers Are Built  ← 图 C:重复字母柱状图
   ## Watch It Get Solved  ← 图 A:走查棋盘
   ## 6 Tips
   ## FAQ
   ## More Ways to Play(卡片行)
┌─ Footer(复用全站,含 NYT 免责)────────────┐
└──────────────────────────────────────────┘
```

- 游戏区: `container-game`,最大宽 580px。
- 内容区: `container-prose`,约 680px,每行约 70 字符。
- 沿用 7 字母页的结构类名: `section section--rule`、`section-meta`、`section-h2`、`.steps`、`figure.example`。

---

## 3. 首屏高度预算(本页核心)

首屏检验标准(需求文档 5.2): 在 1920×1080 和 390×844 两个视口下,**不滚动就能看到并操作完整游戏**(棋盘 + 整个键盘)。

### 3.1 棋盘尺寸

现有公式(`game.module.css`)已经按 `--cols` 推算格子大小,8 列不用改公式:

| 视口 | 格子 | 棋盘宽 | 棋盘高(6 行) |
|---|---|---|---|
| 桌面(>500px) | 60px | 8×60 + 7×5 = **515px**(容器 580px 内 ✓) | 6×60 + 5×5 = 385px |
| 390px 手机 | (390 − 32 − 35) / 8 = **40.4px** | 358px | 6×40.4 + 25 = 267px |

手机上格内字号 = 40.4 × 0.55 ≈ 22px,可读。

### 3.2 纵向预算(估算,实现后以截图为准)

| 区块 | 桌面 | 390 手机 |
|---|---|---|
| Header | ~64 | ~56 |
| H1 + 副标题 + 间距 | ~130 | ~110 |
| 棋盘 | 385 | 267 |
| 棋盘与键盘间距 | 16 | 16 |
| 键盘(3 行) | ~190 | ~180 |
| **键盘底边位置** | **~785px** | **~630px** |
| 可视高度 | ~950(Chrome 去掉工具栏) | 844(Safari 带工具栏时约 660) |

两端都放得下。手机在 Safari 工具栏展开时只剩约 30px 余量,所以:
- 副标题手机端控制在 2 行内
- 首屏不再放任何别的元素

### 3.3 预留高度要按 8 列单独调

`.game-reservation` 现在固定 `min-height: 800px`(手机 760px),这是按 5 字母 56px 大格子算的,用来防 CLS。8 字母在手机上格子只有 40px,棋盘矮了约 94px。

**如果照搬 760px,游戏下面会空出一大块,SEO 内容被往下推。**

做法: 给本页的预留容器加修饰类(如 `.game-reservation--8`),手机端 min-height 按实测高度设定。实现时先测量,再定数值。

---

## 4. 第二屏内容区组件

全部复用现有样式,不新增组件类型:

| 用途 | 复用 | 说明 |
|---|---|---|
| Section 眉标 | `.section-meta` | "Section 03 · Original research" |
| 定义段 | `.lead` | Section 1 的 45 词定义 |
| 数据钩子 | 左侧 accent 竖线引用块(global.css 现有 `border-left: 3px solid var(--accent)` 样式) | Section 3 / 5 的段首数据句 |
| 步骤 | `.steps` / `.step__num` | Section 2、Section 7 |
| 数据表 | 现有表格样式(同 7 字母页 Section 4) | Section 4、5,数字列用 `--font-mono` 右对齐 |
| FAQ | 现有 hairline 分隔 Q/A 列表 | Section 9 |
| 内链卡片 | 现有 related-card | Section 10 |

**短段落在视觉上的配合:**
- 段间距保持现有 `p + p` 间距,不压缩
- 每个 H3 下最多 2 段,超出就拆成列表

---

## 5. 配图(5 张,全部由脚本生成)

### 图 A · 走查棋盘 `public/8-letter-wordle-example.svg`

- 尺寸: viewBox **403 × 305**(8 列 × 44px 格 + 5px 间距 + 8px 边距;6 行,后 3 行空格)
- 内容: CALORIES → FOUNTAIN → MOUNTAIN,三行着色
  - 行 1: ⬜🟨⬜🟨⬜🟨⬜⬜
  - 行 2: ⬜🟩🟩🟩🟩🟩🟩🟩
  - 行 3: 全绿
- 样式: 完全照 `7-letter-wordle-example.svg`。NYT 三色;空格描边用 `prefers-color-scheme` 切换暗色;带 `<title>` / `<desc>`。
- 位置: Section 7,`figure.example`,带 figcaption。

### 图 B · 候选词漏斗(单元图)`public/charts/words-left-by-length.svg` ★

- 尺寸: 800 × ~420
- 结构: 5 行(4 到 8 字母),每行左侧标签 "4 letters",右侧画 N 个小方格,N = 开局后平均剩余候选数(四舍五入)
  - 4 字母 123 格,5 字母 61 格,6 字母 22 格,7 字母 10 格,8 字母 5 格
  - 每格 10px,间距 2px,一行超宽就自动折行
- 配色: 4–7 字母用灰格(`#9aa0a6`);**8 字母用绿格**(`#6aaa64`)突出本页主角;每行末尾写数值
- 标题(图内): "Words still possible after one strong guess"
- 脚注(图内小字): 数据来源和模拟方法一句话
- 位置: Section 3,紧跟数据钩子段

### 图 C · 重复字母占比 `public/charts/repeat-letters-by-length.svg`

- 尺寸: 800 × ~320
- 横向柱状图,5 根柱: 19.5% / 32.3% / 50.2% / 67.5% / 80.4%;8 字母柱用 accent 色,其余灰
- 标题: "Share of answers with a repeated letter"
- 位置: Section 6

**图 B、C 的主题适配:** 照 `scripts/generate-blog-charts.mjs` 的做法:
- 背景透明
- 文字和线条用 `currentColor`
- 填充色用和 CSS 变量对应的固定色板

两张图由新脚本 `scripts/generate-length-stats.mjs` 从 `src/data/length-stats.json` 生成,数字和正文同源,不会对不上。

### 图 D · Hub 缩略图 `public/thumbs/letters-8.svg`

- 照 `letters-7.svg` 的样式: 16px 格、2px 间距、一行着色 + 下方空行
- viewBox 宽度从 136 改为 **154**(多一格)
- 实现时检查 `/games/` 卡片里 `.card__thumb` 的缩放,8 格不能被压扁或裁切

### 图 E · OG 分享图 `public/og/8-letter-wordle.png`

- 1200 × 630 PNG,源文件 `public/og/8-letter-wordle.svg`,用 resvg 渲染(扩展 `scripts/build-og.mjs`)
- 版式: 左上 "8 Letter Wordle"(衬线字体)+ 一行副标题;下方一整行 8 格 MOUNTAIN 全绿;暖白底
- resvg 渲染时默认字体是 Georgia,和现有 `og-image.svg` 一致
- 通过 `Layout` 的 `ogImage` 属性传入

### 所有图片通用

- `<img>` 写明 `width` / `height`(防 CLS)
- 第二屏的图全部 `loading="lazy"`
- alt 如实描述画面,例如图 B: "Rows of small squares showing how many answers remain after one strong guess: 123 for 4-letter words, falling to 5 for 8-letter words."

---

## 6. 动效

不新增动效。游戏翻牌动画沿用现有的,`prefers-reduced-motion` 下关闭。

---

## 7. 无障碍与性能

- 键盘和触屏双输入沿用 `GameBoard`
- 8 字母词库按需动态导入(`words.ts` 的 loader),首页不会加载
- 51,627 词的合法猜测表实测 568KB(gzip 后 173KB,7 字母是 420KB)。**空闲时预取**(沿用 `prefetchValidGuesses`),不阻塞首屏
- 移动端 Lighthouse Performance ≥ 95
- SVG 图带 `role="img"` + `<title>` / `<desc>`

---

## 8. 验收截图

| 截图 | 检查点 |
|---|---|
| 1920×1080 亮色 | 首屏看到完整棋盘和键盘;下方紧接 Section 1 |
| 1920×1080 暗色 | 三张图在暗色下文字可读、描边可见 |
| 390×844 亮色 | 键盘完整可见;游戏下方没有大块空白 |
| 390×844 第二屏起 | 图 B 折行正常,表格不撑破页面宽度 |
| `/games/` 卡片区 | 8 字母缩略图不变形 |

---

## 9. 实现记录(2026-10-27)

- 图 B、图 C 改为两套尺寸:桌面 640 宽(和正文栏同宽,字号不缩),手机 360 宽(标签移到方格上方),页面用 `<picture>` 在 500px 断点切换。800 宽版本在手机上会缩到约 6px 字号,看不清。
- 图 B 的小数部分画成窄条(5.5 = 5 个整格 + 半格),不再四舍五入。
- 实测首屏:1920×1080 键盘底边 755px、按钮也在首屏;390×844 键盘底边 650px,游戏内容高 655px,`.game-reservation--8` 手机端设 660px。
- 起手词表在手机上去掉进度条、缩小字母格,390 宽下不再横向滚动。
- 暗色模式下 `/charts/` 图片沿用博客图的浅色底(`global.css`)。


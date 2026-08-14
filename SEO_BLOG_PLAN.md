# SEO_BLOG_PLAN.md — 博客集群规划

> 方法论: Backlinko Skyscraper 2.0 + GEO · 调研日期 2026-08-14 · 状态: **待确认,未实施**

本文档唯一职责: **博客集群的选题、关键词、结构、配图方案**。
与既有文档的关系: 页面文案权威仍是 `SEO_CONTENT_PLAN.md`,视觉权威仍是 `UI_DESIGN_PLAN.md`,本文档只管博客。

---

## 0. 先说清楚: 这批文章的首要目标不是排名

站点现状(2026-08-14 实测):

| 指标 | 数值 | 含义 |
|---|---|---|
| GSC 已收录 | **4 / 670** | Google 认为 96% 的页面不值得收录 |
| AdSense | 「低价值内容」拒审 | 原创页占比过低 |
| 原创编辑页 | 约 27 页 | 其余 642 页是程序化词表 |

所以这批文章的排序目标是:

1. **提升原创内容占比** — 让 AdSense 审核员看到的不再是「一个词表农场」
2. **建立主题权威** — 给程序化词表页提供内链上游,帮它们脱离「孤立低质页」判定
3. **长尾排名** — 排在第三位,不是第一位

**Reality check(Backlinko workflow 02 Step 2.5)**:以站点当前的域名强度,`wordle tips`(QuillBot DR 80+ 在排)、`wordle strategy` 这类头部词属于 3+ Brutal,12–18 个月都未必能碰。因此下面所有选题**一律避开头部词**,全部选择「我方有独家数据、竞品结构上做不出」的长尾角度。这不是保守,这是唯一有胜算的打法。

---

## 1. 竞品调研结论

实测抓取(2026-08-14):

| 竞品 | 文章 | 正文词数 | 表格 | 标题数 | 数据来源 |
|---|---|---|---|---|---|
| quillbot.com | Wordle Tips (15 tricks) | 3,500–4,000 | 1 | 20 | 静态词表 |
| thewordbee.com | Hard Mode Guide | ~1,445 | 0 | 45 | 无数据,纯经验 |
| puzzlecottage.com | Wordle Statistics | ~1,241 | 4 | 12 | 静态 2,315 词表 |
| wordlesolver.best | Letter Frequency Chart | ~1,015 | 1 | 24 | 静态词表 |
| stuckonaword.com | Best Starting Words | ~650 | 1 | 6 | 静态词表 |

**三个可利用的结构性弱点**:

1. **除 QuillBot 外无人超过 1,500 词。** 要求的 2,500+ 直接越过 90% 的竞品。
2. **所有竞品的数据都来自那份静态的 2,315 词答案池。** 没有一家做时间序列 —— 因为他们没有带日期和题号的完整存档。我们有 1,882 条。
3. **没有一家的数据会自动更新。** 我们的 bot 每天补一条,文章里的数字可以做成构建时计算,永远是最新的。这是 E-E-A-T 的「时效性」信号,也是竞品抄不走的。

---

## 2. 独家数据资产清单(已实测验证)

写文章前先确认弹药是真的。以下每一条都跑过数据:

| # | 发现 | 数据 | 竞品能否复现 |
|---|---|---|---|
| D1 | 答案池将尽 | 2,296 词池已用 1,812,剩 **484** | 否 — 需完整存档比对 |
| D2 | NYT 已开始复用老答案 | 2025 年 **0** 次,2026-02 起 **21** 次;首个 CIGAR(也是 #0),间隔 1,689 期 | 否 — 需带日期存档 |
| D3 | S 结尾陷阱 | 词库 29.4% → 答案池 1.6% → 实际答案 **1.5%**(28/1,882) | 部分 — 但三层对比是我方独有 |
| D4 | 「周几更难」不成立 | 周日稀有字母 33.3% vs 周二 24.3%,重复字母 25–36% 无规律 | 否 — 需按星期分组的历史数据 |
| D5 | 经典起手词履历 | ADIEU/ROATE/SALET **从未**当过答案;CRANE #732、SLATE #548 当过 | 否 |
| D6 | 字母干旱期 | X 已 **206** 期未现,J 55 期,Q 50 期 | 否 |
| D7 | 重复字母率逐年升 | 2024 年 27% → 2026 年 **38%** | 否 |
| D8 | 首尾字母分布 | E 结尾 375 次(19.9%),Y 结尾 261 次;S 开头 281 次 | 部分 |

> ⚠️ D2 的教训: 规划前必须先跑数据。我原本假设「Wordle 从不重复答案」,数据直接推翻,而且发现站内已上线的文案写错了(已修,commit `5fcd961`)。**任何一篇文章的核心论点在动笔前都要先跑一遍验证。**

---

## 3. URL 架构

三层 hub-spoke,遵守 Backlinko 的层级规则(不超过 3 级,slug 关键词前置、无停用词、无日期)。

```
/
├── /blog/                                    [Hub — 博客首页,列表 + 分类]
│   ├── /blog/wordle-answer-database/         [P0 · D1+D2 · 旗舰]
│   ├── /blog/wordle-plural-answers/          [P0 · D3]
│   ├── /blog/wordle-difficulty-by-day/       [P0 · D4]
│   ├── /blog/wordle-starting-word-history/   [P1 · D5]
│   ├── /blog/wordle-rare-letters/            [P1 · D6]
│   └── /blog/wordle-double-letters/          [P1 · D7]
│
└── (既有落地页 — 博客向下链接的目标)
    /wordle-answers/  /wordle-repeated-answers/  /best-wordle-starting-words/
    /hardest-wordle-answers/  /wordle-solver/  /words/  /how-to-play/
```

**为什么用 `/blog/` 而不是 `/hub/`**: 站点是游戏站不是 SaaS,`/blog/` 对读者和审核员都更直白。审核员找「这站有没有真人写的内容」时,`/blog/` 是他们第一个点的地方。

---

## 4. 选题总表

| # | Slug | 标题 (H1) | 核心关键词 | 模板 | 意图 | 独家数据 | 优先级 |
|---|---|---|---|---|---|---|---|
| 1 | `/blog/wordle-answer-database/` | Wordle Is Running Out of Words — and the NYT Has Quietly Started Reusing Them | `how many wordle answers are left` | Opinion/Analysis | 信息 | D1+D2 | **P0** |
| 2 | `/blog/wordle-plural-answers/` | Why Wordle Almost Never Ends in S (and What to Guess Instead) | `wordle plural answers` | Pillar | 信息 | D3+D8 | **P0** |
| 3 | `/blog/wordle-difficulty-by-day/` | Is Wordle Harder on Some Days? We Checked All 1,882 Puzzles | `is wordle harder on certain days` | Opinion/Analysis | 信息 | D4 | **P0** |
| 4 | `/blog/wordle-starting-word-history/` | Has Your Wordle Starting Word Ever Been the Answer? | `wordle starting word answer history` | Techniques | 信息 | D5 | P1 |
| 5 | `/blog/wordle-rare-letters/` | The Letters Wordle Keeps Forgetting: J, Q, X, Z by the Numbers | `wordle rare letters` | Pillar | 信息 | D6 | P1 |
| 6 | `/blog/wordle-double-letters/` | Wordle's Double-Letter Problem Is Getting Worse | `wordle double letter words` | Opinion/Analysis | 信息 | D7 | P1 |

### 内部竞争规避(重要)

站点已有落地页会和博客抢词,必须明确切分:

| 既有落地页 | 它守的词 | 冲突风险文章 | 切分方式 |
|---|---|---|---|
| `/wordle-repeated-answers/` | `wordle repeated answers` | #1 | #1 打 **`how many answers are left`**(库存视角),落地页守 **`repeated answers`**(重复现象)。#1 正文只用一次「repeat」相关词,并把该词的锚文本全部指向落地页 |
| `/best-wordle-starting-words/` | `best wordle starting words` | #4 | #4 打 **`has X ever been the answer`**(历史履历),完全不出现「best starting words」作为 H2 |
| `/hardest-wordle-answers/` | `hardest wordle answers` | #3 | #3 打 **按日期的难度分布**,不做「最难答案排行」 |
| `/words/` 词表集群 | 各类 `5 letter words with X` | #5 | #5 讲**答案里**的稀有字母频率,不列词表,列表需求全部内链到词表页 |

---

## 5. 每篇文章的结构大纲

> 通用规范(全部 6 篇适用)
> - 正文 **≥2,500 词**
> - 段落 **≤3 句**,单段不超过 60 词(GEO: 单一观点段落更易被 LLM 引用)
> - 层级 **H2 ≥6 个,每个 H2 下 2–4 个 H3,关键处下沉 H4**
> - 每 500 词至少 1 个**带出处的统计数字**
> - 至少 2 段 **quotable block**: 自足、<50 词、含可引用事实
> - 1 个 **"What is X?"** 块(LLM 高频引用)
> - 结尾 FAQ **5–7 问**,每答 30–80 词且自足
> - 作者署名 + 「最后更新」日期 + 方法论说明(数据来源、样本量、计算方式)

---

### 文章 1 · Wordle Is Running Out of Words(旗舰)

```
Target keyword:   how many wordle answers are left
搭配长尾:          will wordle run out of words / wordle answer list remaining
Template:         Opinion / Analysis
Slug:             /blog/wordle-answer-database/
Word count:       3,000–3,200
Unique asset:     D1 + D2 — 484 词剩余量 + 21 次复用的完整时间线
```

**开场三段式**
- 统计钩子: 「Wordle 的答案池还剩 484 个词。按每天一个,2027 年底见底。」
- 承诺: 读完你会知道 NYT 已经怎么应对了,以及这对你的猜词策略意味着什么
- What You'll Learn: 5 条

**正文骨架**

```
H2  What Is the Wordle Answer Pool?          ← "What is X" 块,LLM 引用锚点
    H3  2,315 words, curated by hand
    H3  Why the pool is smaller than the dictionary
        H4  11,324 valid guesses vs 2,296 answers

H2  How Much Is Left: The Count             ← 核心数据 1
    H3  1,812 used, 484 remaining
    H3  What the remaining words look like   ← 表格: 剩余词样例 + 常见度
    H4  Words you would expect to have seen but haven't

H2  The NYT Blinked First: Repeats Started in February 2026   ← 核心数据 2,最强段落
    H3  Zero repeats in 1,688 puzzles
    H3  CIGAR came back — the word that started it all
        H4  #0 (2021-06-19) → #1689 (2026-02-02), 1,689 puzzles apart
    H3  The full repeat timeline               ← 表格: 全部 21 次,含题号/日期/间隔
    H3  What they chose to reuse               ← 分析: 几乎全是 2021 年的老答案

H2  Why This Changes Your Guessing Strategy
    H3  "It hasn't been used" is no longer proof
    H3  Old answers are back in play — which ones
    H3  How to use the archive when you're down to two candidates

H2  What Happens When the Pool Runs Out
    H3  Three things the NYT could do
    H4  Expand the pool / rotate fully / accept repeats
    H3  What the repeat data suggests they've chosen

H2  Methodology                              ← E-E-A-T 必需
    H3  Data source, sample size, how "repeat" is defined

H2  FAQ (6 问)
```

**配图方案(SVG)**
| 图 | 类型 | 内容 |
|---|---|---|
| 封面 | 概念图 | 一排 Wordle 格子,大部分填满(已用),末尾少数空格(剩余),下方标 `484 left` |
| 图1 | 面积图 | 2021–2027 答案池消耗曲线,含预测虚线到耗尽点 |
| 图2 | 时间线 | 21 次复用的双点连线图(首次 → 再次),横轴题号 |
| 图3 | 柱状图 | 按年份的复用次数: 2021–2025 全 0,2026 突增到 21 |
| 图4 | 网格图 | 剩余 484 词按首字母分布的热力网格 |

**内链**
| 锚文本 | 目标 | 位置 | 类型 |
|---|---|---|---|
| full list of past Wordle answers | `/wordle-answers/` | H2 #2 | 落地页 |
| how repeats work | `/wordle-repeated-answers/` | H2 #3 | 落地页(守词) |
| Wordle Solver | `/wordle-solver/` | H2 #4 | 工具 |
| hardest answers so far | `/hardest-wordle-answers/` | H2 #5 | 落地页 |
| blog hub | `/blog/` | 面包屑 | hub |

---

### 文章 2 · Why Wordle Almost Never Ends in S

```
Target keyword:   wordle plural answers
搭配长尾:          does wordle use plurals / wordle words ending in s
Template:         Pillar Guide
Slug:             /blog/wordle-plural-answers/
Word count:       2,800–3,000
Unique asset:     D3 三层漏斗 — 词库 29.4% → 答案池 1.6% → 实际 1.5%
```

**核心论点**: 玩家最常犯的错是猜复数。数据显示这几乎总是错的,而且原因不是巧合,是答案池被人工剔除过。

```
H2  The Trap: Why Everyone Guesses Plurals
H2  The Numbers: Three Layers of Filtering        ← 独家漏斗图
    H3  Layer 1 — the full dictionary: 3,340 of 11,324 end in S (29.4%)
    H3  Layer 2 — the answer pool: 36 of 2,296 (1.6%)
    H3  Layer 3 — what actually appeared: 28 of 1,882 (1.5%)
    H4  The 28 exceptions, listed                 ← 表格
H2  What Wordle Answers End In Instead
    H3  E dominates: 375 answers (19.9%)
    H3  Y is second: 261
    H3  The full ending-letter ranking            ← 表格 A–Z
H2  How to Use This on a Real Board
    H3  When a yellow S appears — where to put it
    H3  S is the most common FIRST letter (281 answers)
    H4  The asymmetry: common at the front, absent at the back
H2  Does This Apply to Other -S Words?
    H3  Verbs ending in S (PRESS, GLASS, CROSS)
    H3  Why those survive the filter
H2  Methodology
H2  FAQ (6 问)
```

**配图(SVG)**: 封面(五格 Wordle,末格 S 被划掉)· 三层漏斗图 · 结尾字母 A–Z 柱状图 · 首字母 vs 尾字母对比双向条形图 · 28 个例外的网格

---

### 文章 3 · Is Wordle Harder on Some Days?

```
Target keyword:   is wordle harder on certain days
搭配长尾:          wordle hardest day of week / wordle difficulty pattern
Template:         Opinion / Analysis(辟谣型)
Slug:             /blog/wordle-difficulty-by-day/
Word count:       2,500–2,700
Unique asset:     D4 — 1,882 期按星期分组
```

**核心论点**: 「周几更难」是玩家社区流传很广的说法。全量数据显示差异存在但小到没有实战意义 —— 这是一篇诚实的辟谣文,可信度本身就是差异化。

```
H2  The Claim: "Wordle Is Harder on Mondays"    ← 先如实呈现社区说法
H2  How We Measured Difficulty Without Guess Data
    H3  Three proxies: rare letters, repeated letters, vowel count
    H3  Why we can't use NYT's own win-rate data
H2  The Results, Day by Day                      ← 独家表格
    H3  Rare letters: Sunday 33.3% vs Tuesday 24.3%
    H3  Repeated letters: no consistent pattern (25–36%)
    H3  Vowel count: flat across all seven days
H2  So Is the Pattern Real?
    H3  Why a 9-point spread isn't what it looks like
    H4  Sample size per weekday: only ~234 puzzles
H2  What Actually Predicts a Hard Wordle
    H3  Rare letters in position 1
    H3  Repeated letters — the real difficulty driver
    H3  Words with no common consonant cluster
H2  Methodology
H2  FAQ (5 问)
```

**配图(SVG)**: 封面(七个格子代表一周,颜色深浅表难度)· 星期 × 三指标分组柱状图 · 误差棒图(展示样本量不足)· 难度因子排序图

---

### 文章 4–6(P1,结构同规格,此处列要点)

**#4 Has Your Starting Word Ever Been the Answer?**
- 核心反差: ADIEU、ROATE、SALET 这些被推荐了五年的起手词**一次都没当过答案**
- 表格: 30 个常见起手词 × 是否当过答案 × 题号日期
- 配图: 起手词履历表 · 消除率 vs 是否当过答案的散点图

**#5 The Letters Wordle Keeps Forgetting**
- 核心数据: X 已 206 期未现;J/Q/Z 的完整出现间隔分布
- 表格: 26 字母 × 出现次数 × 最近一次 × 最长干旱期
- 配图: 字母干旱期条形图 · 26 字母出现频率热力图 · JQXZ 出现时间轴

**#6 Wordle's Double-Letter Problem Is Getting Worse**
- 核心趋势: 2024 年 27% → 2026 年 38%
- 表格: 按年重复字母率 · 最常重复的字母(E×130, O×62, L×61)
- 配图: 年度趋势折线图 · 重复字母排行 · 重复位置分布图

---

## 6. SVG 配图规范

**为什么全部用 SVG**: 站点已有 `public/*.svg` 的先例(游戏示例图),矢量图在暗色模式下可用 `currentColor` 自适应,体积比 PNG 小一个数量级,且数据图可由脚本从真实数据生成 —— 数据更新时图跟着更新,这是竞品的静态截图做不到的。

**规范**
- 尺寸: 封面 1200×630(复用 OG 图比例),内容图 800×450
- 配色: 沿用 `UI_DESIGN_PLAN.md` 的调色板 —— 游戏色(绿 `--color-game-correct` / 黄 `--color-game-present` / 灰)只用于表示 Wordle 格子,数据图用中性色 + `--accent`
- 主题自适应: 文字与描边用 `currentColor`,背景透明,不硬编码黑白
- 字体: 不嵌入字体,用 `font-family: ui-sans-serif, system-ui` 避免加载
- 可访问性: 每张图带 `<title>` 和 `<desc>`,页面上配 `<figcaption>`
- 生成方式: 新建 `scripts/generate-blog-charts.mjs`,从 `src/data/*.json` 读真实数据输出到 `public/blog/`,与词表生成脚本同一模式

每篇 **1 张封面 + 3–5 张内容图**,6 篇合计约 **30 张**。

---

## 7. 技术实现要点

站点目前**没有**任何博客基础设施,需要新增:

| 项目 | 说明 |
|---|---|
| 内容集合 | `src/content/blog/` + `src/content.config.ts`(Astro 5 content layer),frontmatter 含 title/description/keyword/publishDate/updatedDate/author/cover |
| MDX | 需装 `@astrojs/mdx` —— 文章要内嵌图表组件和数据表,纯 md 不够 |
| 列表页 | `/blog/` — 卡片网格 + 分类,首屏放最新 3 篇 |
| 详情页模板 | `src/pages/blog/[...slug].astro` — 目录(TOC)、阅读进度、作者卡、更新日期 |
| Schema | `Article` + `BreadcrumbList` + `FAQPage`;作者用 `Person` |
| RSS | `@astrojs/rss`,`/rss.xml` |
| sitemap | `astro.config.mjs` 加 `/blog/` 分级: hub 0.7 weekly,文章 0.7 monthly |
| 导航 | Header 加 Blog 入口(当前 6 项,加第 7 项需检查移动端换行) |

**布局铁律(SOP 第 4 条)**: 博客文章页没有互动区,不适用「游戏放首屏」规则。但**每篇文章顶部要放一个指向相关工具的卡片**(如 #1 → `/wordle-answers/`,#2 → `/words/`),保持「先给工具再给文字」的站点一致性。

---

## 8. 发布顺序

按 AdSense 时间线倒推,不追求一次铺满:

| 阶段 | 内容 | 目的 |
|---|---|---|
| 第 1 批 | 博客基础设施 + 文章 #1、#2 | 先验证模板和配图流程;2 篇深度原创已能改变「原创页占比」的观感 |
| 第 2 批 | 文章 #3 + `/blog/` hub 完善 + RSS | 凑够 3 篇,hub 页本身成为一个有内容的页面 |
| 第 3 批 | 文章 #4–#6 + 内链回补 | 从既有落地页反向链回博客,形成闭环 |

**不建议一次写完 6 篇再发** —— 先发 2 篇看 GSC 收录反应,若这 2 篇能被收录(对比现在 670 页只收录 4 页),说明方向对,再继续。

---

## 9. 动笔前的强制检查

每篇文章开写前必须完成:

1. **跑数据验证核心论点** — D2 的教训: 我的假设被数据推翻,且发现线上有错误文案
2. **确认关键词不与既有落地页冲突** — 见 §4 切分表
3. **确认竞品现状** — 调研于 2026-08,若延后动笔需重新抓一次 SERP
4. **数字全部来自构建时计算,不写死** — 参照 `wordlist-narrative.ts` 里 `REPEATS` 的做法,bot 每天更新数据后文章数字自动跟随

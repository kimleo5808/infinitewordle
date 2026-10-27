# /8-letter-wordle/ 内容方案 (Backlinko Skyscraper 2.0)

> 方法论: Backlinko Tool/Game Page(Authority 裁剪版)+ GEO Playbook
> 目标关键词: `8 letter wordle` · 玩意图(play-intent)
> 目标字数: ~1,950 词(主词 28 次,密度 ~1.44%,安全区间 1–3%)
> 竞品调研: 5 家(见第 3 节)· 版本 v1.0 · 2026-10-27
> 上级文档: `GAMES_REQUIREMENTS.md` 第 5 节页面规范

---

## 1. 关键词战略

| 词项 | 角色 | 出现次数 | 落地位置 |
|---|---|---|---|
| 8 letter wordle | **主词** | 28 | 全页 |
| eight-letter wordle / eight-letter word | 同义副词 | 6 | 散布 |
| 8 letter wordle unlimited | 长尾 | 2 | Section 1 / FAQ |
| wordle 8 letters | 长尾(词序变体) | 1 | Section 1 |
| 8-letter words / answers | 语义扩展 | 8 | Section 5 / 6 |
| octordle | 消歧锚 | 2 | FAQ 3 |

**密度核对:** 28 / 1,950 ≈ **1.44%** ✓

**统计口径:** 正文 = 第二屏起的所有 Section(含表格和 FAQ),不含 H1、首屏副标题、导航、页脚、按钮。上线前按渲染后的 HTML 实测。

---

## 2. 元数据

```
Title:     8 Letter Wordle — Play Unlimited Free Online          (44 chars ✓)
Meta:      Play 8 Letter Wordle free and unlimited. Guess the hidden
           eight-letter word in six tries. No daily limit, no signup,
           plus data-backed starter words.                      (148 chars ✓)
H1:        8 Letter Wordle
Sub:       Guess the hidden eight-letter word in six tries. Play
           unlimited rounds, no signup.                          (82 chars)
URL:       https://infinitewordle.net/8-letter-wordle/
Canonical: 同上
OG image:  /og/8-letter-wordle.png (1200×630,见 UI 方案)
```

---

## 3. 竞品调研

### 3.1 五家竞品逐页拆解

| 竞品页 | 正文字数 | H2 数 | FAQ | 配图 | 猜测次数 | 特点 |
|---|---|---|---|---|---|---|
| wordly.org/8-letter-words-wordle | ~200 | 2 | 无 | 示例格 | 6 | 18 种语言、评分 4.8 |
| wordles.org/word-games/8-letter-wordle/ | ~1,150 | 6 | 8 题 | 2 张步骤图 | 6 | 前后缀策略、Hard Mode |
| infinitewordle.org/wordle-8/ | ~1,600 | 4(+H3/H4) | 14 题 | 字母格插图 | **8** | 术语用错(把 8 字母说成 octosyllabic),例词混入西语 |
| wordler.org/8-letter-wordle | ~525 | 6 | 6 题 | 只有国旗图标 | 没写明 | 24 种语言 |
| wordleplay.com/8-letter-words | ~325 | 1 | 无 | 游戏缩略图 | 没写明 | 内链很密、正文很薄 |

### 3.2 空白点 = 本页机会

| 机会 | 竞品情况 | 本页做法 |
|---|---|---|
| **真实数据** | 0/5:没有任何起手词数据、答案结构统计或难度对比 | 三块独有数据(Section 3 / 5 / 6) |
| **难度给出明确答案** | 都只说「更难」,没有依据 | 跑 11,799 局模拟,给出有数据支撑的答案 |
| **完整走查图解** | 只有 wordles.org 有 2 张步骤图 | 一张完整棋盘走查图 |
| **写清猜测次数** | 2 家没写,1 家给 8 次 | 首段和 FAQ 都写明 6 次 |
| **和 Octordle 消歧** | 0/5 | FAQ 专门一题(两者常被搜混) |

---

## 4. 独有数据(已实测,2026-10-27)

**数据来源:**
- 8 字母答案池: Norvig `count_1w` 频率表 ∩ dwyl `words_alpha` ∩ **ENABLE 词表**(新增,ENABLE 只收小写普通词,能去掉专有名词),清洗后 **2,723 词**。
- 合法猜测词: dwyl 全部 8 字母词,**51,627 个**。
- 4–7 字母用站内现有答案池;5 字母用 `answers.json`(2,296)。

**模拟方法:** 用每个长度的最佳起手词开局,之后每步从剩余候选里选「能把候选拆成最多组」的词,把答案池里每个词都完整玩一遍,共 11,799 局。

| 长度 | 答案池 | 起手词 | 开局后平均剩余候选 | 求解器平均步数 | 6 步内解出 | 答案含重复字母 |
|---|---|---|---|---|---|---|
| 4 | 1,792 | SALE | 122.8 | 4.39 | 92.8% | 19.5% |
| 5 | 2,296 | RAISE | 60.5 | 3.60 | 99.3% | 32.3% |
| 6 | 2,392 | SATIRE | 22.0 | 3.06 | 100% | 50.2% |
| 7 | 2,596 | PARTIES | 10.4 | 2.80 | 100% | 67.5% |
| **8** | **2,723** | **CALORIES** | **5.2** | **2.60** | **100%** | **80.4%** |

**8 字母答案结构:**
- 23.7% 以 -S 结尾,12.1% 以 -ING 结尾,11.9% 以 -ED 结尾,合计 **47.7%**
- 77.5% 含 3 个或更多元音
- 前 5 高频字母 **E · I · R · A · N**,覆盖 99.5% 的答案

**8 字母最佳起手词 Top 10(无重复字母,平均消除率):**
CALORIES 99.81% · ARTICLES 99.80% · CANISTER 99.78% · CURTAINS 99.77% · MATRICES 99.77% · DOCTRINE 99.75% · STRAINED 99.75% · COUNTIES 99.74% · CAPTIONS 99.74% · REACTION 99.73%

> ⚠️ 以上数字基于本次清洗后的答案池。实现阶段答案池还要经过屏蔽词和人工抽查,数字会微调。**页面上的所有数字必须在构建时从 JSON 读取,不在文案里写死**(做法同 `src/lib/blog-stats.ts`)。

**诚实声明(写进 Section 3 方法段):** 求解器知道完整答案池,人类玩家不知道。所以结论是「信息量上更容易,想词上更难」,不能简单写成「8 字母更简单」。

---

## 5. 完整大纲(~1,950 词)

**写作规则(每个 Section 通用):**
- 每段 ≤ 3 句、≤ 60 词
- 一段只讲一件事,数据句放段首
- 长内容拆成列表、表格或分步

### 首屏(不计入正文字数)

```
H1:  8 Letter Wordle
Sub: Guess the hidden eight-letter word in six tries. Play unlimited
     rounds, no signup.
[GAME: 8 列 × 6 行棋盘 + 键盘 + New Game / Share]
```

首屏不放 Last updated、目录、介绍段、广告。Last updated 放到 Section 1 的 eyebrow 行。

---

### Section 1 · H2: What Is 8 Letter Wordle?
**150 词 · 主词 ×4**

- **可引用定义段(≤45 词,GEO 关键):**
  > "8 Letter Wordle is a free, unlimited word puzzle where you guess a hidden eight-letter word in six tries. It uses the same green, yellow, and gray tile feedback as the classic Wordle, but every answer is three letters longer."
- 第 2 段: 颜色含义(一句话一种颜色)。
- 第 3 段: 答案池 {poolSize} 个常用词,合法猜测 {guessCount} 个以上;无每日限制,覆盖 "8 letter wordle unlimited" 和 "wordle 8 letters"。

### Section 2 · H2: How to Play 8 Letter Wordle in 5 Steps
**230 词 · 主词 ×4 · 对应 HowTo schema**

每步一个 H3,下面 1–2 句:

1. H3 `Step 1: Open with a vowel-rich word`(链到 Section 5)
2. H3 `Step 2: Read the tile colors`
3. H3 `Step 3: Lock greens, move yellows, drop grays`
4. H3 `Step 4: Solve within six guesses`(强调 6 次,不是 8 次)
5. H3 `Step 5: Start a new round instantly`

- 💡 小贴士框: 统计按字母长度分别保存在浏览器里。

### Section 3 · H2: Is 8 Letter Wordle Harder? We Simulated 11,799 Games ⭐ 独有数据
**260 词 · 主词 ×4 · 配图: 图 B(开局后剩余候选单元图)**

- **数据钩子段(段首放数字):**
  > "After a strong opening guess, an average of just 5.2 eight-letter answers are still possible. In five-letter Wordle, that number is 60.5."
- H3 `Each guess tells you more`: 8 个格子 = 每次多 3 条线索;求解器平均 2.60 步解出,5 字母要 3.60 步。
- H3 `The real challenge is finding a word that fits`: 难点在想词。合法 8 字母词超过 51,000 个,知道剩哪几个词和能想到它们是两回事。
- H4 `How we ran the test`: 方法段(答案池来源、起手词、选词规则、「求解器知道答案池」的声明)。

### Section 4 · H2: 8 Letter Wordle vs Classic 5-Letter Wordle
**170 词 · 主词 ×3**

对比表(数字从 JSON 读取):

| | 8 Letter Wordle | Classic 5-Letter Wordle |
|---|---|---|
| Word length | 8 letters | 5 letters |
| Guesses | 6 | 6 |
| Answer pool (this site) | 2,723 | 2,296 |
| Accepted guesses | 51,627 | 11,367 |
| Answers left after a strong opener | 5.2 | 60.5 |
| Answers with a repeated letter | 80% | 32% |
| Daily limit | None | None here (1/day on NYT) |

- 表后 2 段短结论: 信息更多、想词更难;适合已经玩熟 5 字母的人。

### Section 5 · H2: The Best 8-Letter Starter Words (Data-Backed) ⭐ 独有数据
**230 词 · 主词 ×3**

- **数据钩子段:**
  > "Five letters (E, I, R, A, and N) appear in 99.5% of our 2,723 eight-letter answers. The best openers cover four or five of them without repeating a letter."
- Top 10 表格: Rank / Starter Word / Top Letters Covered / Avg Answers Eliminated。
- H3 `Why CALORIES comes out on top`: 3 句解释。
- H3 `Good alternatives for different styles`: CANISTER / STRAINED / REACTION 覆盖全部 5 个高频字母。
- H4 `Method`: 平均消除率怎么算。5 字母起手词链到 `/best-wordle-starting-words/`。

### Section 6 · H2: How 8-Letter Wordle Answers Are Built ⭐ 独有数据
**200 词 · 主词 ×2 · 配图: 图 C(各长度重复字母占比)**

- H3 `Four in five answers repeat a letter`: 80.4% vs 5 字母的 32.3%;直接给建议: 别默认 8 个字母都不同。
- H3 `Nearly half end in -S, -ED or -ING`: 47.7%。和 NYT 5 字母几乎不出复数形成对比,链到 `/blog/wordle-plural-answers/`。
- H3 `Expect three vowels or more`: 77.5%。

### Section 7 · H2: Watch an 8 Letter Wordle Get Solved
**190 词 · 主词 ×2 · 配图: 图 A(走查棋盘)**

实测路径(求解器验证过),答案 **MOUNTAIN**:

1. **CALORIES** → ⬜🟨⬜🟨⬜🟨⬜⬜。只剩 4 个候选: MOUNTAIN、DOMINANT、FOUNTAIN、ANTIBODY。
2. **FOUNTAIN** → 后 7 格全绿,只有首字母不对。
3. **MOUNTAIN** → 3 步解出。

- 每步一个 `.steps` 条目,2 句: 学到了什么、下一步怎么收敛。
- 收尾一句点题: FOUNTAIN / MOUNTAIN 这类「只差首字母」的词族,是长词局最常见的陷阱。

### Section 8 · H2: 6 Tips to Win More 8 Letter Wordle Games
**180 词 · 主词 ×2**

每条一个 H3 + 1–2 句,全部从数据推出来:

1. `Cover E, I, R, A, N first`
2. `Assume a repeated letter`(80%)
3. `Test the ending early`(-S / -ED / -ING 占 47.7%)
4. `Think in prefixes and roots`(RE-, UN-, OVER-, -MENT, -TION)
5. `Spend a guess on information when stuck`
6. `Watch for one-letter traps`(FOUNTAIN / MOUNTAIN)

### Section 9 · H2: Frequently Asked Questions
**300 词 · 主词 ×4 · FAQPage schema(文本与页面完全一致)**

每题答案 2–3 句,直接回答:

1. **How many guesses do you get in 8 Letter Wordle?** — 6 次,并说明为什么还是 6。
2. **Is 8 Letter Wordle harder than regular Wordle?** — 引用 Section 3 数据给明确答案。
3. **Is 8 Letter Wordle the same as Octordle?** — 不是。Octordle 是同时解 8 个 5 字母词,链 `/octordle/`。
4. **What is the best starting word for 8 Letter Wordle?** — CALORIES,链 Section 5。
5. **Can I play 8 Letter Wordle unlimited?** — 可以,New Game 立刻出新题。
6. **Do 8-letter answers include plurals?** — 包括,约 24% 以 S 结尾。
7. **Are my stats saved?** — 存在浏览器本地,按长度分开,不跨设备。
8. **Is this the official Wordle?** — 不是,与 NYT 无关联。

### Section 10 · H2: More Ways to Play
**50 词 + 内链卡片**

- 7 Letter Wordle `/7-letter-wordle/` · 6 Letter Wordle `/6-letter-wordle/` · Infinite Wordle (5 letters) `/` · Octordle `/octordle/` · All Wordle Games `/games/`

### 页脚
沿用全站 NYT 免责声明(不计入正文字数)。

---

## 6. 字数与密度预算

| Section | 词数 | 主词次数 |
|---|---|---|
| 1 What Is | 150 | 4 |
| 2 How to Play | 230 | 4 |
| 3 Harder? (数据) | 260 | 4 |
| 4 vs 5-Letter | 170 | 3 |
| 5 Starter Words | 230 | 3 |
| 6 Answer Structure | 200 | 2 |
| 7 Walkthrough | 190 | 2 |
| 8 Tips | 180 | 2 |
| 9 FAQ | 300 | 4 |
| 10 More Ways | 50 | 0 |
| **合计** | **~1,960** | **28(~1.43%)** |

---

## 7. Schema

沿用 `/7-letter-wordle/` 的四件套,复用 Layout 全站 Organization:

```json
{ "@context": "https://schema.org", "@type": "WebApplication",
  "name": "8 Letter Wordle", "url": "https://infinitewordle.net/8-letter-wordle/",
  "applicationCategory": "GameApplication", "operatingSystem": "Web",
  "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" } }
```

- **FAQPage:** 8 组 Q&A,文本与页面 H3 完全一致。
- **HowTo:** 5 步,对应 Section 2 的 H3。
- **BreadcrumbList:** Infinite Wordle → Wordle Games → 8 Letter Wordle。

---

## 8. 内链矩阵

**出链(本页 →):**

| 目标 | 锚文本 | 位置 |
|---|---|---|
| `/best-wordle-starting-words/` | best starting words for classic Wordle | Section 5 |
| `/blog/wordle-plural-answers/` | why five-letter Wordle almost never uses plurals | Section 6 |
| `/octordle/` | Octordle | FAQ 3 |
| `/7-letter-wordle/` | 7 Letter Wordle | Section 10 |
| `/6-letter-wordle/` | 6 Letter Wordle | Section 10 |
| `/` | Infinite Wordle | Section 10 |
| `/games/` | all Wordle games | Section 10 |

**入链(→ 本页,上线时同步改):**

- `/games/` 的「By letter count」卡片组加 8 字母卡(配 `letters-8.svg`)
- `/7-letter-wordle/` 的 More Ways to Play 加卡片
- `Footer.astro` 的游戏链接列表加 `8 Letter Wordle`
- 首页 related-card 区视情况加一张

---

## 9. GEO 信号核对

- [x] ≥ 3 个带出处的统计(模拟结果、答案结构、高频字母覆盖率;方法段写明词表来源)
- [x] 自包含定义段 ≤ 45 词(Section 1)
- [x] FAQ 直接 Q→A
- [x] 数据句放段首,便于被引用
- [x] SSG 静态渲染
- [x] WebApplication + FAQPage + HowTo + BreadcrumbList
- [ ] 作者署名: 全站目前没有作者体系,沿用现状,不在本页单独解决

---

## 10. 实现阶段的数据任务

1. `scripts/generate-wordlists.mjs`: 答案池增加 ENABLE 过滤,**只对 8 字母及以上生效**,不改动现有 4–7 字母池(避免影响已上线页面)。
2. `scripts/_blocklist.mjs` + `apply-blocklist.mjs`: 屏蔽词扩展到 8 字母,答案池屏蔽词为 0。
3. 人工抽查 8 字母答案池前 300 词,剔除残留的网页术语和专有名词。
4. `scripts/starter-word-analysis.mjs 8` → `src/data/starter-words-8.json`。
5. 新增 `scripts/generate-length-stats.mjs`: 输出 `src/data/length-stats.json`(第 4 节表格的全部数字)和图 B、图 C 两张 SVG。页面文案里的数字全部从这个 JSON 读取。
6. `src/lib/words.ts` 增加 8 字母的 loader。

---

## 11. 实现记录(2026-10-27)

实现后的数据以 `src/data/length-stats.json` 和 `starter-words-8.json` 为准,和第 4 节的调研数字有出入:

- 答案池 **2,955**(ENABLE 过滤改在截断之前做,所以能补满 3,000,再减去屏蔽词 45 个)
- 模拟 **12,031** 局;8 字母开局后平均剩 **5.5** 个,求解器平均 **2.62** 步,最多 5 步
- 重复字母 80.0%;-S / -ED / -ING 合计 48.2%;≥3 元音 77.3%;E·I·R·A·N 覆盖 99.6%
- Top 10 起手词:CALORIES、ARTICLES、PERTAINS、CANISTER、CURTAINS、MATRICES、COUNTIES、DOCTRINE、STRAINED、CAUTIONS
- 走查:CALORIES 后剩 5 个候选(多了 POIGNANT),FOUNTAIN → MOUNTAIN 不变;求解器第二步会直接猜 MOUNTAIN(能把 5 个候选全部分开)

正文实测(第二屏起)约 2,030 词,主词 28 次,密度约 1.4%;整页 2,202 词 / 31 次 / 1.41%。


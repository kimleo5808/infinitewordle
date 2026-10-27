# /9-letter-wordle/ 内容方案 (Backlinko Skyscraper 2.0)

> 方法论: Backlinko Tool/Game Page(Authority 裁剪版)+ GEO Playbook
> 目标关键词: `9 letter wordle` · 玩意图(play-intent)
> 目标字数: ~1,900 词(主词 ~27 次,密度 ~1.4%)
> 竞品调研: 4 家(见第 3 节)· 版本 v1.0 · 2026-10-27
> 上级文档: `GAMES_REQUIREMENTS.md` 第 5 节 · 姊妹页: `SEO_8LETTER_PLAN.md`
> **已定:** 6 次猜测(需求文档第 10 节第 2 条)

---

## 1. 关键词战略

| 词项 | 角色 | 出现次数 | 落地位置 |
|---|---|---|---|
| 9 letter wordle | **主词** | ~27 | 全页 |
| nine-letter word / answer | 同义 | 8 | 散布 |
| 9 letter wordle unlimited | 长尾 | 2 | Section 1 / FAQ |
| wordle 9 letters | 长尾(词序变体) | 1 | Section 1 |
| how many guesses | 问句长尾 | 2 | Section 3 / FAQ |

**和 8 字母页的分工(避免两页内容重复):**

| | 8 字母页(已上线) | 9 字母页(本方案) |
|---|---|---|
| 核心问题 | 「8 字母更难吗?」 | 「6 次够不够?」 |
| 独有数据 | 开局后剩余候选漏斗、重复字母占比(4–8 字母) | 两种策略的猜测次数分布、9 字母常见开头/结尾 |
| 走查 | CALORIES → FOUNTAIN → MOUNTAIN(一字之差陷阱) | REACTIONS → ALTERNATE → ADVENTURE(第二步要拆分,不必猜中) |

9 字母页不复用 8 字母页的两张图,只在对比表里引用同源数字。

---

## 2. 元数据

```
Title:     9 Letter Wordle — Play Unlimited Free Online                (44 chars ✓)
Meta:      Play 9 Letter Wordle free and unlimited. Guess the hidden
           nine-letter word in six tries, with tested starter words and the
           endings to try first.                                       (144 chars ✓)
H1:        9 Letter Wordle
Sub:       Guess the hidden nine-letter word in six tries. Unlimited rounds,
           no signup.                                                  (76 chars)
URL:       https://infinitewordle.net/9-letter-wordle/
OG image:  /og/9-letter-wordle.png
```

---

## 3. 竞品调研(2026-10-27)

| 竞品页 | 正文字数 | H2 | FAQ | 猜测次数 | 问题 / 特点 |
|---|---|---|---|---|---|
| [wordly.org](https://wordly.org/9-letter-words-wordle) | ~180 | 2 | 无 | 6 | 玩法示例用的是 5 字母词(TABLE、FLASH),和 9 字母主题对不上;18 种语言 |
| [wordles.org](https://wordles.org/word-games/9-letter-wordle/) | ~1,050 | 7 | 8 题 | 6 | 内容最全;但有两处没有依据的说法(「9 字母结尾比开头少」「平均猜测数会随时间下降」);有一个 H2 是残缺的模板文字 |
| [wordler.org](https://wordler.org/9-letter-wordle) | ~480 | 6 | 6 题 | 没写明(「多数版本 6 次」) | 首屏看不到棋盘;24 种语言 |
| [wordleplay.com](https://wordleplay.com/9-letter-words) | ~300 | 杂乱 | 无 | 没写明 | 大量交叉推广,正文薄 |

(infinitewordle.org 的 9 字母页已 404。)

**空白点 = 本页机会:**

| 机会 | 竞品情况 | 本页做法 |
|---|---|---|
| 回答「6 次够不够」 | 2/4 没写明次数,没人解释为什么是 6 | 用完整模拟回答,并说明为什么不加次数 |
| 真实数据 | 0/4 | 两种策略的猜测次数分布 + 9 字母开头/结尾统计 |
| 有依据的结构技巧 | wordles.org 有结构建议但没数据 | 列出最常见的结尾和开头及占比 |
| 9 字母的走查 | 0/4 | 完整一局,配图 |

---

## 4. 独有数据(初步实测,2026-10-27)

> 基于**未清洗**的 9 字母答案池(3,000 词,已过 ENABLE)。实现时先清洗(屏蔽词、专有名词、网页术语),再由脚本重算,页面数字全部从 JSON 读取。

### 4.1 六次够不够: 两种策略,每个答案都完整玩一遍

- **聪明解题器:** 每步猜「能把剩余候选拆成最多组」的词
- **随便猜一个能填的词:** 每步从仍可能的答案里随机挑一个(3 轮取平均),更接近一个不做优化的玩家

| 字母数 | 起手词 | 开局后平均剩余 | 解题器平均 / 最多 | 随便猜: 6 次内解出 / 最多 |
|---|---|---|---|---|
| 4 | SALE | 122.8 | 4.39 / 11 | **86.0%** / 12 |
| 5 | RAISE | 60.5 | 3.60 / 9 | 98.0% / 9 |
| 6 | SATIRE | 22.0 | 3.06 / 7 | 99.8% / 8 |
| 7 | PARTIES | 10.4 | 2.80 / 5 | 100% / 7 |
| 8 | CALORIES | 5.5 | 2.62 / 5 | 100% / 6 |
| **9** | **REACTIONS** | **3.5** | **2.48 / 4** | **100% / 5** |

**结论(写进页面):**
- 9 字母时,即使每步随便猜一个能填的词,也全部在 5 步内解出
- 真正会把 6 次用光的反而是 **4 字母**(随便猜时 14% 解不出)
- 页面要写明: 两种策略都知道完整答案池,玩家不知道。难点是「想出能填的词」,所以 6 次是给想词留的余量

### 4.2 9 字母答案的结构

| 指标 | 数值 |
|---|---|
| 含重复字母 | 87.9%(8 字母 80.0%) |
| 含 3 个及以上元音 | 92.1% |
| 以 -S / -ED / -ING 结尾 | 46.5% |
| 最常见 3 字母结尾 | -ING 11.1% · -TED 4.3% · -ION 4.3% · -ERS 3.3% · -ENT 2.1% |
| 最常见 2 字母开头 | CO 5.7% · RE 5.6% · IN 4.4% · PR 3.5% · DI / DE 2.7% |
| 高频 5 字母 | E · I · R · N · A,覆盖 99.8% 的答案 |

### 4.3 起手词 Top 10(无重复字母)

REACTIONS 99.88%(剩 3.5)· ROMANTICS · DURATIONS · COUNTRIES · RELATIONS · CREATIONS · FACTORIES · COASTLINE · DOCTRINES · PARTICLES

### 4.4 走查(已验证)

答案 **ADVENTURE**:
1. **REACTIONS** → 🟨🟨🟨⬜🟨⬜⬜🟨⬜,剩 10 个候选(ADVENTURE、ALTERNATE、UNDERTAKE、UNRELATED、UNTREATED、PARTNERED……)
2. **ALTERNATE** → 🟩⬜🟨🟩🟨🟨⬜⬜🟩,只剩 ADVENTURE
3. **ADVENTURE** → 3 步解出

教学点: 解题器第二步会猜 UNRELATED,因为它能把 10 个候选全部分开;第二步的目标是拆分,不是猜中。

---

## 5. 完整大纲(~1,900 词)

**写作规则:** 每段 ≤ 3 句、≤ 60 词;数据句放段首;一段一件事。

### 首屏(不计入正文)

```
H1:  9 Letter Wordle
Sub: Guess the hidden nine-letter word in six tries. Unlimited rounds, no signup.
[GAME: 9 列 × 6 行棋盘 + 键盘 + New Game / Share]
```

### Section 1 · H2: What Is 9 Letter Wordle?
**150 词 · 主词 ×4**
- 可引用定义段(≤45 词): "9 Letter Wordle is a free, unlimited word puzzle where you guess a hidden nine-letter word in six tries, using the same green, yellow and gray clues as the classic game."
- 颜色含义一段;答案池 {poolSize}、合法猜测 {guessCount};覆盖 "9 letter wordle unlimited"、"wordle 9 letters"。

### Section 2 · H2: How to Play 9 Letter Wordle in 5 Steps
**220 词 · 主词 ×4 · HowTo schema · 每步一个 H3**
1. Open with a word that covers E, I, R, N and A
2. Read all nine tiles
3. Lock greens, move yellows, drop grays
4. Solve within six guesses
5. Start a new round instantly
- 💡 小贴士: 统计按长度分开保存

### Section 3 · H2: Is Six Guesses Enough? We Played Every 9-Letter Answer Twice ⭐
**320 词 · 主词 ×4 · 图 B(猜测次数分布)+ 表(跨长度)**
- 数据钩子: "After a strong opening guess, about 3.5 nine-letter answers are still possible. Even guessing any word that fits, every one of them is solved within five tries."
- H3 `The smart solver: never more than four`
- H3 `Guessing any word that fits: still 100% in six`
- H3 `Where six guesses really run out: short words`(4 字母随便猜 86%,反直觉的发现)
- H4 `How we ran the test`(方法 + 「程序知道答案池」声明)

### Section 4 · H2: 9 Letter Wordle vs 8 Letter and Classic Wordle
**170 词 · 主词 ×3 · 三列对比表(数字同源)**

| | 9 Letter | 8 Letter | Classic 5 |
|---|---|---|---|
| Guesses | 6 | 6 | 6 |
| Answer pool / accepted guesses | … | … | … |
| Answers left after a strong opener | 3.5 | 5.5 | 60.5 |
| Answers with a repeated letter | 88% | 80% | 32% |

- 表后两段: 每步信息更多,但词更难想;链到 8 字母页。

### Section 5 · H2: The Best 9-Letter Starter Words (Data-Backed)
**230 词 · 主词 ×3**
- 数据钩子: E、I、R、N、A 覆盖 99.8%
- Top 10 表 + H3 `Why REACTIONS comes out on top` + H3 `Easier-to-remember alternatives`(COUNTRIES、RELATIONS、CREATIONS)+ H4 `Method`
- 链 `/best-wordle-starting-words/`

### Section 6 · H2: How 9-Letter Wordle Answers Are Built ⭐
**230 词 · 主词 ×2 · 图 C(常见结尾柱状图)**
- H3 `Nearly nine in ten repeat a letter`(88%)
- H3 `The endings to test first`(-ING 11%、-TED、-ION、-ERS)
- H3 `The beginnings that show up most`(CO、RE、IN、PR)
- H3 `Expect three vowels or more`(92%)

### Section 7 · H2: Watch a 9 Letter Wordle Get Solved
**180 词 · 主词 ×2 · 图 A(走查棋盘)**
- 三步 `.steps` + 一段「第二步要拆分,不必猜中」

### Section 8 · H2: 6 Tips to Win More 9 Letter Wordle Games
**180 词 · 主词 ×2 · 每条一个 H3**
1. Cover E, I, R, N and A first
2. Assume a repeated letter
3. Test -ING, -ED and -S early
4. Split, don't guess, on line two
5. Think in word parts(CON-、RE-、-TION、-MENT)
6. Use your spare guesses to think, not to gamble

### Section 9 · H2: Frequently Asked Questions
**300 词 · 主词 ×4 · FAQPage**
1. How many guesses do you get in 9 Letter Wordle?
2. Why not give more guesses for a longer word?
3. Is 9 Letter Wordle harder than 8 Letter Wordle?
4. What is the best starting word for 9 Letter Wordle?
5. Can I play 9 Letter Wordle unlimited?
6. Do nine-letter answers include plurals?
7. Are my stats saved?
8. Is this the official Wordle?

### Section 10 · H2: More Ways to Play
**50 词** · 卡片: 8 Letter Wordle / 7 Letter Wordle / All Wordle Games

---

## 6. Schema

WebApplication + FAQPage + HowTo + BreadcrumbList(Infinite Wordle → Wordle Games → 9 Letter Wordle),同 8 字母页。

---

## 7. 内链矩阵

**出链:** `/8-letter-wordle/`(Section 4、10)· `/7-letter-wordle/` · `/best-wordle-starting-words/`(Section 5)· `/games/` · `/`

**入链(上线时同步改):**
- `/games/` 按字母数卡片加 9 字母(`thumbs/letters-9.svg`),难度标签: 8 字母 Expert → 9 字母同为 lv 5;hub 描述「4 to 8」改「4 to 9」
- `/8-letter-wordle/` More Ways: Octordle 卡换成 9 Letter Wordle(Octordle 已在 FAQ 里有链接)
- `Footer.astro` Letter Variants 列加 9 字母
- 首页 related 文案「4–8」改「4–9」

---

## 8. 实现阶段的数据任务

1. **清洗 9 字母答案池:** 生成器已对 ≥8 字母过 ENABLE;人工过一遍 3,000 词,专有名词进 `GEO_BLOCKLIST`,网页术语(COPYRIGHT、DIRECTORY、SUBSCRIBE……)进 `OBSCURE_BLOCKLIST`,敏感词进 `_blocklist.mjs`(`ANSWER_ONLY_LIST_8` 改名为覆盖 ≥8 字母的长词列表);`apply-blocklist.mjs` 加 `answers-9.json`。
2. `starter-word-analysis.mjs 9`。
3. **扩展 `generate-length-stats.mjs`:**
   - 长度加到 9
   - 新增「随便猜」策略
   - 新增结尾/开头统计
   - 走查改成按长度配置
   - **8 字母页的图和文案保持 4–8 的范围不变**:模拟总局数、漏斗图都按页面指定的长度范围取数,避免 8 字母页标题里的局数被 9 字母撑大
4. `words.ts` 加 9 字母 loader。

---

## 9. 实现记录(2026-10-27)

清洗后的答案池 **2,952 词**(3,000 → 剔除专有名词/网页与实验室术语后回填 → 屏蔽词去掉 48 个)。正式数字以 `src/data/length-stats.json` 为准:

- 开局后平均剩余 3.5;解题器平均 2.48 步、最多 4 步;随便猜平均 2.51 步、6 次内 100%、最多 5 步
- 4 字母随便猜 6 次内 86.1%(错过 13.9%);7 字母四舍五入是 100.0%,但有局用到 7 步,页面写成「>99.9%」
- 重复字母 88.0%;≥3 元音 92.0%;-S/-ED/-ING 合计 47.2%;最常见结尾 -ING 11.6%、-TED 4.4%、-ION 4.1%、-ERS 3.2%;最常见开头 RE 5.8%、CO 5.7%、IN 4.4%
- Top 10 起手词: REACTIONS、ROMANTICS、COUNTRIES、RELATIONS、CREATIONS、DOCTRINES、DURATIONS、PARTICLES、TERMINALS、FACTORIES
- 走查: REACTIONS 后剩 11 个候选(比初步数据多了 UNEARTHED),ALTERNATE 后只剩 ADVENTURE;解题器第二步选 UNRELATED,能把 11 个全部分开

实测正文(第二屏起)1,979 词,主词 28 次,密度 1.41%(初稿 19 次、0.98%,补了 9 处)。

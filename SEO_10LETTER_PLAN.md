# /10-letter-wordle/ 内容方案 (Backlinko Skyscraper 2.0)

> 方法论: Backlinko Tool/Game Page(Authority 裁剪版)+ GEO Playbook
> 目标关键词: `10 letter wordle` · 玩意图
> 目标字数: ~1,900 词(主词 ~27 次,密度 ~1.4%)
> 竞品调研: 4 家(见第 3 节)· 版本 v1.0 · 2026-10-27
> 姊妹页: `SEO_8LETTER_PLAN.md`、`SEO_9LETTER_PLAN.md` · 6 次猜测(已定)

---

## 1. 关键词战略

| 词项 | 角色 | 出现次数 |
|---|---|---|
| 10 letter wordle | **主词** | ~27 |
| ten-letter word / answer | 同义 | 8 |
| 10 letter wordle unlimited | 长尾 | 2 |
| wordle 10 letters | 长尾(词序变体) | 1 |

**三页分工(避免内容重复):**

| | 8 字母 | 9 字母 | **10 字母(本方案)** |
|---|---|---|---|
| 核心问题 | 更难吗? | 6 次够不够? | **一猜之后,线索够不够锁定答案?** |
| 独有数据 | 开局后剩余候选漏斗、重复字母 | 两种策略的步数分布、常见结尾 | **开局后只剩唯一答案的比例(跨 4–10 字母)、开局后剩余数分布、-TION 等结尾** |
| 走查 | 一字之差的陷阱 | 第二步要拆分 | **开局即锁定:两步解出,难在想出那个词** |

---

## 2. 元数据

```
Title:  10 Letter Wordle — Play Unlimited Free Online                 (45 chars ✓)
Meta:   Play 10 Letter Wordle free and unlimited. Guess the hidden
        ten-letter word in six tries. Often one strong guess leaves just
        one possible answer.                                           (144 chars ✓)
H1:     10 Letter Wordle
Sub:    Guess the hidden ten-letter word in six tries. Unlimited rounds,
        no signup.                                                     (75 chars)
OG:     /og/10-letter-wordle.png
```

---

## 3. 竞品调研(2026-10-27)

| 竞品页 | 正文字数 | FAQ | 猜测次数 | 问题 / 特点 |
|---|---|---|---|---|
| [wordly.org](https://wordly.org/10-letter-words-wordle) | ~175 | 无 | 6 | 示例又是 5 字母词(TABLE、FLASH);语言列表里 Indonesian 重复 |
| [wordles.org](https://wordles.org/word-games/10-letter-wordle/) | ~950 | 8 题 | 6 | 内容最多,但多处无依据的说法(「V、K、J 经常出现」「多数玩家平均步数会下降」);有残缺 H2 和空的 "Gameplay video" 标题 |
| [wordler.org](https://wordler.org/10-letter-wordle) | ~375 | 6 题 | 没写明 | 24 种语言 |
| [wordleplay.com](https://wordleplay.com/10-letter-words) | ~290 | 无 | 没写明 | H2/H4 标题重复,交叉推广为主 |

**空白点:** 0/4 有真实数据;2/4 没写猜测次数;没人回答「一猜之后还剩多少词」。

---

## 4. 独有数据(初步实测,2026-10-27)

> 基于**未清洗**的 10 字母答案池(3,000 词,已过 ENABLE)。实现时先清洗,再由 `generate-length-stats.mjs` 重算,页面数字全部从 JSON 读取。

### 4.1 一猜就锁定: 开局后只剩唯一答案的比例

| 字母数 | 起手词 | 只剩 1 个答案 | 剩 ≤ 3 个 | 平均剩余 |
|---|---|---|---|---|
| 4 | SALE | 0.4% | 1.6% | 122.8 |
| 5 | RAISE | 1.2% | 3.0% | 60.5 |
| 6 | SATIRE | 4.4% | 12.5% | 22.0 |
| 7 | PARTIES | 12.2% | 29.7% | 10.4 |
| 8 | CALORIES | 20.1% | 46.6% | 5.5 |
| 9 | REACTIONS | 32.1% | 63.8% | 3.5 |
| **10** | **REDUCTIONS** | **42.1%** | **76.3%** | **2.8** |

**10 字母开局后剩余数分布:**

| 剩余答案数 | 占比 |
|---|---|
| 1 | 42.1% |
| 2–3 | 34.2% |
| 4–10 | 21.5% |
| 11+ | 2.2%(最多 21 个) |

**结论(写进页面):**
- 10 字母时,一个好的起手词之后,四成以上的局里线索只剩一个答案
- 难点从「缩小范围」变成「看出那个词」
- 诚实声明: 程序知道完整答案池,玩家不知道。所以「只剩一个」对程序是确定的,对人仍然要靠想

### 4.2 10 字母答案的结构

| 指标 | 数值 |
|---|---|
| 含重复字母 | **95.0%** |
| 以 -S / -ED / -ING 结尾 | 44.8% |
| 以 -TION / -TIONS 结尾 | 7.2% |
| 最常见 3 字母结尾 | -ING 10.9% · -ION 7.0% · -TED 3.7% · -BLE 3.0% · -ENT 2.5% |
| 最常见 4 字母结尾 | -TION 5.9% · -TING 3.4% · -ABLE 2.5% · -ATED 2.4% |
| 最常见 2 字母开头 | CO 7.1% · RE 6.1% · IN 5.2% · PR 4.4% |
| 高频 5 字母 | **E · I · T · N · R**(9 字母是 E I R N A,T 取代了 A),覆盖 99.8% |

### 4.3 起手词 Top 10

REDUCTIONS 99.91%(剩 2.8)· DECORATING · INTRODUCES · RELOCATING · TOURMALINE · COMPLAINTS · BOUNDARIES · DUPLICATES · TRAMPOLINE · PERSUADING

### 4.4 走查(已验证)

答案 **BASKETBALL**:
1. **REDUCTIONS** → ⬜🟨⬜⬜⬜🟩⬜⬜⬜🟨,只剩 BASKETBALL 一个答案
2. **BASKETBALL** → 两步解出

教学点:
- 线索已经锁定答案: 第 6 位是 T,E 和 S 在别处,R、D、U、C、I、O、N 都不在
- 这正是 4.1 的 42%: 难的是从这些约束里想出 BASKETBALL
- 页面配一段「怎么从约束想词」: 先固定绿格,再把黄字母放进还空着的位置,最后套常见词形(复合词、-BALL / -BOARD 这类词尾)

---

## 5. 完整大纲(~1,900 词)

### Section 1 · H2: What Is 10 Letter Wordle?
**150 词 · 主词 ×4**
- 可引用定义段: "10 Letter Wordle is a free, unlimited word puzzle where you guess a hidden ten-letter word in six tries, with the same green, yellow and gray clues as the classic game."
- 颜色一段;答案池 / 合法猜测数;覆盖 unlimited、"wordle 10 letters"

### Section 2 · H2: How to Play 10 Letter Wordle in 5 Steps
**220 词 · 主词 ×4 · HowTo**
1. Open with a word that covers E, I, T, N and R
2. Read all ten tiles as constraints
3. Lock greens, move yellows, drop grays
4. Solve within six guesses
5. Start a new round instantly

### Section 3 · H2: One Guess Is Often Enough to Pin It Down ⭐
**320 词 · 主词 ×4 · 图 B(4–10 字母「锁定条」堆叠图)+ 10 字母剩余数分布小表**
- 数据钩子: "In 10 Letter Wordle, a strong first guess leaves just one possible answer 42% of the time. In classic five-letter Wordle, that happens about once in a hundred games."
- H3 `Every extra letter is another clue`(跨长度表述: 4 字母 0.4% → 10 字母 42%)
- H3 `What is left after the opener`(分布: 1 / 2–3 / 4–10 / 11+)
- H3 `Pinned down is not the same as solved`(程序知道答案池;人要想出这个词)
- H4 `How we measured it`

### Section 4 · H2: 10 Letter Wordle vs 9 Letter and Classic Wordle
**170 词 · 主词 ×3 · 三列对比表**
- 只剩 1 个的比例、平均剩余、答案池、合法猜测、重复字母、解题器平均步数

### Section 5 · H2: The Best 10-Letter Starter Words (Data-Backed)
**230 词 · 主词 ×3**
- 数据钩子: 高频字母变成 E、I、T、N、R(A 掉出前五)
- Top 10 表 + H3 `Why REDUCTIONS comes out on top` + H3 `Easier-to-remember alternatives`(DECORATING、INTRODUCES、RELOCATING)+ H4 `Method`

### Section 6 · H2: How 10-Letter Wordle Answers Are Built ⭐
**230 词 · 主词 ×2 · 图 C(10 字母常见结尾)**
- H3 `Nineteen in twenty repeat a letter`(95%)
- H3 `-ING and -TION lead the endings`(-ING 10.9%、-ION 7.0%,-TION 单独 5.9%)
- H3 `The beginnings that show up most`(CO、RE、IN)
- H3 `Long words are often built from parts`(举例,不给比例: BACKGROUND、PLAYGROUND、HEADPHONES)

### Section 7 · H2: Watch a 10 Letter Wordle Get Solved
**200 词 · 主词 ×2 · 图 A(两行走查棋盘)**
- 两步 `.steps` + H3 `How to think of the word from the clues`(固定绿格 → 放黄字母 → 套词形)

### Section 8 · H2: 6 Tips to Win More 10 Letter Wordle Games
**180 词 · 主词 ×2 · 每条一个 H3**
1. Cover E, I, T, N and R first
2. Expect a repeated letter
3. Write the clues out as a pattern(如 `_ _ _ _ _ T _ _ _ _`)
4. Test -ING and -TION early
5. Look for two words in one
6. Don't waste a guess when only one word fits

### Section 9 · H2: Frequently Asked Questions
**300 词 · 主词 ×4 · FAQPage**
1. How many guesses do you get in 10 Letter Wordle?
2. Is 10 Letter Wordle harder than 9 Letter Wordle?
3. Can one guess really leave only one answer?
4. What is the best starting word for 10 Letter Wordle?
5. Can I play 10 Letter Wordle unlimited?
6. Do ten-letter answers include plurals?
7. Are my stats saved?
8. Is this the official Wordle?

### Section 10 · H2: More Ways to Play
卡片: 9 Letter Wordle / 8 Letter Wordle / All Wordle Games

---

## 6. Schema / 内链

- **Schema:** WebApplication + FAQPage + HowTo + BreadcrumbList(同 8、9 字母页)
- **出链:** `/9-letter-wordle/`、`/8-letter-wordle/`、`/best-wordle-starting-words/`、`/games/`、`/`
- **入链(上线时改):**
  - `/games/` 加 10 字母卡(`thumbs/letters-10.svg`),描述改「4 to 10」
  - 9 字母页 More Ways: 7 Letter 卡换成 10 Letter
  - 页脚 Letter Variants 加 10 字母
  - 首页文案「4–9」改「4–10」
  - sitemap 分级、SEO 审计、REQUIREMENTS.md

---

## 7. 实现阶段的数据任务

1. 清洗 10 字母答案池(专有名词、网页 / 实验室术语、敏感词;同 9 字母做法),`apply-blocklist.mjs` 加 `answers-10.json`
2. `starter-word-analysis.mjs 10`
3. `generate-length-stats.mjs`:
   - 长度加到 10
   - 新增「开局后剩余数分布」(只剩 1 个 / 2–3 / 4–10 / 11+)
   - 加 10 字母走查
   - 8、9 字母页的图和数字保持原范围不变
4. `words.ts` 加 10 字母 loader

---

## 8. 实现记录(2026-10-27)

清洗后答案池 **2,969 词**(剔除专有名词、网页 / 软件 / 法律 / 实验室术语后回填,屏蔽词去掉 31 个)。正式数字以 `src/data/length-stats.json` 为准:

- 开局后只剩 1 个答案 41.3%(初步 42.1%);2–3 个 35.3%;4–10 个 21.7%;11+ 1.7%;最大的一组 19 个
- 跨长度只剩 1 个: 4 字母 0.4% → 5 字母 1.2% → 7 字母 12.2% → 9 字母 32.1% → 10 字母 41.3%
- 解题器平均 2.39 步、最多 4 步;随便猜 100% 在 6 次内、最多 5 步
- 重复字母 95.1%;≥3 元音 97.1%;最常见结尾 -ING 12.1%、-ION 6.7%;开头 CO 7.3%、RE 6.2%、IN 5.2%
- 高频 5 字母 E、I、T、N、R(和 9 字母比,T 进、A 出)
- 走查 REDUCTIONS → BASKETBALL: 开局后确实只剩 BASKETBALL 一个

**起手词排名的修复:** `starter-word-analysis.mjs` 原来按取两位小数后的消除率排序,10 字母的 DECORATING 和 REDUCTIONS 都是 99.90%,并列时按词表顺序,DECORATING 排在了实际剩余更少的 REDUCTIONS 前面。现在按未取整的值排序。这次只重算了 10 字母;4–9 字母的数据文件没动(重算会改变 5、6、7、9 字母页的排名,6 字母第一名会从 SATIRE 变成 SLATER,交给用户决定)。

实测正文(第二屏起)1,967 词,主词 27 次,密度 1.37%。

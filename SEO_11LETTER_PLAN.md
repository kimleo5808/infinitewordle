# /11-letter-wordle/ 内容方案 (Backlinko Skyscraper 2.0)

> 方法论: Backlinko Tool/Game Page(Authority 裁剪版)+ GEO Playbook
> 目标关键词: `11 letter wordle` · 玩意图
> 目标字数: ~1,900 词(主词 ~27 次,密度 ~1.4%)
> 竞品调研: 4 家(见第 3 节)· 版本 v1.0 · 2026-10-27
> 姊妹页: 8 / 9 / 10 字母方案 · 6 次猜测(已定)

---

## 1. 关键词战略

| 词项 | 角色 | 出现次数 |
|---|---|---|
| 11 letter wordle | **主词** | ~27 |
| eleven-letter word / answer | 同义 | 8 |
| 11 letter wordle unlimited | 长尾 | 2 |
| wordle 11 letters | 长尾(词序变体) | 1 |

**四页分工(避免内容重复):**

| | 核心问题 | 独有数据 |
|---|---|---|
| 8 字母 | 更难吗? | 开局后剩余候选漏斗、重复字母 |
| 9 字母 | 6 次够不够? | 两种策略的步数分布、常见结尾 |
| 10 字母 | 一猜能锁定吗? | 开局后只剩唯一答案的比例 |
| **11 字母(本方案)** | **长词是怎么拼出来的?** | **答案里藏着哪些 5 字母 Wordle 词、哪些词尾家族最常见** |

---

## 2. 元数据

```
Title:  11 Letter Wordle — Play Unlimited Free Online                 (45 chars ✓)
Meta:   Play 11 Letter Wordle free and unlimited. Guess the hidden
        eleven-letter word in six tries, and spot the five-letter words
        hiding inside it.                                              (140 chars ✓)
H1:     11 Letter Wordle
Sub:    Guess the hidden eleven-letter word in six tries. Unlimited
        rounds, no signup.                                             (78 chars)
OG:     /og/11-letter-wordle.png
```

---

## 3. 竞品调研(2026-10-27)

| 竞品页 | 正文字数 | FAQ | 猜测次数 | 问题 / 特点 |
|---|---|---|---|---|
| [wordly.org](https://wordly.org/11-letter-words-wordle) | ~165 | 无 | 6 | 示例又是 5 字母词;语言列表重复;提示浏览器过旧 |
| [wordles.org](https://wordles.org/word-games/11-letter-wordle/) | ~950 | 8 题 | 6 | 无依据的说法最多(「科学和学术词汇经常出现」但没给词表分析;「两个探索词胜过四个仓促猜测」);残缺 H2、空的 "Gameplay video" |
| [wordler.org](https://wordler.org/11-letter-wordle) | ~475 | 6 题 | 没写明 | 24 种语言 |
| [wordleplay.com](https://wordleplay.com/11-letter-words) | ~275 | 无 | 没写明 | 交叉推广为主 |

**空白点:** 0/4 有真实数据。wordles.org 说「学术词汇常见」,我们可以给出真实的词尾和词根统计来回应这个问题。

---

## 4. 独有数据(初步实测,2026-10-27)

> 基于**未清洗**的 11 字母答案池(3,000 词,已过 ENABLE)。实现时先清洗,由脚本重算,页面数字全部从 JSON 读取。

### 4.1 长词里藏着 5 字母 Wordle 词

用本站 5 字母答案池(2,296 词)在每个 11 字母答案里做连续子串匹配:

- **30.6% 的 11 字母答案里藏着至少一个 5 字母答案**
- 藏得最多的: RATIO 40 个 · INTER 36 · GRAPH 30 · TABLE 25 · TRACT 20 · UNDER 19 · PRESS 19 · SUPER 17 · COUNT 15
- 例子: CORPORATION(RATIO)、PHOTOGRAPHY(PHOTO / GRAPH)、COMFORTABLE(TABLE)、UNDERGROUND(UNDER / ROUND)、APPOINTMENT(POINT)

跨长度对比: 6 字母 30.5% · 7 字母 23.6% · 8 字母 29.5% · 9 字母 32.7% · 10 字母 30.9% · 11 字母 30.6%。

比例和长度关系不大,所以页面不讲「越长越多」:
- 讲「三成答案里都有一个你认识的 5 字母词」
- 讲「藏得最多的是哪几个」

### 4.2 词尾家族

| 词尾 | 占比 |
|---|---|
| -TION / -TIONS | 11.1% |
| -ATION / -ATIONS | 7.8% |
| -ING | 11.1% |
| -MENT / -MENTS | 3.0% |
| -ITY / -ITIES | 3.0% |
| -ABLE / -IBLE | 2.8% |
| 以上任一,或 -S / -ED 结尾 | 63.6% |

### 4.3 其他

- 含重复字母 **97.9%**;平均每个答案只用 8.5 个不同字母
- 高频 5 字母: E · I · T · N · A
- 猜测次数: 解题器最多 4 步;随便猜也 100% 在 6 次内(最多 4 步)

### 4.4 走查(候选,实现时按清洗后的起手词重新验证)

答案 **PHOTOGRAPHY**,以未清洗词库的起手词 DUPLICATORS 为例:
1. 开局 → 剩 6 个: PHOTOGRAPHY、ETHNOGRAPHY、ORTHOGRAPHY、PERPETRATOR、OVERPAYMENT、PARATROOPER
2. 认出 -GRAPHY 词族(里面藏着 GRAPH),第二步在词族里选一个能区分的词
3. 解出

> 起手词风险: 未清洗词库的前十名里有 DUPLICATORS、GLUCOSAMINE、NEUTROPHILS 这类冷僻词或术语。清洗后第一名可能会换,页面会另给一个「好记的替代起手词」。

---

## 5. 完整大纲(~1,900 词)

### Section 1 · H2: What Is 11 Letter Wordle?
**150 词 · 主词 ×4**
- 可引用定义段: "11 Letter Wordle is a free, unlimited word puzzle where you guess a hidden eleven-letter word in six tries, using the same green, yellow and gray clues as the classic game."
- 颜色一段;答案池 / 合法猜测;unlimited、"wordle 11 letters";「站内最长的一档」

### Section 2 · H2: How to Play 11 Letter Wordle in 5 Steps
**220 词 · 主词 ×4 · HowTo**
1. Open with a word that covers the top five letters
2. Read all eleven tiles
3. Lock greens, move yellows, drop grays
4. Solve within six guesses
5. Start a new round instantly

### Section 3 · H2: Words Inside Words: The Five-Letter Answers Hiding in 11 Letter Wordle ⭐
**320 词 · 主词 ×4 · 图 B(藏得最多的 5 字母词)**
- 数据钩子: "Nearly one in three 11 Letter Wordle answers has a classic five-letter answer hiding inside it. RATIO alone hides in 40 of them."
- H3 `The five-letter words that hide most often`(RATIO、INTER、GRAPH、TABLE……配图 B)
- H3 `Why RATIO turns up so often`(-RATION 词族: CORPORATION、PREPARATION、DECLARATION)
- H3 `Use the words you already know`(对 Wordle 玩家的直接意义: 看到 T-A-B-L-E 的线索就想 -TABLE)
- H4 `How we counted`(子串匹配方法,跨长度对比一句: 每个长度都约三成)

### Section 4 · H2: How 11-Letter Wordle Answers Are Built ⭐
**260 词 · 主词 ×3 · 图 C(词尾家族)**
- H3 `Two endings cover one answer in five`(-TION(S) 11.1% + -ING 11.1%)
- H3 `Nearly every answer repeats a letter`(97.9%;平均 8.5 个不同字母)
- H3 `Prefixes are worth a guess too`(最常见的开头)

### Section 5 · H2: 11 Letter Wordle vs 10 Letter and Classic Wordle
**170 词 · 主词 ×3 · 三列对比表**

### Section 6 · H2: The Best 11-Letter Starter Words (Data-Backed)
**220 词 · 主词 ×3**
- Top 10 表 + H3 `Why {best} comes out on top` + H3 `Easier-to-remember alternatives` + H4 `Method`

### Section 7 · H2: Watch an 11 Letter Wordle Get Solved
**200 词 · 主词 ×2 · 图 A**
- 走查 + H3 `Spotting the word family`(从线索认出 -GRAPHY)

### Section 8 · H2: 6 Tips to Win More 11 Letter Wordle Games
**180 词 · 主词 ×2 · 每条一个 H3**
1. Cover the top five letters first
2. Hunt for a five-letter word inside
3. Test -TION and -ING early
4. Expect repeated letters
5. Think in word families(-GRAPHY、-RATION、-MENT)
6. Split the family before you guess the answer

### Section 9 · H2: Frequently Asked Questions
**300 词 · 主词 ×4 · FAQPage**
1. How many guesses do you get in 11 Letter Wordle?
2. Is 11 Letter Wordle the longest version?
3. Is 11 Letter Wordle harder than 10 Letter Wordle?
4. What is the best starting word for 11 Letter Wordle?
5. Can I play 11 Letter Wordle unlimited?
6. Why do so many answers end in -TION?
7. Are my stats saved?
8. Is this the official Wordle?

### Section 10 · H2: More Ways to Play
卡片: 10 Letter Wordle / 9 Letter Wordle / Infinite Wordle(5 字母,链到藏词的主题)

---

## 6. Schema / 内链

- **Schema:** WebApplication + FAQPage + HowTo + BreadcrumbList
- **出链:**
  - `/10-letter-wordle/`、`/9-letter-wordle/`
  - `/`: 「classic five-letter Wordle」,Section 3
  - `/words/`: five-letter word lists,Section 3
  - `/best-wordle-starting-words/`、`/games/`
- **入链(上线时改):**
  - `/games/` 加 11 字母卡,描述改「4 to 11」
  - 10 字母页 More Ways: 8 Letter 卡换成 11 Letter
  - 页脚 Letter Variants 加 11 字母
  - 首页文案「4–10」改「4–11」
  - sitemap、SEO 审计、REQUIREMENTS.md

---

## 7. 实现阶段的数据任务

1. 清洗 11 字母答案池(同 9、10 字母做法),`apply-blocklist.mjs` 加 `answers-11.json`
2. `starter-word-analysis.mjs 11`(已用修复后的精确排序)
3. `generate-length-stats.mjs`:
   - 长度加到 11
   - 新增「藏着的 5 字母答案」统计: 每个长度的比例、11 字母藏得最多的词、示例
   - 新增 11 字母词尾家族统计
   - 加 11 字母走查
   - 8 / 9 / 10 字母页的图和数字保持原范围不变
4. `words.ts` 加 11 字母 loader

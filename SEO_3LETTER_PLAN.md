# /3-letter-wordle/ 内容方案 (Backlinko Skyscraper 2.0)

> 方法论: Backlinko Tool/Game Page(Authority 裁剪版)+ GEO Playbook
> 目标关键词: `3 letter wordle` · 玩意图
> 目标字数: ~1,900 词(主词 ~27 次,密度 ~1.4%)
> 竞品调研: 4 个来源(见第 3 节)· 版本 v1.0 · 2026-10-27
> 姊妹页: 4 字母页(旧版,无数据)、8–11 字母方案 · 6 次猜测(和全站一致)

---

## 1. 关键词战略

| 词项 | 角色 | 出现次数 |
|---|---|---|
| 3 letter wordle | **主词** | ~27 |
| three-letter word / answer | 同义 | 8 |
| 3 letter wordle unlimited | 长尾 | 2 |
| wordle 3 letters | 长尾(词序变体) | 1 |

**和已有长度页的分工(避免内容重复):**

| | 核心问题 | 独有数据 |
|---|---|---|
| 4 字母 | 入门版 | 起手词排名(无跨长度数据) |
| 8 字母 | 更难吗? | 开局后剩余候选漏斗、重复字母 |
| 9 字母 | 6 次够不够? | 两种策略的步数分布、常见结尾 |
| 10 字母 | 一猜能锁定吗? | 开局后只剩唯一答案的比例 |
| 11 字母 | 长词是怎么拼出来的? | 藏在答案里的 5 字母词、词尾家族 |
| **3 字母(本方案)** | **最短的词是不是最简单?** | **6 次内的胜率按长度对比、「陷阱词族」、猜一个不可能是答案的词反而更好** |

---

## 2. 元数据

```
Title:  3 Letter Wordle — Play Unlimited Free Online                  (44 chars ✓)
Meta:   Play 3 Letter Wordle free and unlimited. Guess the hidden
        three-letter word in six tries. It is shorter than classic
        Wordle, but harder to win.                                    (143 chars ✓)
H1:     3 Letter Wordle
Sub:    Guess the hidden three-letter word in six tries. Unlimited
        rounds, no signup.                                            (77 chars)
OG:     /og/3-letter-wordle.png
```

---

## 3. 竞品调研(2026-10-27)

| 来源 | 正文字数 | FAQ | 猜测次数 | 问题 / 特点 |
|---|---|---|---|---|
| [wordles.org](https://wordles.org/word-games/3-letter-wordle/) | ~1,200 | 7 题 | 6 | 没有任何数据;「有条理的玩家通常三四步解出」没有依据;「元音几乎出现在每个短词里」不对(SKY、TRY、GYM 都没有);锚点断链,相关游戏列表链到自己 |
| [wordly.org 儿童版](https://wordly.org/wordle-for-kids) | ~400 | 无 | 6 | 3–11 字母都有,词库限 8 年级以内;没写颜色规则;没有 FAQ;提示浏览器过旧 |
| rjuuc.edu.np 等「3 Letter Wordle Game」页 | — | — | — | 寄生在学校、企业子域名上的垃圾页,内容互相抄 |
| Thirdle / Lingle | — | — | 3 / 多盘 | 不同玩法(3 轮内猜词、三盘同时),不是同一意图 |

**另外:** wordly.org、wordlegame.org 的长度页都从 4 字母起步,主流竞品没有正经的 3 字母页。

**空白点:**
- 0/4 有真实数据
- 竞品一致把 3 字母说成「适合新手、更容易」。我们的模拟结果正好相反,这就是本页的独有角度。

---

## 4. 独有数据(初步实测,2026-10-27)

> 基于**临时答案池**(460 词:ENABLE 词典 ∩ 词频前 650,人工去掉缩写、人名、冷僻词和敏感词,再补回 EWE、PRY、WRY 等常见词)。实现时正式审词,由脚本重算,页面数字全部从 JSON 读取。

### 4.1 最短的词最难在 6 次内赢

「随便猜一个符合线索的词」的玩家,6 次内的胜率:

| 长度 | 3 | 4 | 5 | 6 | 7–11 |
|---|---|---|---|---|---|
| 6 次内胜率 | **约 63%** | 86.1% | 98.0% | 99.9% | 100% |
| 只猜可能答案的求解器 | 74.8% | 92.8% | 99.3% | 100% | 100% |

**原因:**
- 最好的开局词 OAT 之后,平均还剩 98.4 个答案,约占答案池的 21%。5 字母只剩 2.6%,11 字母只剩 0.1%
- 3 个格子最多只有 27 种颜色组合,5 个格子有 243 种,所以每一猜给的信息少得多

### 4.2 陷阱词族

只差一个字母的词组(两个位置固定、一个位置可变):

| 词族 | 个数 | 成员 |
|---|---|---|
| _AD | 12 | HAD BAD MAD DAD PAD SAD CAD RAD LAD TAD FAD WAD |
| _OW | 11 | NOW HOW LOW ROW WOW BOW COW TOW POW VOW MOW |
| _ET | 11 | GET SET LET YET NET PET MET WET JET BET VET |
| _UT / _AP / _IT / _AT / _AG | 各 10 | … |

- **64.8% 的答案属于 6 个以上成员的词族**:一个一个试,6 次可能不够
- 51.3% 属于 7 个以上成员的词族

### 4.3 「烧掉」一猜反而更好

允许猜「不可能是答案的词」的求解器:
- 6 次内胜率 **92.0%**(只猜可能答案的求解器是 74.8%)
- 平均 4.78 步

**例子:** 答案 HAT,开局 OAT 后剩 9 个 -AT 词。
- 一个个猜(BAT、CAT……)最坏还要 9 步
- 改猜 HEM:它不可能是答案,但一次测出 H、E、M 三个首字母,把 9 个词分成 4 组,最大一组 6 个

### 4.4 其他

- 中间那格是元音: 78.0%;辅音-元音-辅音结构: 66.1%
- 没有 A/E/I/O/U 的答案: 3.7%(WHY、TRY、DRY、FLY、SKY、SPY、CRY、GYM……)
- 含重复字母: 10.7%(ADD、EGG、ZOO、BOO)
- 高频字母: A · E · O · T · I
- 起手词(只算答案池里的词): OAT 98.4 · EAT 98.9 · ATE 99.0 · TEA 101.9。不限答案池时第一名是 TAE(冷僻苏格兰词),页面不推荐

### 4.5 走查

答案 **HAT**:
1. OAT → A、T 绿,O 灰,剩 9 个 -AT 词
2. HEM(故意猜一个不可能是答案的词)→ H 绿,只剩 HAT
3. HAT → 解出,用了 3 次

---

## 5. 完整大纲(~1,900 词)

### Section 1 · H2: What Is 3 Letter Wordle?
**150 词 · 主词 ×4**
- 可引用定义段: "3 Letter Wordle is a free, unlimited word puzzle where you guess a hidden three-letter word in six tries, using the same green, yellow and gray clues as the classic game."
- 颜色一段;答案池大小 + 合法猜测(ENABLE 词典里的全部三字母词);unlimited、"wordle 3 letters";站内最短的一档,但不是最容易的

### Section 2 · H2: How to Play 3 Letter Wordle in 5 Steps
**220 词 · 主词 ×4 · HowTo**
1. Open with a vowel-heavy word
2. Read all three tiles
3. Lock greens, move yellows, drop grays
4. Solve within six guesses(提示: 不一定要猜可能的答案)
5. Start a new round instantly

### Section 3 · H2: Why the Shortest Wordle Is the Hardest to Win ⭐
**320 词 · 主词 ×4 · 图 B(各长度 6 次内胜率)**
- 数据钩子: "Guess any word that fits the clues and you win 3 Letter Wordle only about 63% of the time. In classic five-letter Wordle, the same habit wins 98% of games."
- H3 `One guess tells you less`(开局后剩 21% 的答案 vs 5 字母 2.6%)
- H3 `Three tiles, 27 color patterns`(27 vs 243)
- H3 `Short words are easy to think of, hard to tell apart`(难点从想词变成区分词)
- H4 `How we measured it`(每个答案都模拟一遍;两种玩家;3 次带种子的随机)

### Section 4 · H2: The Trap Families That Eat Your Guesses ⭐
**280 词 · 主词 ×3 · 图 C(最大的陷阱词族)**
- 数据钩子: "Nearly two in three 3 Letter Wordle answers share two letters, in place, with at least five other answers."
- H3 `The biggest families`(_AD 12、_OW 11、_ET 11……)
- H3 `Why six guesses run out`(一个个试,_AD 最坏要 12 次)
- H3 `Families hide at the end too`(两个固定位置不一定是后两位,例如 B_G、P_T 型,实现时按数据挑一个)

### Section 5 · H2: The Burner Guess: When a Wrong Word Is the Right Move ⭐
**260 词 · 主词 ×3 · 三种玩家对比表**
- 数据钩子: "Letting the solver guess words that cannot be the answer lifts its six-guess win rate from 75% to 92%."
- 表: 只猜可能答案的求解器 / 随便猜符合线索的词 / 可以猜任何词的求解器 × 6 次内胜率、平均步数、最多步数
- H3 `HEM beats HAT`(-AT 词族的例子)
- H3 `When to burn a guess`(简单规则: 剩下的候选多于剩余次数,就烧一猜)
- H4 `What counts as a burner`(只要是合法猜测就行;页面说明合法猜测词表)

### Section 6 · H2: 3 Letter Wordle vs 4 Letter and Classic Wordle
**170 词 · 主词 ×3 · 三列对比表**
- 行: 猜测次数、答案池、合法猜测、开局后剩余答案(数量 + 占比)、颜色组合数(27 / 81 / 243)、6 次内胜率(随便猜)、求解器 6 次内胜率、含重复字母

### Section 7 · H2: The Best 3-Letter Starter Words (Data-Backed)
**200 词 · 主词 ×3**
- Top 10 表 + H3 `Why {best} comes out on top` + H3 `Put a vowel in the middle`(78%)+ H3 `Not every answer has a vowel`(3.7%,回应竞品说法)+ H4 `Method`

### Section 8 · H2: Watch a 3 Letter Wordle Get Solved
**180 词 · 主词 ×2 · 图 A**
- 走查 OAT → HEM → HAT + H3 `Spending one guess to save three`

### Section 9 · H2: 6 Tips to Win More 3 Letter Wordle Games
**180 词 · 主词 ×2 · 每条一个 H3**
1. Open with OAT, EAT or ATE
2. Put a vowel in the middle
3. Spot the family early
4. Burn a guess when the family is bigger than your guesses left
5. Remember Y(SKY、TRY、GYM)
6. Doubles are rare, but real(ADD、EGG、ZOO)

### Section 10 · H2: Frequently Asked Questions
**300 词 · 主词 ×4 · FAQPage**
1. How many guesses do you get in 3 Letter Wordle?
2. Is 3 Letter Wordle easier than regular Wordle?(否,给数据)
3. Is 3 Letter Wordle good for kids?(词都常见,但会输,教孩子烧一猜)
4. What is the best starting word for 3 Letter Wordle?
5. Can I play 3 Letter Wordle unlimited?
6. Which words are accepted as guesses?
7. Are my stats saved?
8. Is this the official Wordle?

### Section 11 · H2: More Ways to Play
卡片: 4 Letter Wordle / Infinite Wordle(经典 5 字母)/ 11 Letter Wordle(另一端)

---

## 6. Schema / 内链

- **Schema:** WebApplication + FAQPage + HowTo + BreadcrumbList
- **出链:**
  - `/4-letter-wordle/`、`/11-letter-wordle/`
  - `/`: 「classic five-letter Wordle」,Section 3
  - `/wordle-solver/`: Section 5(求解器)
  - `/best-wordle-starting-words/`、`/games/`
- **入链(上线时改):**
  - `/games/` 加 3 字母卡,描述改「3 to 11」
  - 4 字母页 More Ways 加 3 字母卡
  - 页脚 Letter Variants 加 3 字母
  - 首页文案「4–11」改「3–11」
  - sitemap、SEO 审计、REQUIREMENTS.md

---

## 7. 实现阶段的数据任务

1. **词库:**
   - `generate-wordlists.mjs`: 3 字母答案也必须在 ENABLE 里(目前只对 ≥8 字母要求)
   - 3 字母合法猜测改为 ENABLE 的全部三字母词 ∪ 答案,去掉 dwyl 里的缩写(USA、DEC、FAQ……)
   - 答案池正式人工审词,目标 450–500 个;频率表很靠后的常见词(EWE、PRY、WRY)用补充名单加回
   - 敏感词进 `_blocklist.mjs`,`apply-blocklist.mjs` 加 `answers-3.json`
2. `starter-word-analysis.mjs 3`
3. `generate-length-stats.mjs`:
   - 长度加到 3;**8–11 字母页和它们的图改为只取 ≥4 字母,保证逐字节不变**
   - 3 字母新增第三种玩家「可以猜任何词的求解器」(3 字母只有约 1,000 个合法猜测,算得动)
   - 新增陷阱词族统计、颜色组合数、3 字母走查、两张新图
4. `words.ts` 加 3 字母 loader

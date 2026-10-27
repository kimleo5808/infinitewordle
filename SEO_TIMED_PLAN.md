# /timed-wordle/ 内容方案 (Backlinko Skyscraper 2.0)

> 方法论: Backlinko Tool/Game Page(Authority 裁剪版)+ GEO Playbook
> 目标关键词: `timed wordle` · 玩意图(限时挑战)
> 目标字数: ~1,900 词(主词 ~25 次,密度 ~1.3%)
> 竞品调研: 4 个来源(见第 3 节)· 版本 v1.0 · 2026-10-27

---

## 1. 关键词战略

| 词项 | 角色 | 出现次数 |
|---|---|---|
| timed wordle | **主词** | ~25 |
| speed wordle | 次要(H2、FAQ) | 4 |
| wordle with a timer / wordle timer | 次要 | 3 |
| wordle speedrun | 长尾 | 2 |

**和站内其他页的分工:**
- 长度页、自定义页讲「一个词怎么猜」
- 本页讲「**限时里怎么猜得快**」:省掉思考时间比少猜一步更值钱,所以独有数据是「固定开局」

---

## 2. 元数据

```
Title:  Timed Wordle — Beat the Clock, Unlimited Free Online         (52 chars ✓)
Meta:   Play Timed Wordle free: solve as many five-letter words as
        you can in three minutes, and learn the two-word opening
        that skips the thinking.                                      (140 chars ✓)
H1:     Timed Wordle
Sub:    Solve as many words as you can before the clock runs out.
        Free, no signup.                                              (74 chars)
OG:     /og/timed-wordle.png
```

---

## 3. 竞品调研(2026-10-27)

| 竞品 | 规则 | 正文 | 问题 / 特点 |
|---|---|---|---|
| [Speedle](https://tck.mn/wordle)(hello wordl 的分支) | 速通: 尽快解完 N 题(标准 10 题) | 只有规则和排行 | 社区纪录: 标准模式 10 题 **33.41 秒**,作者本人 36.47 秒。偏硬核,没有入门内容 |
| [Wordl](https://totuslotus.itch.io/wordl)(itch.io) | 90 秒起,每解出一个 +20 秒;6 次没解出就结束 | ~115 词 | 学习项目;评论区有人报告重复字母判色错误 |
| [Speed Wordle](https://uniqueimpact.itch.io/endless-wordle)(itch.io) | 倒计时,猜得好或解出可加时间;5 条命;按步数计分 | — | 规则复杂,页面没有策略内容 |
| Codle(可下载游戏) | 含「Timed Wordle (5 Minutes)」模式 | — | 要下载安装,不是网页 |

**空白点:**
- 网页上没有一个说明完整的限时版:竞品都是 itch.io 小游戏或速通工具
- 0/4 讲「限时里怎么提速」,也没有任何数据

---

## 4. 独有数据(实测,2026-10-27)

> 5 字母答案池 2,295 个词,每个都解一遍。开局后用只猜可能答案的求解器。实现时由脚本生成,页面数字全部从 JSON 读取。

### 4.1 「不用想」的固定开局

不看第一步的颜色,开局直接连猜两个(或三个)固定的词:

| 开局 | 只剩 1 个答案 | 平均剩余 | 平均总步数 | 6 次内解出 |
|---|---|---|---|---|
| RAISE,之后看颜色想下一步 | 1.2% | 60.5 | 3.60 | 99.3% |
| **RAISE + CLOUT**(固定) | **22.9%** | 5.1 | **3.72** | **99.5%** |
| RAISE + CLOUT + NYMPH(固定) | 65.0% | 1.8 | 4.24 | 99.7% |

- **结论:** 固定第二个词平均只多 0.12 步,6 次内的解出率反而略高,而且第二步完全不用想
- CLOUT 是在 RAISE 之后、所有和 RAISE 不重字母的词里筛出来的最佳第二词。也可以用 CLOTH、COUNT,差别很小
- 用 RAISE + CLOUT 时,42.0% 的答案在第三步解出

### 4.2 三分钟能解几个词(按每步耗时推算)

以固定开局的 3.72 步 / 词计算:

| 每步耗时(含翻牌) | 3 分钟解出 |
|---|---|
| 3 秒 | ~16 个 |
| 4 秒 | ~12 个 |
| 5 秒 | ~10 个 |
| 8 秒 | ~6 个 |
| 10 秒 | ~5 个 |

**参照:** Speedle 社区的 10 题纪录是 33.41 秒,约每题 3.3 秒。

**为什么本站限时模式要快速翻牌:** 普通模式每步翻牌要等 1.6 秒,按 3.72 步算每个词光等动画就要 6 秒。限时模式把动画压到约 0.5 秒。

### 4.3 走查

答案 **ACTOR**:
1. RAISE → R、A 黄
2. CLOUT → C、O、T 黄
3. 两行都没有绿格,但答案池里只剩 ACTOR 一个词 → 第三步解出

---

## 5. 完整大纲(~1,900 词)

### 首屏 · 游戏
- 开始前: 大号倒计时 + 时长选择(1 / 3 / 5 分钟,默认 3)+ 最好成绩 + Start
- 进行中: 倒计时、已解出数、棋盘、键盘

### Section 1 · H2: What Is Timed Wordle?
**150 词 · 主词 ×4**
- 可引用定义段: "Timed Wordle is a free word game where you solve as many hidden five-letter words as you can before a three-minute clock runs out. Each word gets six guesses; solve it or miss it, the next word starts at once."
- 规则、1 / 3 / 5 分钟、"speed wordle"、不用注册

### Section 2 · H2: How to Play Timed Wordle in 5 Steps
**200 词 · 主词 ×3 · HowTo**
1. Pick a time(1、3 或 5 分钟)
2. Press Start or type your first guess
3. Solve each word in six guesses
4. Keep going: a new word appears the moment one ends
5. Beat your best score

### Section 3 · H2: The No-Think Opening: Two Words That Do the Work ⭐
**320 词 · 主词 ×3 · 图 B(固定开局后只剩 1 个答案的比例)**
- 数据钩子: "Opening every word with RAISE and then CLOUT, whatever the colors, leaves exactly one possible answer 22.9% of the time, and costs only 0.12 extra guesses on average."
- H3 `Why thinking time is the real enemy`
- H3 `RAISE, then CLOUT`(为什么是 CLOUT:十个不重复的常用字母)
- H3 `A third fixed word for the bravest`(NYMPH:65.0% 锁定,但多 0.6 步)
- H4 `How we tested it`

### Section 4 · H2: How Many Words Can You Solve in Three Minutes? ⭐
**240 词 · 主词 ×3 · 推算表**
- 每步耗时 → 三分钟能解几个词
- H3 `What the fastest players manage`(Speedle 纪录,注明来源)
- H3 `Why our flips are faster here`(动画从 1.6 秒压到约 0.5 秒)

### Section 5 · H2: Timed Wordle vs Classic Wordle
**170 词 · 主词 ×2 · 对比表**
- 行: 时间限制、每局词数、每个词的猜测次数、没解出怎么办、计分、统计

### Section 6 · H2: Watch a Timed Wordle Word Fall in Three Guesses
**180 词 · 主词 ×2 · 图 A**
- 走查 RAISE → CLOUT → ACTOR + H3 `Reading two rows at once`

### Section 7 · H2: 6 Tips to Score Higher in Timed Wordle
**200 词 · 主词 ×2 · 每条一个 H3**
1. Use the same two openers every time
2. Type on a real keyboard if you can
3. Don't hunt for the perfect third guess
4. Move on fast after a miss(本站自动跳下一个)
5. Watch for doubles late in a word
6. Warm up with one-minute runs

### Section 8 · H2: Frequently Asked Questions
**300 词 · 主词 ×4 · FAQPage**
1. How long is a round of Timed Wordle?
2. What happens if I don't solve a word?
3. How is Timed Wordle scored?
4. What is the best opening for speed Wordle?
5. Does the timer pause?(不暂停)
6. Is my best score saved?
7. Can I play Timed Wordle unlimited?
8. Is this the official Wordle?

### Section 9 · H2: More Ways to Play
卡片: Infinite Wordle / Custom Wordle / Quordle(另一种挑战)

---

## 6. Schema / 内链

- **Schema:** WebApplication + FAQPage + HowTo + BreadcrumbList
- **出链:**
  - `/`(经典 Wordle)、`/best-wordle-starting-words/`(Section 3)
  - `/custom-wordle/`、`/quordle/`、`/games/`
- **入链(上线时改):**
  - `/games/` 的「More Puzzles & Tools」加 Timed Wordle 卡片
  - 首页 More Ways 加卡片
  - 页脚 Play & Tools 加 Timed Wordle
  - sitemap、SEO 审计、REQUIREMENTS.md

---

## 7. 实现阶段的数据任务

1. `generate-length-stats.mjs`(或单独脚本):
   - 固定开局的三种策略统计(4.1)、最佳第二 / 第三词
   - 走查 ACTOR、图 B
2. 推算表(4.2)在页面里按 JSON 里的平均步数计算,不写死
3. Speedle 纪录写死并注明来源和查看日期(外部数据)

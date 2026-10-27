# /custom-wordle/ 内容方案 (Backlinko Skyscraper 2.0)

> 方法论: Backlinko Tool Page(Authority 裁剪版)+ GEO Playbook
> 目标关键词: `custom wordle` · 工具意图(做一个题发给别人)
> 目标字数: ~1,900 词(主词 ~25 次,密度 ~1.3%)
> 竞品调研: 4 家(见第 3 节)· 版本 v1.0 · 2026-10-27

---

## 1. 关键词战略

| 词项 | 角色 | 出现次数 |
|---|---|---|
| custom wordle | **主词** | ~25 |
| make your own wordle | 次要(H2、FAQ) | 4 |
| create your own wordle | 次要 | 3 |
| wordle maker / custom wordle maker | 次要 | 3 |
| custom wordle generator | 长尾 | 1 |

**和站内其他页的分工:**
- 长度页(3–11 字母)讲「这个长度怎么玩」
- 本页讲「**出题人选什么词、给几次机会,题才好玩**」,所以独有数据是「什么样的词难猜」

---

## 2. 元数据

```
Title:  Custom Wordle — Make Your Own Wordle Free, No Signup          (52 chars ✓)
Meta:   Make your own Wordle in seconds. Pick any 3- to 11-letter
        word, add a hint, and share a free link. A built-in check
        shows how hard your word is.                                  (144 chars ✓)
H1:     Custom Wordle
Sub:    Pick a word, see how hard it is, and send a link. Free, no
        signup.                                                       (66 chars)
OG:     /og/custom-wordle.png
```

**带参数的链接**(`/custom-wordle/?p=…`)和出题页是同一个静态页面,canonical 一律指向 `/custom-wordle/`。

---

## 3. 竞品调研(2026-10-27)

| 竞品 | 正文 | 出题规则 | 链接 | 问题 / 特点 |
|---|---|---|---|---|
| [Strive Math](https://mywordle.strivemath.com/)(mywordle.me 跳转到这里,这个词下的头部) | **86 词** | 任意长度;4 种语言;有「No Dictionary」选项 | `?word=iogop`(MAPLE 简单加密) | 只有工具,没有任何说明内容;没看到提示、猜测次数选项 |
| [word.rodeo](https://word.rodeo/) | ~225 词 | 3–15 字母;可加提示、成功留言、猜测次数;9 种语言 | 数据在链接里 | 结果页有模板占位符(「? attempts」「??:??」);规则没写答案本身要不要是词典词;推广按钮重复 |
| NYT「Create Your Wordle Puzzle」([Variety 报道](https://www.aol.com/articles/wordle-launches-create-wordle-puzzle-160000764.html),2025 年底) | — | **只有 All Access / Games 订阅用户能出题**;4–7 字母;可加一条提示;不收脏话、部分宠物名和圈内梗 | 唯一链接,玩家不用订阅 | 要付费;长度窄;名字类的词可能被拒 |
| [WordroW / PuzzleMe](https://amuselabs.com/games/wordrow/) | ~850 词 | 任意长度,可以是短语 | iframe 嵌入 | 面向企业:个人免费,团队要联系销售;没写猜测次数和提示 |

**空白点:**
- 0/4 告诉出题人「你的词有多难」。我们在出题时当场给出求解器的步数和近似词数量
- 0/4 有数据讲「什么样的词难猜」
- 免费 + 3–11 字母 + 允许人名 + 可加提示 + 可调次数,四家里没有一家全有

---

## 4. 独有数据(实测,2026-10-27)

> 5 字母答案池全部 2,296 个词,用只猜可能答案的求解器从最佳开局词 RAISE 开始各解一遍。实现时由脚本生成,页面数字全部从 JSON 读取。

### 4.1 近似词才是真正的陷阱

「近似词」= 和答案只差一个字母、其余位置相同的答案(例如 WATCH 和 BATCH、HATCH、LATCH……)。

| 近似词个数(含自己) | 答案数 | 平均步数 | 超过 6 步 |
|---|---|---|---|
| 1(没有近似词) | 573 | 3.52 | 0.2% |
| 2–3 | 1,312 | 3.53 | 0.2% |
| 4–5 | 331 | 3.81 | 0.9% |
| **6 个以上** | **80** | **4.49** | **11.3%** |
| 全部 | 2,296 | 3.60 | 0.7% |

### 4.2 重复字母几乎不影响

| | 平均步数 | 超过 6 步 |
|---|---|---|
| 有重复字母(742) | 3.68 | 0.5% |
| 没有重复字母(1,554) | 3.56 | 0.8% |

和「双字母最难」的常见说法相反。

### 4.3 冷僻字母影响一点

含 J、Q、X、Z、V、K: 平均 3.84 步(超过 6 步 1.3%);不含: 3.54 步(0.5%)。

### 4.4 求解器最难解的词

LOVER 9 步 · GONER 8 · VAUNT 8 · CRAZE / CRAZY / FOYER / GRAZE / PAPER / SHAVE / SWORE / TAUNT / WASTE / WATCH / WIGHT 各 7 步。

LOVER 是全池最难的词,情人节出题可以直接用这个点。

### 4.5 长度怎么选(复用 `length-stats.json`)

「随便猜一个符合线索的词」的玩家 6 次内胜率: 3 字母 62.6% · 4 字母 86.1% · 5 字母 98.0% · 6 字母 99.9% · 7–11 字母 100%。

结论: 想难就选短词,想让对方一定能解出就选长词。

---

## 5. 完整大纲(~1,900 词)

### 首屏 · 出题工具(见 UI 方案)
- 输入词、选猜测次数、可选提示 → 当场显示难度 → 生成链接

### Section 1 · H2: What Is a Custom Wordle?
**150 词 · 主词 ×4**
- 可引用定义段: "A custom Wordle is a Wordle puzzle where you choose the hidden word. You make it here, then send a link: your friend plays it with the usual green, yellow and gray clues."
- 免费、不用注册;3–11 字母;人名和圈内梗也可以;链接里看不出答案

### Section 2 · H2: How to Make Your Own Wordle in 4 Steps
**220 词 · 主词 ×3 · HowTo**
1. Pick a word(3–11 字母)
2. Check how hard it is(难度检测器的三项读数)
3. Add a hint and choose the number of guesses
4. Share the link

### Section 3 · H2: What Makes a Custom Wordle Hard? ⭐
**340 词 · 主词 ×4 · 图 B(近似词个数 vs 平均步数)**
- 数据钩子: "Words with six or more one-letter lookalikes took our solver 4.49 guesses on average, and 11.3% of them needed more than six. Across all 2,296 classic answers, only 0.7% did."
- H3 `Lookalikes are the real trap`(WATCH 一族的例子)
- H3 `Double letters barely matter`(3.68 vs 3.56)
- H3 `Rare letters add a little`(3.84 vs 3.54)
- H3 `The words that stumped our solver`(LOVER 9 步……)
- H4 `How we measured it`

### Section 4 · H2: Pick the Right Length for Your Custom Wordle
**200 词 · 主词 ×2 · 图 C(复用 3 字母页的各长度胜率图)**
- 短词反而难: 3 字母 62.6%、5 字母 98.0%、7 字母起 100%
- 给出建议: 想难就 3–4 字母并多给两次机会;想轻松就 6 字母以上
- 链到 `/3-letter-wordle/`、`/11-letter-wordle/`

### Section 5 · H2: Custom Wordle Ideas for Every Occasion
**260 词 · 主词 ×3 · 每个场合一个 H3**
- `Birthdays and names` · `Classrooms and spelling lists` · `Holidays and seasons`(LOVER 情人节)· `Teams, clubs and brands` · `Announcements`
- 每个场合给 2–3 个示例词,示例词的难度实现时用检测器算出来再写

### Section 6 · H2: Names, Inside Jokes and Words Not in the Dictionary
**180 词 · 主词 ×2**
- 任何 3–11 个字母都可以出题;词典里没有的词会提示出题人
- 玩家仍可以猜这个答案本身,其余猜测必须是词典词,这样线索才有意义
- 冒犯性词语会被拒绝

### Section 7 · H2: Custom Wordle Makers Compared
**200 词 · 主词 ×2 · 对比表**
- 列: 本站 / NYT Create / Strive Math / word.rodeo
- 行: 价格、出题门槛、长度、提示、猜测次数、非词典词、难度检测
- 只写调研时实际看到的事实,注明「2026 年 10 月查看」

### Section 8 · H2: 6 Tips for a Custom Wordle People Enjoy
**180 词 · 主词 ×2 · 每条一个 H3**
1. Pick a word your players know
2. Check the lookalikes before you send it
3. Give short words more guesses
4. Add a hint for names and inside jokes
5. Don't rely on double letters to make it hard
6. Test the link before you share it

### Section 9 · H2: Frequently Asked Questions
**300 词 · 主词 ×4 · FAQPage**
1. Is this custom Wordle maker free?
2. Can I use a name or a word that is not in the dictionary?
3. Can players see the answer in the link?
4. How many letters can a custom Wordle have?
5. Can I change the number of guesses?
6. Do players need an account?
7. Is this the New York Times puzzle creator?(不是;NYT 的出题功能面向订阅用户)
8. Can I make a Wordle for my class?

### Section 10 · H2: More Ways to Play
卡片: Infinite Wordle / 3 Letter Wordle(最难赢的长度)/ Wordle Solver

---

## 6. Schema / 内链

- **Schema:** WebApplication + FAQPage + HowTo + BreadcrumbList
- **出链:**
  - `/`(经典 Wordle)、`/3-letter-wordle/`、`/11-letter-wordle/`
  - `/hardest-wordle-answers/`: Section 3,「求解器最难解的词」
  - `/wordle-solver/`、`/games/`
- **入链(上线时改):**
  - `/games/` 的「More Puzzles & Tools」加 Custom Wordle 卡片
  - 首页 More Ways 或 How to Play 加一句链接
  - 页脚 Play & Tools 加 Custom Wordle
  - 玩家解完自定义题后,结果卡上的「Make your own」按钮链回出题页
  - sitemap、SEO 审计、REQUIREMENTS.md

---

## 7. 实现阶段的数据任务

1. `generate-length-stats.mjs`: 5 字母模拟时记录每个答案的步数,输出 4.1–4.4 的分组数据和最难的词,画图 B
2. 难度检测器的规则写进 `src/lib/custom.ts`,和脚本用同一个求解器逻辑(见 UI 方案)
3. Section 5 的示例词用检测器跑一遍,把真实的步数写进正文

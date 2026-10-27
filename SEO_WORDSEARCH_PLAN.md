# /word-search/ + /word-search/christmas/ 内容方案 (Backlinko Skyscraper 2.0)

> 方法论: Backlinko Tool Page(Authority 裁剪版)+ GEO Playbook
> 两个页面: `/word-search/`(品类主页,hub)→ `/word-search/christmas/`(季节主题,spoke)
> 目标关键词: `word search` · `christmas word search`(都是「玩 + 打印」双意图)
> 字数: 主页 ~1,950 词 · 圣诞页 ~1,850 词;主词密度都在 1.4–1.7%
> 上级文档: `GAMES_REQUIREMENTS.md` 第 3.3 节、第 5 节 · 版本 v1.0 · 2026-10-27
> **时间节点:** 圣诞页必须在 2026-11-30 前上线;越早被收录越好,目标 11 月中旬

---

## 1. 关键词战略

### 1.1 `/word-search/`

| 词项 | 角色 | 出现次数 | 落地位置 |
|---|---|---|---|
| word search | **主词** | ~32 | 全页 |
| word search puzzle(s) | 同义 | 6 | 定义段、玩法、FAQ |
| printable word search | 长尾(打印意图) | 3 | Section 6、FAQ |
| free word search / word search online | 长尾 | 各 1–2 | Section 1、FAQ |
| word find | 同义(美式叫法) | 1 | Section 1 |

### 1.2 `/word-search/christmas/`

| 词项 | 角色 | 出现次数 | 落地位置 |
|---|---|---|---|
| christmas word search | **主词** | ~26 | 全页 |
| christmas word search printable | 长尾(打印意图,竞品最多) | 3 | Section 2、FAQ |
| hard christmas word search | 长尾 | 2 | Section 4、FAQ |
| christmas word search for kids | 长尾 | 2 | Section 4、7 |
| with answers / answer key | 语义 | 4 | Section 2、FAQ |
| holiday word search | 同义 | 2 | 散布 |

**搜索量:** 手头没有关键词工具,不编造数字。已知参考: thewordsearch.com 近 3 个月约 50.5 万访问、68% 来自搜索(Similarweb 2026-09,见需求文档第 2 节);`christmas word search` 是强季节词,12 月是峰值。

**密度口径:** 同 8 字母页,只算第二屏起的正文(含表格和 FAQ),上线前按渲染后的 HTML 实测。`\bword search\b` 不匹配复数 `word searches`,方案里的次数只算单数。

---

## 2. 元数据

```
/word-search/
Title:  Word Search — Free Online Puzzles to Play or Print            (50 chars ✓)
Meta:   Play free word search puzzles online or print them with an answer
        key. Three levels, ten themes, and every grid checked so each word
        appears once.                                                  (146 chars ✓)
H1:     Word Search
Sub:    Find every hidden word. Drag across the letters, or tap the first
        and last.                                                      (75 chars)

/word-search/christmas/
Title:  Christmas Word Search — Play Online or Print Free              (49 chars ✓)
Meta:   Free Christmas word search puzzles to play online or print with an
        answer key. Easy to hard, six holiday themes from Santa's workshop
        to the Nativity.                                               (150 chars ✓)
H1:     Christmas Word Search
Sub:    Find the holiday words hidden in the grid. Play here or print it,
        answer key included.                                           (86 chars)
OG:     /og/word-search.png · /og/christmas-word-search.png(1200×630)
```

---

## 3. 竞品调研(2026-10-27)

### 3.1 `word search`(品类大词)

| 竞品页 | 正文字数 | H2 | FAQ | 首屏 | 特点 |
|---|---|---|---|---|---|
| [thewordsearch.com](https://thewordsearch.com/) | ~100 | 1 | 无 | 静态大图,没有可玩的格子 | 数百个主题(`/cat/`、`/puzzle/{id}/`)、出题器、打印页;单题页正文只有一句描述 |
| [arkadium.com/games/word-search](https://arkadium.com/games/word-search) | ~500 | 3 | 无 | 可玩(嵌入游戏) | 三档难度、计时排行、提示加时、看广告解锁整词、每日题 |
| [wordgames.com/word-search.html](https://www.wordgames.com/word-search.html) | ~320 | 5 | 5 题 | 点一下 Play 才出格子 | 6 种语言、主题随机出格、每日主题题 |

### 3.2 `christmas word search`(季节词)

搜索结果几乎**全是可打印合集**(PDF + 答案页),**前排没有一家能在线玩**。

| 竞品页 | 正文字数 | 题数 | 难度 | 答案 | 在线玩 | 特点 |
|---|---|---|---|---|---|---|
| [homemade-gifts-made-easy.com](https://www.homemade-gifts-made-easy.com/christmas-word-search.html) | ~750 | 16 | 3 档(10/20/30 词) | ✓ 图片 | ✗ | FAQ 4 题;不写格子尺寸、不列词表;难度描述前后矛盾 |
| [biblegamescentral.com](https://biblegamescentral.com/christmas-word-search/) | ~1,100 | 10 | 2 档(12×12/12 词、15×15/25 词) | ✓ PDF | ✗ | 圣经章节主题;写明格子尺寸和年龄 |
| [lemonsandlattes.com](https://lemonsandlattes.com/christmas-word-search-printables/) | ~75 | 10 | 3 档 | ✓ | ✗ | 正文几乎没有 |
| [momsandmunchkins.ca](https://www.momsandmunchkins.ca/christmas-word-search/) | ~350 | 1 | 无 | ✗ | ✗ | 列出全部 29 个词;横竖词分颜色圈的小玩法 |

### 3.3 空白点 = 本页机会

| 机会 | 竞品情况 | 本页做法 |
|---|---|---|
| **在线玩 + 一键打印 + 答案页** | 品类页能玩但不能打印(Arkadium),圣诞页能打印但不能玩 | 同一页: 在线玩、打印题目、打印答案页,三个按钮 |
| **真实数据** | 0/7 | 主页: 1.2 万个生成格子的实测;圣诞页: 「最难找的圣诞词」排行 |
| **质量保证** | 没人提 | 每个格子都检查「每个词只出现一次」(不查的话 15×15 难度约 1/10 的格子会出现重复词) |
| **写清规格** | 大多不写格子尺寸和方向 | 难度对照表: 尺寸、词数、方向全部写明 |
| **题量** | 合集 10–16 张固定题 | 6 个圣诞主题 × 3 档难度,每档都能无限换题 |
| **同一题发给全班** | 只能发 PDF | 「复制本题链接」,链接里带题号,全班打开是同一张 |

---

## 4. 独有数据(原型实测,2026-10-27)

**方法:** 用原型生成器(`8 方向放词 → 按英文字母频率填空格`)在 3 档难度下各生成 4,000 个圣诞主题格子,共 1.2 万个;另外用 2 万个 15×15 格子统计每个词的「假起点」。实现阶段由 `scripts/generate-wordsearch-stats.mjs` 用正式生成器重算,页面数字全部从 JSON 读取。

### 4.1 主页用: 扫最稀有的字母,候选起点少一半

| 难度 | 格子 | 按首字母扫,平均要查几个格 | 按词里最稀有的字母扫 | 少了 |
|---|---|---|---|---|
| Easy | 10×10 | 5.4 | 2.8 | 48% |
| Medium | 12×12 | 7.3 | 3.8 | 48% |
| Hard | 15×15 | 10.9 | 5.8 | 47% |

### 4.2 主页用: 不检查的话,约 1/10 的难题会出现重复词

| 难度 | 随机填字后,至少一个词意外出现两次的格子占比 | 最常重复的词 |
|---|---|---|
| Easy | 2.5% | ELF、TREE、NOEL |
| Medium | 4.8% | ELF、TREE、NOEL |
| Hard | **9.9%** | ELF、TREE、STAR |

短词最容易被随机字母「拼」出第二份。正式生成器会对每个格子做全方向检查,发现重复就重填,所以本站每个词保证只出现一次。

### 4.3 圣诞页用: 最难找和最好找的圣诞词

「假起点」= 格子里和这个词前两个字母相同、但不是答案的相邻字母对。假起点越多,眼睛越容易被骗。

| 最难找 | 假起点/格 | 最好找 | 假起点/格 |
|---|---|---|---|
| REINDEER | 18.7 | YULE | 0.8 |
| ELVES | 12.7 | FUDGE | 0.8 |
| ELF | 12.5 | MYRRH | 1.0 |
| ANGEL | 10.3 | JINGLE | 1.0 |
| TINSEL | 9.4 | VIXEN | 1.1 |

结论: 以常见字母(E、R、T、S)开头、自身又重复这些字母的词最难找;以 J、Y、V、F 这类少见字母开头的词一眼就能看到。REINDEER 的假起点是 YULE 的 20 多倍。

> 填空字母按英文字母频率抽取(E、T、A 多,Q、Z 少),看起来更像真实文字,也让难度更真实。均匀随机填字时重复率低一些(Hard 5.7%),稀有字母扫描的优势也小一些(10.3 → 6.8)。

**诚实声明:** 这些是格子本身的统计,不是玩家实测。页面写成「格子里有多少干扰」,不写成「玩家要多花多少秒」。

---

## 5. `/word-search/` 完整大纲(~1,950 词)

**写作规则:** 每段 ≤ 3 句、≤ 60 词;一段一件事;数据句放段首;长内容拆列表或表格。

### 首屏(不计入正文)

```
H1:  Word Search
Sub: Find every hidden word. Drag across the letters, or tap the first and last.
[工具栏: 主题 ▾ · Easy / Medium / Hard · New puzzle · Print]
[GAME: 格子 + 词表 + 计时]
```

### Section 1 · H2: What Is a Word Search?
**160 词 · 主词 ×4**
- 可引用定义段(≤45 词): "A word search is a grid of letters with a list of words hidden inside it. Words can run across, down, diagonally or backwards, and you win by finding every one."
- 第 2 段: 起源。一般认为最早发表于 1968 年 Norman E. Gibat 的 *Selenby Digest*(Oklahoma 州 Norman 市)。也叫 word find、word seek。
- 第 3 段: 本站版本: 免费、不注册,3 档难度、10 个主题,能在线玩也能打印。

### Section 2 · H2: How to Play Word Search in 5 Steps
**230 词 · 主词 ×4 · HowTo schema**
- H3 `Step 1: Pick a theme and a level`
- H3 `Step 2: Find a word from the list`
- H3 `Step 3: Drag across it, or tap the first and last letter`(键盘: 方向键移动,Enter 选起点和终点)
- H3 `Step 4: Watch it cross off`
- H3 `Step 5: Finish the list, or start a new puzzle`
- 💡 小贴士框: 每档难度的最好成绩保存在浏览器里。

### Section 3 · H2: Easy, Medium and Hard Word Search: What Changes
**200 词 · 主词 ×3**

| | Easy | Medium | Hard |
|---|---|---|---|
| Grid | 10 × 10 | 12 × 12 | 15 × 15 |
| Words | 8 | 12 | 16 |
| Directions | → ↓ | → ↓ ↘ ↗ | all 8, including backwards |

- 每档一句话说明适合谁(不写具体年龄承诺)。

### Section 4 · H2: We Generated 12,000 Word Search Grids. Here's What Hides a Word ⭐
**300 词 · 主词 ×4 · 配图: 图 B1、图 B2**
- 数据钩子段: "In a 15×15 word search, a word's first letter shows up about 11 times. Its rarest letter shows up about 6."
- H3 `Scan for the rarest letter, not the first`(表 4.1 + 图 B1)
- H3 `One random grid in ten hides a duplicate`(9.9%,ELF/TREE;本站检查后为 0;图 B2)
- H4 `How we measured it`(生成方法、字母频率填字、只统计格子不统计玩家)

### Section 5 · H2: 8 Tips to Find Words Faster
**220 词 · 主词 ×3 · 每条一个 H3**
1. Hunt the rarest letter first
2. Look for double letters(LL、EE、OO 在格子里很显眼)
3. Sweep one direction at a time
4. Find long words first
5. Check the edges(长词常靠边)
6. Read backwards on Hard
7. Use the word list as a checklist
8. Take a break and come back

### Section 6 · H2: Printable Word Search: Print a Puzzle and Its Answer Key
**180 词 · 主词 ×3**
- H3 `Print the puzzle`(只打印格子、词表、姓名栏,自动隐藏页眉页脚)
- H3 `Print the answer key`(答案页把每个词圈出来)
- H3 `Share one puzzle with a class`(复制本题链接,所有人打开同一张)

### Section 7 · H2: Word Search Themes
**150 词 · 主词 ×2**
- 10 个常驻主题一行一个(Animals、Food & Drink、Ocean、Space、Sports、Weather、Jobs、Music、Nature、Five-Letter Words)
- H3 `Seasonal: Christmas` → 链 `/word-search/christmas/`
- Five-Letter Words 主题链 `/words/`(站内 5 字母词表)

### Section 8 · H2: Word Search for Kids and Classrooms
**150 词 · 主词 ×2**
- 只写用法(拼写练习、词汇表复习、安静活动、提早完成的学生),**不写没有出处的教育效果**(维基百科也没有引用来源)。

### Section 9 · H2: Frequently Asked Questions
**300 词 · 主词 ×4 · FAQPage schema**
1. Is this word search free?
2. Can words go backwards or diagonally?
3. Can I print a word search with the answers?
4. Can a word appear twice in the grid?(不会,每个格子都检查过)
5. How many words are in each puzzle?
6. Do I get the same puzzle every time?(首题固定,New puzzle 无限换;题号链接可分享)
7. Does it work on a phone or tablet?
8. Who invented the word search?

### Section 10 · H2: More Puzzles to Play
**60 词** · 卡片: Christmas Word Search / Infinite Wordle / Connections / All games

---

## 6. `/word-search/christmas/` 完整大纲(~1,850 词)

### 首屏(不计入正文)

```
H1:  Christmas Word Search
Sub: Find the holiday words hidden in the grid. Play here or print it, answer key included.
[工具栏: 主题 ▾(6 个圣诞主题)· Easy / Medium / Hard · New puzzle · Print]
[GAME]
```

### Section 1 · H2: About This Christmas Word Search
**150 词 · 主词 ×4**
- 可引用定义段: "This Christmas word search is a free holiday puzzle you can play online or print. Pick one of six themes and three levels, then find every festive word hidden in the grid."
- 第 2 段: 一共多少个词({wordCount},从 JSON 读)、6 个主题、3 档难度、每档能无限换题。
- 第 3 段: 面向全家: 孩子用 Easy,大人挑战 Hard。

### Section 2 · H2: How to Play or Print a Christmas Word Search
**200 词 · 主词 ×3 · HowTo schema**
- H3 `Play online`(拖动 / 点首尾 / 键盘)
- H3 `Print the puzzle and the answer key`(覆盖 "christmas word search printable"、"with answers")
- H3 `Send the same puzzle to a whole class`

### Section 3 · H2: 6 Christmas Word Search Themes
**300 词 · 主词 ×4 · 每个主题一个 H3,列 5 个样词**
1. Classic Christmas(TREE、WREATH、TINSEL、ORNAMENT、STOCKING)
2. Santa's Workshop(ELVES、TOYS、SLEIGH、WORKSHOP、NORTHPOLE)
3. The Reindeer(DASHER、DANCER、PRANCER、VIXEN、BLITZEN,出自 1823 年的公版诗 *A Visit from St. Nicholas*)
4. Christmas Treats(GINGERBREAD、EGGNOG、FUDGE、COCOA、CHESTNUTS)
5. Winter Wonderland(SNOWFLAKE、ICICLE、MITTENS、SLED、FROST)
6. The Nativity(MANGER、BETHLEHEM、SHEPHERD、MAGI、MYRRH)— 写明这是宗教主题,其他 5 个是非宗教主题

**避开商标角色名:** 不用 Rudolph、Grinch、Frosty、Elf on the Shelf 等。

### Section 4 · H2: Easy, Medium or Hard Christmas Word Search?
**180 词 · 主词 ×3**
- 难度对照表(同主页,数据同源)+ 「适合谁」一列(Easy: early readers / Medium: older kids / Hard: teens and adults,写成建议,不写成标准)。
- 覆盖 "hard christmas word search"、"christmas word search for kids"。

### Section 5 · H2: The Hardest Christmas Words to Find ⭐ 独有数据
**280 词 · 主词 ×4 · 配图: 图 C(假起点排行)**
- 数据钩子段: "REINDEER is the hardest word in our Christmas word search: a typical 15×15 grid holds about 19 false starts for it. YULE has fewer than one."
- H3 `Why REINDEER hides in plain sight`(R、E 常见,词里又重复 E)
- H3 `Why JINGLE, MYRRH and VIXEN jump out`(J、Y、X 少见)
- H4 `How we counted false starts`

### Section 6 · H2: 6 Tips for Christmas Word Search Puzzles
**180 词 · 主词 ×2 · 每条一个 H3**
1. Start with J, X, Y and Z words(JINGLE、VIXEN、YULE、BLITZEN)
2. Spot the doubles(HOLLY、BELLS、COOKIES、EGGNOG)
3. Remember there are no spaces(CANDYCANE、NORTHPOLE)
4. Save REINDEER and ELVES for last
5. On Hard, read every word backwards too
6. Race a friend on the same puzzle(复制链接)

### Section 7 · H2: Ways to Use It This Christmas
**200 词 · 主词 ×2**
- H3 `An advent puzzle a day`(12 月 1–24 日每天一张)
- H3 `Party and family game`(打印多份比速度、分队)
- H3 `Classroom and travel`(打印 + 答案页、全班同一题)

### Section 8 · H2: Frequently Asked Questions
**300 词 · 主词 ×4 · FAQPage schema**
1. Is this Christmas word search free to print?
2. Does it come with an answer key?
3. Is there a hard Christmas word search for adults?
4. Which level is best for kids?
5. How many words are in each puzzle?
6. Is there a religious Christmas word search?(Nativity 主题)
7. Can I play on a phone or tablet?
8. Can I get a different puzzle each time?

### Section 9 · H2: More Holiday Puzzles
**60 词** · 卡片: Word Search(全部主题)/ Infinite Wordle / Connections

---

## 7. Schema

两页都用四件套,复用 Layout 全站 Organization:

- **WebApplication**: `applicationCategory: GameApplication`、`offers price 0`
- **FAQPage**: 文本与页面 FAQ 完全一致(答案里的链接在 schema 里去掉标签)
- **HowTo**: 主页 5 步 / 圣诞页 3 步
- **BreadcrumbList**:
  - 主页: Infinite Wordle → Wordle Games → Word Search
  - 圣诞页: Infinite Wordle → Wordle Games → Word Search → Christmas Word Search

---

## 8. 内链矩阵

**出链:**

| 起点 | 目标 | 锚文本 | 位置 |
|---|---|---|---|
| 主页 | `/word-search/christmas/` | Christmas word search | Section 7、10 |
| 主页 | `/words/` | five-letter word lists | Section 7 |
| 主页 | `/`、`/connections/`、`/games/` | Infinite Wordle / Connections / all games | Section 10 |
| 圣诞页 | `/word-search/` | word search(全部主题) | Section 1、9 |
| 圣诞页 | `/`、`/connections/`、`/games/` | — | Section 9 |

**入链(上线时同步改):**
- `/games/`: 新增「Word Games」分组或放进 Tools & twists,加 Word Search 卡(缩略图 `thumbs/word-search.svg`)
- `Footer.astro`: Wordle Games 列加 `Word Search`;12 月期间加 `Christmas Word Search`(之后可保留)
- `/games/` 页 meta 和 hero 文案相应补一句

---

## 9. GEO 信号核对

- [x] ≥ 3 个带方法说明的统计(稀有字母扫描、重复词比例、假起点排行)
- [x] 两页各一段 ≤ 45 词的可引用定义
- [x] FAQ 直接 Q→A
- [x] 历史事实有出处(Gibat 1968,维基百科;不写没有出处的教育效果)
- [x] SSG 静态渲染: 首题在构建时渲染进 HTML,不依赖 JS 也能看到和打印
- [ ] 作者署名: 全站没有作者体系,沿用现状

---

## 10. 实现阶段的数据与工程任务

1. `src/lib/wordsearch.ts`: 带种子的生成器(同一题号永远出同一张)、3 档难度规则、按字母频率填空、**每个词只出现一次**的全方向检查、选择校验。配单元测试。
2. `src/data/wordsearch-themes.json`: 10 个常驻主题 + 6 个圣诞主题,每个约 30 词,人工编写;过一遍 `_blocklist.mjs`;不用商标角色名。
3. `scripts/generate-wordsearch-stats.mjs`: 用正式生成器重算第 4 节全部数字,输出 `src/data/wordsearch-stats.json` 和图 B1、B2、C(桌面 + 手机两版,同 8 字母页做法)。
4. 打印样式: 题目页、答案页两种模式;隐藏页眉页脚、广告和正文。
5. 两个页面 + 入链 + sitemap 分级 + `_seo-audit.mjs` + `REQUIREMENTS.md`。

---

## 11. 实现记录(2026-10-27)

正式数据以 `src/data/wordsearch-stats.json` 为准(`scripts/generate-wordsearch-stats.mjs` 直接调用页面用的 `src/lib/wordsearch.ts`),和第 4 节原型数字有出入:

- **稀有字母扫描:** Easy 5.0 → 2.8、Medium 6.9 → 3.9、Hard 10.2 → 5.8,少 43–44%(10 个常驻主题,每档 4,000 格,共 1.2 万格)
- **不检查时的重复词:** Easy 1.5%、Medium 3.5%、Hard 6.8%(原型 9.9% 只用了圣诞词);最常重复的是 DEW、OBOE、OAK;检查后 0 / 12,000
- **圣诞假起点(1.2 万个 Hard 格):** 最难 REINDEER 16.7、TEDDY 16.3、HEAVEN 15.2;最好找 YULETIDE 0.9、JOY 0.9;原型里的 YULE 不在正式词表
- **新增数据:** 按主题平均,最难 Santa's Workshop(每词 6.2),最容易 Winter Wonderland(4.6),写进圣诞页 Section 5

实测正文(第二屏起):

| 页面 | 正文词数 | 主词 | 密度 |
|---|---|---|---|
| `/word-search/` | 1,677 | word search ×26 | 1.55% |
| `/word-search/christmas/` | 1,603 | christmas word search ×21 | 1.31% |

圣诞页初稿 1,404 词,补了「最难主题」数据段、Sunday school 用法、2 个 FAQ 和一段「每个词只出现一次」说明后达标。FAQ 实际 10 题(多了「给全班打印一套」和「需要下载吗」)。

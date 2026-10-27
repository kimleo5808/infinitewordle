# 新增游戏需求文档

> 域名: **infinitewordle.net**
> 文档版本: v1.0 · 2026-10-27
> 关联文档: `REQUIREMENTS.md`(站点总需求) · 每个新页面另出 `SEO_<GAME>_PLAN.md` + `UI_<GAME>_PLAN.md`

---

## 1. 背景与目标

### 1.1 现状

站内已有的游戏:

- 单板 Wordle: 4 / 5 / 6 / 7 字母 (`GameBoard wordLength`)
- 多板: Dordle / Quordle / Octordle / Sedecordle (`MultiGameBoard`)
- 其他: Nerdle、Connections(往期题库)、Wordle Solver

AdSense 曾以「低价值内容」拒审,GSC 收录率很低(2026-08 时 4/670)。站内 96% 是程序化词表页,原创可玩页太少。

### 1.2 目标

1. **提高原创可玩页的占比**,直接回应拒审理由。
2. **吃通用品类词的搜索流量**(word search、hangman、word ladder 这类没有商标主人的词)。
3. **做一个原创日更游戏的实验**,验证能否带来直接访问和回访。

### 1.3 非目标

- 不追求游戏数量。
- 不开新域名,全部放在主域名子目录下。
- 不复刻具体的现有游戏(Strands、Spelling Bee、Letter Boxed、Waffle、Contexto 等)。
- 不做和单词无关的游戏(Suika、2048、跑酷类)。

---

## 2. 竞品调研结论

数据来源: Similarweb 2026-09 页面,近 3 个月访问量,均为估算值。

| 类型 | 站点 | 近 3 月访问 | 要点 |
|---|---|---|---|
| 原创日更 | wafflegame.net | 760 万 | 直接访问 74% |
| 原创日更 | squaredle.app | 620 万 | 直接访问 80% |
| 语义猜词 | contexto.me | 250 万 | 主要是品牌词 |
| 独立域名复刻 | spellbee.org | 230 万 | 靠精确匹配域名吃 "spelling bee" |
| 门户 | wordly.org | 170 万 | 30 个游戏分散在各自域名,organic 50% |
| 通用品类 | thewordsearch.com | 50.5 万 | 搜索流量 68% |
| 门户 | wordleunlimited.io | 25.6 万 | 15 个游戏,含跑题游戏 |
| 通用品类 | hangmanwordgame.com | 6.6 万 | 搜索流量 77%,头部站很弱 |
| NYT 复刻 | strands.game | 6.4 万 | — |
| 门户 | wordles.org | 未显示 | 50+ 薄游戏页,**环比 -92.64%** |

**四个判断:**

1. 游戏数量不等于流量。批量铺薄游戏页的 wordles.org 流量几乎归零。
2. 大流量单品靠每天回来玩的习惯(直接访问七八成),不靠 SEO。
3. SEO 的机会在通用品类词,而且这些词的头部站不强。
4. 复刻 NYT 游戏流量低、有法律风险。NYT 曾对 GitHub 上数百个 Wordle 克隆发 DMCA,wordle.at 因商标投诉下线。

---

## 3. 页面清单

工作量: S = 复用现有组件为主 · M = 新组件 + 新数据脚本 · L = 新引擎 + 大词库。
URL 为暂定,以各页 SEO 方案的关键词调研为准。

### 3.1 第一批: 引擎扩展

| 路径 | 游戏 | 目标关键词(待验证) | 复用 | 新增 | 工作量 |
|---|---|---|---|---|---|
| `/8-letter-wordle/` | 8 字母 Wordle | 8 letter wordle | `GameBoard` | 8 字母词库 | S |
| `/9-letter-wordle/` | 9 字母 Wordle | 9 letter wordle | 同上 | 9 字母词库 | S |
| `/10-letter-wordle/` | 10 字母 Wordle | 10 letter wordle | 同上 | 10 字母词库 | S |
| `/11-letter-wordle/` | 11 字母 Wordle | 11 letter wordle | 同上 | 11 字母词库 | S |
| `/3-letter-wordle/` | 3 字母 Wordle | 3 letter wordle | 同上 | 3 字母词库 | S |
| `/custom-wordle/` | 自定义出题 | custom wordle, make your own wordle | `GameBoard` | 出题表单 + URL 编码 | S–M |
| `/timed-wordle/` | 限时模式 | timed wordle, speed wordle | `GameBoard` | 计时器 + 连解计分 | M |

**说明:**

- 字母数变体沿用经典 6 次猜测(和 4/6/7 一致)。9–11 字母同样 6 次(2026-10-27 确认,依据见第 10 节第 2 条)。
- Custom Wordle: 出题人输入 3–11 字母的词,校验后生成 `?w=<编码>` 链接。编码只做混淆,不让答案在链接里直接可读。带参数的 URL 一律 canonical 到 `/custom-wordle/`。
- 限时模式: 3 分钟内连续解 5 字母词,解出一个立刻出下一个,计解出个数。6 次用完则跳到下一题。

### 3.2 第二批: 通用品类游戏

| 路径 | 游戏 | 目标关键词(待验证) | 复用 | 新增 | 工作量 |
|---|---|---|---|---|---|
| `/word-ladder/` | 单词阶梯 | word ladder, word ladder game | 4/5 字母词库 | 阶梯图构建脚本 + 每日题 | M |
| `/hangman/` | 猜字母 | hangman, hangman online | 答案池 + 字母频率 | 新组件 | S–M |
| `/word-scramble/` | 字母重组 | word scramble, word scramble game | 答案池 | 新组件 | S |
| `/unscramble/` | 重组工具(配套) | word unscrambler, unscramble words | 与上共用异位词索引 | 工具组件 | S |

**说明:**

- Word Ladder: 每步只改一个字母,从起点词走到终点词。玩法源自 1877 年 Lewis Carroll 的 Doublets。
  - 起点和终点从常用词答案池里选。
  - 中间步骤接受所有合法词(valid guesses)。
  - 构建时用 BFS 只在常用词里算最短步数,作为标准杆(par),保证用常见词就能走通。
  - 预生成 par 在 4–7 步之间的题目,分每日一题和无限模式。
- Hangman: 按长度和字母频率分难度。画面不一定用传统绞刑架,具体在 UI 方案里定。
- Word Scramble: 显示打乱后的字母,玩家拼回原词。支持提示(揭示一个字母)和连解计分。
- Unscramble 工具: 输入字母,列出能拼出的所有词,按长度分组。对应 `seo-growth-plan` P1 第 5 项,和游戏共用一套异位词索引。

### 3.3 第三批: 需要新词库的品类

| 路径 | 游戏 | 目标关键词(待验证) | 新增 | 工作量 |
|---|---|---|---|---|
| `/word-search/` | 找词 | word search, printable word search | 生成器 + 主题词表 + 打印样式 | M |
| `/word-search/christmas/` 等 | 主题找词 | christmas word search 等 | 主题词表 | 每页 S |
| `/word-grid/`(名称待定) | 字母方格找词 | word grid game 等 | 3–16 字母词库 + 求解器 | L |

**说明:**

- Word Search: 8–15 个词放进 10×10 到 15×15 的格子,8 个方向。每个主题页有固定题,另有「换一题」按钮,并提供打印版(打印样式隐藏页眉页脚和广告)。
- 主题子页上线时最多 3–5 个,每个都必须满足第 5 节的字数要求。其余主题放在主页面的主题选择器里,不单独开 URL,避免产生薄页。
- **时间节点:** 圣诞主题要在 2026-11-30 前上线,才能赶上 12 月的季节流量(见第 10 节待决定事项)。
- 字母方格: 4×4 和 5×5 格子,连相邻字母(8 邻接、不重复使用格子)组词,限时,按词长计分。题目在构建时生成,用求解器保证每题至少有 30 个常用词可找。
  - 合法词校验用「大词典 ∩ 频率表」,避免接受生僻怪词。
  - 名字避开 Boggle 和 GamePigeon 的 Word Hunt 这类已有品牌名,在 SEO 方案阶段确定。

### 3.4 第四批: 原创日更实验

| 路径 | 游戏 | 工作量 |
|---|---|---|
| 待定 | 接力 Wordle(暂名) | M |

**玩法:**

- 每天一组 5 局 5 字母 Wordle,所有玩家同一组题。
- 第 1 局自由开局。第 2–5 局的第一个猜测自动填入上一局的答案,并计入步数。
- 某局 6 次没解出,记 7 步,公布答案,接力继续。
- 总分 = 5 局总步数,越少越好。分享结果是 5 行步数格子。
- 另提供练习模式(无限)。

**命名:** 英文名不含 "Wordle"。原创游戏的品牌词流量才完全属于自己,也规避商标风险。

**成功标准(上线 4 周后评估):**

- 用 GA4(站内已接 `gtag`)埋三个事件: 开始、完成、分享。
- 看完成率、分享率,以及该页面的回访占比。
- 指标达不到预期就停止追加投入,只保留页面。具体阈值在该游戏的方案里定。

---

## 4. 通用技术需求

### 4.1 词库

- `scripts/generate-wordlists.mjs <length>` 已支持任意长度,第一批直接生成 3、8、9、10、11 字母。
- **屏蔽词表必须同步扩展。** `scripts/_blocklist.mjs` 目前只覆盖 4–7 字母,`scripts/apply-blocklist.mjs` 的 `POOLS` 也只列了 4 个文件。新长度上线前必须补齐,答案池里屏蔽词数量为 0。
- 长词(9–11 字母)的频率表噪音大,生成后人工抽查答案池前 200 个词。
- `src/lib/words.ts` 的 `ANSWER_LOADERS` / `GUESS_LOADERS` 增加新长度,保持每个长度单独动态导入。

### 4.2 每日题目

- 新增 `src/lib/daily.ts`: 按玩家本地日期算题号(题号 = 距起始日的天数),从构建时预生成的题目 JSON 里取题。
- 不把整本词典下发给客户端去现场算题。
- 每日题的往期存档页上线初期一律 `noindex`。

### 4.3 统计与分享

- 统计复用 `src/lib/storage.ts` 的 `loadStatsById` / `saveStatsById`,每个游戏一个独立 id。
- 分享复用 `src/lib/share.ts` 的 `shareOrCopy`,每个游戏自定义分享文本。

### 4.4 移动端

- 棋盘格子尺寸已由 `--cols` 按宽度推算(`game.module.css`)。11 列在 390px 宽度下约 27px,需要实测可读性,不够就调字体比例。
- 所有新游戏必须支持实体键盘和触屏两种输入。

### 4.5 性能

- 延续 `REQUIREMENTS.md` 2.2 的目标: 移动端 Lighthouse Performance ≥ 95,CLS < 0.05。
- 游戏岛屿用 `client:load`,词库按需动态导入,首屏不加载与当前游戏无关的数据。

---

## 5. 页面规范(每个新页面必须满足)

### 5.1 流程

1. **竞品调研:** 分析 3–5 家竞品的同类页面(结构、模块、字数、内链、交互)。
2. **SEO 内容方案:** 用 `backlinko-seo` skill 产出 `SEO_<GAME>_PLAN.md`。
3. **UI 设计方案:** 用 `frontend-design` skill 产出 `UI_<GAME>_PLAN.md`。
4. **用户确认**两份方案后再写代码。
5. **验证:** 构建通过、测试通过,然后在 1920 宽和 390 宽下截图检查渲染。

### 5.2 布局

- **首屏只放游戏。** 首屏内容只有: 页眉、H1、一行副标题、游戏本体(含键盘或操作区)。
- 首屏不放广告、目录、介绍段落。
- 首屏的检验标准: 在 1920×1080 和 390×844 两个视口下,不滚动就能看到并操作完整游戏。
- **SEO 内容从第二屏开始**,紧接在游戏区下方。

### 5.3 正文

- **字数:** 正文 ≥ 1,500 个英文词(含 FAQ,不含导航、页脚、按钮文字)。
- **关键词密度:** 核心关键词出现次数 ÷ 正文总词数,落在 1–3%。方案里列出预计次数,上线前按渲染后的 HTML 实测一次。
- **标题层级:** 使用 H2 / H3 / H4 多级结构。
- **段落要短:** 每段不超过 3 句、不超过 60 词。长内容拆成列表、表格或分步。
- 每页必须有一块**独有数据或独有内容**(比如该长度的起手词数据、真实题目走查),避免同类页面互相重复。3/8/9/10/11 字母页尤其要注意。

### 5.4 配图(由 Claude 生成)

每页至少 4 张:

| 图 | 格式 | 位置 |
|---|---|---|
| 玩法示例图 | SVG | `public/<slug>-example.svg`,参照现有 `6-letter-wordle-example.svg` |
| 数据图或走查图 | SVG,用真实数据脚本生成 | 正文中 |
| Hub 缩略图 | SVG | `public/thumbs/<slug>.svg` |
| OG 分享图 | 1200×630 PNG | 用 resvg 从 SVG 渲染(同 `scripts/build-og.mjs`),通过 `Layout` 的 `ogImage` 传入 |

- 图里的文字用英文,配色跟随站点主题变量。
- 每张图写明 `width` / `height`,第二屏以下的图用 `loading="lazy"`。
- `alt` 如实描述图片内容,自然包含关键词,不堆砌。

### 5.5 Schema

- 游戏页: `WebApplication`(applicationCategory: GameApplication) + `FAQPage` + `HowTo` + `BreadcrumbList`。
- 工具页: `WebApplication`(applicationCategory: UtilityApplication) + `FAQPage` + `BreadcrumbList`。

### 5.6 内链与收尾

- 每个新游戏页链接: `/games/`、2–3 个相关游戏、1 篇相关博客(如有)。
- 上线时同步更新: `/games/` hub、`astro.config.mjs` 的 sitemap 优先级分档、`scripts/_seo-audit.mjs` 的 `PAGES` 列表、`REQUIREMENTS.md` 3.1 页面清单。

### 5.7 合规

- 页脚保留 NYT 非关联免责声明。
- 原创游戏不使用其他游戏的名字、标志性视觉或标志性规则组合。

---

## 6. Hub 与导航

- `/games/` 现在叫「Wordle Games」,下设三个分区。新增分区:「Word Puzzles」(阶梯、猜字母、重组、找词、方格)和「Daily Original」(接力游戏)。
- 「wordle games」是这一页现有的目标词,改版时标题保留这个词,具体文案在 hub 改版方案里定。
- 页眉导航保持 `Games` 入口不变,不加新的一级导航。
- 每个新游戏配一张 hub 缩略图(见 5.4)。

---

## 7. 排期与 TODO

每一项都按第 5.1 节流程走,方案确认后才进入实现。

**执行顺序(2026-10-27 确认):** 8 字母页 → Word Search 主页 + 圣诞主题(截止 11-30) → 第一批其余页面 → 第二批 → 第三批其余 → 第四批。

### 第一批: 引擎扩展

- [x] 屏蔽词表扩展到 3、8–11 字母
- [x] 生成 3、8、9、10、11 字母词库 + 人工抽查
- [x] `/8-letter-wordle/`(2026-10-27 上线 `83be03c`)
- [x] (插队)`/word-search/` + `/word-search/christmas/`(2026-10-27 上线 `1b744b8`;方案见 `SEO_WORDSEARCH_PLAN.md` / `UI_WORDSEARCH_PLAN.md`)
- [x] `/9-letter-wordle/`(2026-10-27 上线 `ddaf2a0`;方案见 `SEO_9LETTER_PLAN.md` / `UI_9LETTER_PLAN.md`)
- [x] `/10-letter-wordle/`(2026-10-27 上线 `e000d29`;方案见 `SEO_10LETTER_PLAN.md` / `UI_10LETTER_PLAN.md`)
- [x] `/11-letter-wordle/`(2026-10-27 上线 `e531c16`;方案见 `SEO_11LETTER_PLAN.md` / `UI_11LETTER_PLAN.md`)
- [x] `/3-letter-wordle/`(2026-10-27 上线 `3157c0f`;方案见 `SEO_3LETTER_PLAN.md` / `UI_3LETTER_PLAN.md`)
- [x] `/custom-wordle/`(2026-10-27 上线 `534f654`;方案见 `SEO_CUSTOM_PLAN.md` / `UI_CUSTOM_PLAN.md`)
- [ ] `/timed-wordle/` ← **当前**:已实现，待提交(方案见 `SEO_TIMED_PLAN.md` / `UI_TIMED_PLAN.md`)

### 第二批: 通用品类

- [ ] `src/lib/daily.ts` 每日题目模块 + 测试
- [ ] `/word-ladder/`(阶梯图脚本 + BFS par + 测试)
- [ ] `/hangman/`
- [ ] `/word-scramble/` + `/unscramble/`(共用异位词索引)

### 第三批: 新词库品类

- [x] `/word-search/` + 圣诞主题页(截止 2026-11-30)— 已实现,见上
- [ ] 其他主题页(上线时 ≤ 5 个)
- [ ] 字母方格游戏(词库 + 求解器 + 测试)

### 第四批: 原创实验

- [ ] 接力游戏命名 + 方案
- [ ] GA4 事件埋点
- [ ] 上线后 4 周评估

### 收尾(每批结束时)

- [ ] `/games/` hub 更新 + 缩略图
- [ ] sitemap / SEO 审计脚本 / `REQUIREMENTS.md` 同步

---

## 8. 验收标准

每个页面上线前:

- [ ] `npm run build` 通过,`npm test` 通过,新逻辑有单元测试(阶梯 BFS、每日题号、URL 编码、方格求解器等)
- [ ] 1920 宽、390 宽截图: 首屏只有游戏且完整可操作
- [ ] 正文 ≥ 1,500 词,核心关键词密度 1–3%(按渲染后 HTML 实测)
- [ ] 每段 ≤ 3 句 / ≤ 60 词
- [ ] 至少 4 张配图,均有 width/height 和 alt
- [ ] Schema 通过 Rich Results Test
- [ ] 移动端 Lighthouse Performance ≥ 95
- [ ] 答案池屏蔽词数量为 0

---

## 9. 风险

| 风险 | 应对 |
|---|---|
| 3/8/9/10/11 字母页内容雷同 | 每页一块独有数据(该长度起手词、真实走查),FAQ 不复用 |
| 新页面不被收录 | 上线后看 GSC 收录情况,收录差时先停下排查,不盲目继续铺页 |
| 长词库质量差 | 频率表 + 人工抽查;生僻词只进 valid guesses 不进答案池 |
| 商标 | 原创游戏不用 Wordle 命名;不复刻具体游戏 |
| 实验无法评估 | 上线前先接好 GA4 事件 |

---

## 10. 待决定

1. ~~Word Search 是否提前?~~ **已定(2026-10-27):** Word Search 主页 + 圣诞主题提前到 8 字母页之后,见第 7 节排期。
2. ~~9–11 字母的猜测次数~~ **已定(2026-10-27):统一 6 次。** 模拟每个答案池的全部词:9/10/11 字母用好的起手词后平均只剩 3.5/2.8/2.1 个候选;每步随机猜一个可能词的策略也 100% 在 6 次内解出(最多 5 步)。玩家的难点是想词,6 次留出余量。
3. **接力游戏的英文名。**

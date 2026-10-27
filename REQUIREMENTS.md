# Infinite Wordle 需求文档

> 域名: **infinitewordle.net**
> 部署: GitHub + Cloudflare Pages
> 文档版本: v1.0 · 2026-05-25

---

## 1. 项目定位

以 **infinite wordle** 为核心关键词的 Wordle-style 无限猜词游戏网站。

**核心卖点:** 无每日次数限制、打开即玩、零注册、移动端友好、零侵入式广告体验。

**SEO 数据支撑 (Semrush):**

| 关键词 | 月搜索量 (US) | KD |
|---|---|---|
| infinite wordle | 49,500 | 48% |
| wordle infinite | 33,100 | 43% |
| infinite wordle unblocked | 720 | 50% |
| 全球总量 | 65,000+ | — |

---

## 2. 技术方案

### 2.1 技术栈

| 项 | 选型 | 理由 |
|---|---|---|
| 框架 | **Astro 5** | 静态优先、岛屿架构、0 JS 默认、Cloudflare Pages 一等公民 |
| 交互组件 | **React 18** (仅游戏组件) | 通过 `client:load` 岛屿挂载，其余页面 0 JS |
| 样式 | **Tailwind CSS 4** | 原子化、构建产物小 |
| 类型 | **TypeScript** | 词库与游戏状态类型安全 |
| 存储 | **localStorage** | 无后端，统计 / 主题 / 当前局状态 |
| 词库 | **静态 JSON** | answers ~2500, valid guesses ~12000 |
| 部署 | **Cloudflare Pages** | 边缘 CDN、免费、自动构建 |
| DNS | **Cloudflare DNS** | 与 Pages 一体化 |
| 分析 | **Cloudflare Web Analytics** | 无 cookie、免 GDPR 弹窗 |
| 搜索 | **Google Search Console** + **Bing Webmaster** | 必备 |

### 2.2 性能目标

- Lighthouse Performance ≥ 95 (移动端)
- LCP < 1.5s, FID < 100ms, CLS < 0.05
- 首屏 JS < 30KB gzip
- 总包体 < 100KB gzip
- 首屏可玩 < 1s (Cloudflare 边缘 + 静态 HTML)

### 2.3 部署架构

```
GitHub repo (main 分支)
        ↓ push
Cloudflare Pages (自动构建 npm run build)
        ↓
全球 CDN (200+ POP)
        ↓
infinitewordle.net (Cloudflare DNS)
```

---

## 3. 站点结构

### 3.1 页面清单

| 路径 | 目标关键词 | 月搜索量 | 内容差异化 |
|---|---|---|---|
| `/` | infinite wordle + wordle infinite | 82,600 | 主战场, 完整 SEO 内容 |
| `/unlimited/` | wordle unlimited | 14,800 | 强调"无限次"差异化 |
| `/unblocked/` | infinite wordle unblocked + wordle unblocked | 8,000+ | 强调"浏览器即玩、零下载、学校友好" |
| `/games/` | wordle games | — | 游戏目录 hub (CollectionPage)，难度阶梯 + 双轴分组，全站变体内链中枢 |
| `/3-letter-wordle/` | 3 letter wordle | — | 3 字母变体 (`wordLength={3}`)，站内最短一档，独有数据：各长度 6 次内胜率、陷阱词族、猜不可能是答案的词更好；答案和合法猜测都限 ENABLE；方案见 `SEO_3LETTER_PLAN.md` / `UI_3LETTER_PLAN.md` |
| `/4-letter-wordle/` | 4 letter wordle | — | 4 字母变体 (`wordLength={4}`)，休闲/儿童/ESL 定位 |
| `/6-letter-wordle/` | 6 letter wordle | — | 6 字母变体 (`wordLength={6}`)，进阶定位 |
| `/7-letter-wordle/` | 7 letter wordle | — | 7 字母变体 (`wordLength={7}`)，硬核挑战定位 |
| `/8-letter-wordle/` | 8 letter wordle | — | 8 字母变体 (`wordLength={8}`)，独有数据：12,030 局求解模拟（`scripts/generate-length-stats.mjs`），方案见 `SEO_8LETTER_PLAN.md` / `UI_8LETTER_PLAN.md` |
| `/9-letter-wordle/` | 9 letter wordle | — | 9 字母变体 (`wordLength={9}`)，独有数据：两种策略的猜测次数分布 + 常见结尾/开头；方案见 `SEO_9LETTER_PLAN.md` / `UI_9LETTER_PLAN.md` |
| `/10-letter-wordle/` | 10 letter wordle | — | 10 字母变体 (`wordLength={10}`)，独有数据：开局后只剩唯一答案的比例（4–10 字母）；方案见 `SEO_10LETTER_PLAN.md` / `UI_10LETTER_PLAN.md` |
| `/11-letter-wordle/` | 11 letter wordle | — | 11 字母变体 (`wordLength={11}`)，站内最长一档，独有数据：答案里藏着的 5 字母答案 + 词尾家族；方案见 `SEO_11LETTER_PLAN.md` / `UI_11LETTER_PLAN.md` |
| `/custom-wordle/` | custom wordle | make your own wordle | 自定义出题 (`CustomWordle`，3–11 字母、4–8 次、可加提示，`?p=` 链接混淆答案并 canonical 到本页)，出题时实时难度检测 (`lib/custom.ts`)，独有数据：近似词数量 vs 求解步数；方案见 `SEO_CUSTOM_PLAN.md` / `UI_CUSTOM_PLAN.md` |
| `/timed-wordle/` | timed wordle | speed wordle | 限时模式 (`TimedWordle`，1/3/5 分钟、5 字母、解出或 6 次用完自动换词、快速翻牌 0.25 秒、按时长记最好成绩)，独有数据：固定开局 RAISE + CLOUT 锁定答案比例与步数代价；方案见 `SEO_TIMED_PLAN.md` / `UI_TIMED_PLAN.md` |
| `/word-search/` | word search | — | 找词游戏 (`WordSearchGame`，带种子的生成器 `lib/wordsearch.ts`，3 档难度 / 10 个主题 / 打印题目和答案页)，方案见 `SEO_WORDSEARCH_PLAN.md` / `UI_WORDSEARCH_PLAN.md` |
| `/word-search/christmas/` | christmas word search | 季节词 | 圣诞主题找词 (6 个圣诞主题，同一引擎)，12 月流量窗口 |
| `/dordle/` | dordle | — | 双棋盘变体 (2板/7猜)，多棋盘引擎 `MultiGameBoard` |
| `/quordle/` | quordle | — | 四棋盘变体 (4板/9猜)，Merriam-Webster 背书 |
| `/octordle/` | octordle | — | 八棋盘变体 (8板/13猜)，进阶硬核定位 |
| `/sedecordle/` | sedecordle | — | 十六棋盘变体 (16板/21猜，4×4)，极限马拉松定位 |
| `/wordle-solver/` | wordle solver | — | 求解器工具页 (`WordleSolver`，可点击棋盘输入+实时过滤+按消除率排序推荐) |
| `/nerdle/` | nerdle | — | 数学版 Wordle (`NerdleGame`，8格等式/6猜/绿紫灰，独立等式校验引擎) |
| `/how-to-play/` | how to play wordle infinite | 长尾 | 详细教程 + 策略 + 内链中枢 |
| `/about/` | — | — | 网站介绍 + 团队 |
| `/privacy/` | — | — | 隐私政策 (GDPR/CCPA 兼容) |
| `/terms/` | — | — | 使用条款 + 商标免责声明 |

**共 22 个内容页（+404）。** 7 个字母变体页 (4/5/6/7/8/9/10) 共用 `<GameBoard wordLength>`；4 个多格变体页 (dordle/quordle/octordle/sedecordle) 共用 `<MultiGameBoard>`；1 个数学变体 `/nerdle/`（`NerdleGame`，8格等式/6猜/绿紫灰，独立等式校验 `lib/nerdle.ts`，复用 reducer/Board/Tile）；1 个工具页 `/wordle-solver/`；1 个目录 hub `/games/`（CollectionPage，难度阶梯 + 双轴分组，变体内链中枢）。各页文案/FAQ/数据独立。Header nav: Play/Unlimited/Unblocked/Games/Solver/Guide。

> 变体扩展路线 (字母数变体 ✅ → 多格变体 ✅ → 工具页 ✅) 见 `SEO_6LETTER_PLAN.md` / `UI_6LETTER_PLAN.md`。单板词库 `scripts/generate-wordlists.mjs <length>`；起手词 `scripts/starter-word-analysis.mjs <length>`。多格变体与 solver 复用 5 字母词库。难度阶梯互链：Wordle → Quordle → Octordle → Sedecordle。

**程序化词表集群** (Tier-1 hub `/words/` + 78 个叶页)，方案见 `SEO_WORDLIST_PLAN.md` / `UI_WORDLIST_PLAN.md`：
- `/5-letter-words-starting-with-[a-z]/` ×26 — chips 按第 2 字母分组
- `/5-letter-words-ending-in-[a-z]/` ×26 — chips 按倒数第 2 字母分组
- `/5-letter-words-with-[a-z]/` ×26 (contains/「黄格」) — **双行 chips**：位置 (1st–5th) + 「Also contains」A–Z 字母；独有数据 = 字母位置频率分布 + double-letter 子集
- 三套页面共用 React 岛 `WordListExplorer`（`groupBy: 'second' | 'penultimate' | 'position'`）；数据由 `scripts/generate-wordlist-data.mjs` 一次生成 `wordlist-{starting,ending,contains}.json`，build 时按字母切片进 HTML（全 SSR + 超 120/组 CSS 折叠）。`lib/wordlist.ts` 的 `ROLLOUT` 控制上线字母（现全 A–Z）。

### 3.2 URL 规范

- 全部小写
- 单词以 `-` 连接
- 所有页面以 `/` 结尾
- canonical URL 强制 https + 末尾 `/`

---

## 4. 功能需求

### 4.1 核心游戏 (Infinite Mode, MVP 唯一模式)

- 5 字母 × 6 次机会
- 输入校验: 必须为词库中合法单词,否则抖动提示
- 颜色反馈: 绿(正确位置) / 黄(存在但位置错) / 灰(不存在)
- 重复字母正确处理 (NYT 官方逻辑: 优先匹配绿色, 黄色按剩余次数发放)
- 虚拟键盘 (移动端必需) + 物理键盘 (桌面端必需)
- 翻牌动画 (每格 250ms 间隔)
- 胜利动画 (绿色波浪)
- 失败展示答案

### 4.2 局间流程

- 每局结束弹窗:
  - 胜/负状态
  - 答案 + 单词释义链接 (可选, 链外站)
  - 用时
  - 当前连胜
  - 总场数 / 胜率 / 平均猜测次数
  - `Play Again` (生成新局)
  - `Share` (emoji 结果 + 域名水印)

### 4.3 数据持久化 (localStorage)

```ts
{
  stats: {
    gamesPlayed: number
    gamesWon: number
    currentStreak: number
    maxStreak: number
    guessDistribution: [number, number, number, number, number, number]
    averageGuesses: number
  }
  preferences: {
    theme: 'light' | 'dark' | 'system'
    hardMode: boolean        // v2
    highContrast: boolean    // v2
  }
  currentGame: {
    answer: string
    guesses: string[]
    status: 'in-progress' | 'won' | 'lost'
    startedAt: number
  }
}
```

### 4.4 主题

- 浅色 / 深色 / 跟随系统
- 切换无闪烁 (inline script 早期注入 `data-theme`)
- 持久化到 localStorage

### 4.5 分享

生成文本:

```
Infinite Wordle - 4/6
🟩⬜⬜🟨⬜
🟩🟩⬜🟨⬜
🟩🟩🟩🟩🟩
https://infinitewordle.net
```

- 优先 Web Share API
- 不支持则复制到剪贴板 + Toast 提示

### 4.6 SEO / Schema

- 每页独立 Title (≤ 60 字符), Meta Description (≤ 158 字符)
- Open Graph + Twitter Card
- WebApplication Schema (首页)
- FAQPage Schema (首页、unlimited、unblocked)
- BreadcrumbList Schema (除首页外)
- sitemap.xml (Astro 自动生成)
- robots.txt (允许全部, 指向 sitemap)
- canonical 标签
- hreflang (v1 只 en, 预留扩展)

### 4.7 广告位预留 (不投放)

DOM 中保留 4 个隐藏占位 `<div class="ad-slot" data-slot="...">`:

| ID | 位置 | 尺寸建议 |
|---|---|---|
| ad-top | 导航下方 | 728×90 / 320×50 |
| ad-mid | 游戏区与内容区之间 | 728×90 / 300×250 |
| ad-faq | FAQ 上方 | 300×250 |
| ad-bottom | 页脚上方 | 728×90 |

**绝不预留:** 棋盘与键盘之间、游戏首屏内的广告位。

---

## 5. 视觉与品牌

> **本章节已迁移至 `UI_DESIGN_PLAN.md`。**
>
> 视觉规范 (字体 / 颜色 / 排版 / 间距 / 组件样式 / 主题切换 / 动效 / 响应式 / Logo / OG Image) 全部以 `UI_DESIGN_PLAN.md` 为唯一权威来源。
>
> 此处不再保留任何视觉决策,以避免双源失同步。

---

## 6. 商标与合规

### 6.1 商标风险防护

页脚固定声明 (所有页面):

```
Infinite Wordle is an independent word puzzle game inspired by the Wordle
game mechanic. It is not affiliated with, endorsed by, or sponsored by
The New York Times Company or the official Wordle game.
```

**禁止文案:** "Official", "The original", "NYT Wordle", "New York Times Wordle"。

### 6.2 隐私合规

- 不使用 cookie (Cloudflare Web Analytics 无 cookie)
- 不收集个人信息
- localStorage 仅存游戏状态,Privacy 页明确说明
- 上线广告后需追加 AdSense/Ezoic 的同意横幅

---

## 7. 详细 TODO List

### Phase 0: 项目初始化 (0.5 天)

- [ ] 0.1 创建 GitHub repo `infinitewordle`
- [ ] 0.2 初始化 Astro 项目 `npm create astro@latest`
- [ ] 0.3 集成 Tailwind CSS 4 + React + TypeScript
- [ ] 0.4 配置 `tsconfig.json` (strict mode)
- [ ] 0.5 配置 `astro.config.mjs` (site URL, prefetch, sitemap integration)
- [ ] 0.6 配置 ESLint + Prettier
- [ ] 0.7 创建基础目录结构 (`src/components`, `src/layouts`, `src/pages`, `src/data`, `src/lib`, `src/styles`)
- [ ] 0.8 提交初始代码到 GitHub

### Phase 1: 词库与核心逻辑 (1 天)

- [ ] 1.1 整理 answers 词库 (~2500 常见 5 字母词) → `src/data/answers.json`
- [ ] 1.2 整理 valid guesses 词库 (~12000 合法 5 字母词) → `src/data/valid-guesses.json`
- [ ] 1.3 实现 `evaluateGuess(guess, answer)` 函数 (返回 `('correct'|'present'|'absent')[]`)
- [ ] 1.4 处理重复字母正确逻辑 (NYT 规则)
- [ ] 1.5 实现 `getRandomAnswer()` (Infinite 模式用)
- [ ] 1.6 单元测试核心评估逻辑 (vitest)

### Phase 2: 游戏组件 (1.5 天)

- [ ] 2.1 `GameBoard.tsx` 主容器, 管理状态机
- [ ] 2.2 `Board.tsx` 5×6 棋盘渲染
- [ ] 2.3 `Tile.tsx` 单格组件 + 翻牌动画
- [ ] 2.4 `Keyboard.tsx` 虚拟 QWERTY 键盘
- [ ] 2.5 物理键盘事件监听 (Enter / Backspace / A-Z)
- [ ] 2.6 输入校验 + 抖动动画
- [ ] 2.7 胜利波浪动画 + 失败展示答案
- [ ] 2.8 Toast 组件 (输入提示)
- [ ] 2.9 `GameOverModal.tsx` 结束弹窗
- [ ] 2.10 Stats 显示组件
- [ ] 2.11 Share 功能 (Web Share API + 剪贴板回退)
- [ ] 2.12 localStorage 持久化 (`src/lib/storage.ts`)
- [ ] 2.13 New Game 流程
- [ ] 2.14 移动端触摸适配 + 屏幕键盘禁用浏览器自带键盘

### Phase 3: 全站布局与主题 (0.5 天)

- [ ] 3.1 `Layout.astro` 主布局 + SEO meta 槽
- [ ] 3.2 `Header.astro` 顶部导航 + Logo
- [ ] 3.3 `Footer.astro` 页脚 + 商标声明
- [ ] 3.4 主题切换组件 (无闪烁 inline script)
- [ ] 3.5 `tailwind.config` 注入设计 token (颜色变量)
- [ ] 3.6 全站响应式断点验证

### Phase 4: 首页 (0.5 天)

- [ ] 4.1 H1 + 副标题 Hero
- [ ] 4.2 嵌入 `<GameBoard client:load />`
- [ ] 4.3 Stats 条
- [ ] 4.4 内容区 8 板块:
  - [ ] What Is Infinite Wordle?
  - [ ] How to Play (简版, 详情链 `/how-to-play/`)
  - [ ] Infinite Wordle vs Wordle Unlimited
  - [ ] Why Play Infinite Wordle?
  - [ ] Tips to Solve More Words
  - [ ] Features
  - [ ] Related Games (内链)
  - [ ] FAQ (6-8 问)
- [ ] 4.5 WebApplication Schema + FAQPage Schema
- [ ] 4.6 OG image (1200×630, Figma 或代码生成)
- [ ] 4.7 Title / Meta / Canonical

### Phase 5: 子页面 (0.5 天)

- [ ] 5.1 `/unlimited/` 完整页面 (独立 H1/文案/FAQ)
- [ ] 5.2 `/unblocked/` 完整页面 (强调浏览器即玩)
- [ ] 5.3 `/how-to-play/` 教程 + 策略
- [ ] 5.4 `/about/` 合规页
- [ ] 5.5 `/privacy/` 合规页
- [ ] 5.6 `/terms/` 合规页
- [ ] 5.7 每页 BreadcrumbList Schema

### Phase 6: SEO 基础设施 (0.25 天)

- [ ] 6.1 `@astrojs/sitemap` 集成
- [ ] 6.2 `public/robots.txt`
- [ ] 6.3 `public/favicon.svg` + `apple-touch-icon.png`
- [ ] 6.4 全站 canonical 检查
- [ ] 6.5 404 页面 (`src/pages/404.astro`)

### Phase 7: 广告位预留 (0.1 天)

- [ ] 7.1 创建 `AdSlot.astro` 组件 (默认 `display:none`)
- [ ] 7.2 4 个位置插入占位

### Phase 8: 性能优化 (0.25 天)

- [ ] 8.1 图片压缩 (OG image webp + png)
- [ ] 8.2 Lighthouse 跑分, 目标 ≥ 95
- [ ] 8.3 关键 CSS 内联
- [ ] 8.4 词库按需加载 (动态 import)
- [ ] 8.5 检查 CLS (棋盘容器固定高度)

### Phase 9: 部署 (0.25 天)

- [ ] 9.1 Cloudflare Pages 连接 GitHub repo
- [ ] 9.2 构建命令 `npm run build`, 输出 `dist/`
- [ ] 9.3 绑定自定义域名 `infinitewordle.net`
- [ ] 9.4 Cloudflare DNS 配置 (A/AAAA/CNAME)
- [ ] 9.5 验证 HTTPS + HTTP→HTTPS 301
- [ ] 9.6 Cloudflare Web Analytics 注入
- [ ] 9.7 Google Search Console 验证 + 提交 sitemap
- [ ] 9.8 Bing Webmaster 验证 + 提交 sitemap

### Phase 10: 上线后跟踪 (持续)

- [ ] 10.1 监控 GSC 索引收录
- [ ] 10.2 每周记录关键词排名 (infinite wordle / wordle infinite)
- [ ] 10.3 收集用户反馈
- [ ] 10.4 规划 v2 功能 (Daily Mode / Hint / 多字母数模式)

**总计预估: 5-6 天 MVP 上线**

---

## 8. 验收标准

- [ ] 首页 Lighthouse 移动端性能 ≥ 95
- [ ] 全站 0 console error / warning
- [ ] iPhone SE / iPhone 14 / iPad / 1366×768 / 1920×1080 全分辨率验证通过
- [ ] Chrome / Safari / Firefox / Edge 跨浏览器通过
- [ ] 物理键盘 + 虚拟键盘双输入通过
- [ ] 100 局连续测试无崩溃
- [ ] 商标免责声明所有页可见
- [ ] sitemap 可访问且包含全部 7 个页面
- [ ] GSC 提交无错误

---

## 9. v2 路线图 (上线 2 周后视数据规划)

- Daily Challenge 模式 + `/daily/` 页面
- Hint 功能 (限 1 次/局)
- 4 / 6 / 7 字母模式 + 独立子页
- Hard Mode (严格规则)
- High Contrast 模式
- 单词释义 (调用 Free Dictionary API)
- 全球 Daily 排行榜 (需后端, Cloudflare D1 / Workers KV)

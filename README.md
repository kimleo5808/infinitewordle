# Infinite Wordle

> 域名: **infinitewordle.net** · 部署: GitHub + Cloudflare Pages · 技术栈: Astro + React + Tailwind

一个可以无限玩的 Wordle-style 单词猜谜游戏站。核心关键词 `infinite wordle` (US 49.5K/月)。

---

## 📚 文档导航

本项目共 **4 份核心文档**,每份职责单一,互不重叠。开发时按需查阅对应文档,**不要把它们当一份大文档读**。

| 文档 | 唯一职责 | 何时读 |
|---|---|---|
| [`REQUIREMENTS.md`](./REQUIREMENTS.md) | 功能需求 · 技术选型 · 站点结构 · TODO List · 部署 · 合规 · 验收 | 项目入门、规划工期、决定做什么 |
| [`GAME_COMPONENT_DESIGN.md`](./GAME_COMPONENT_DESIGN.md) | 游戏组件实现细节 (状态机 / 算法 / 动效 / 文件结构) | 开发游戏交互组件时 |
| [`SEO_CONTENT_PLAN.md`](./SEO_CONTENT_PLAN.md) | 关键词战略 · 1880 字英文文案 · Schema · GEO 信号 · 起手词独特资产 | 写页面文本、配置 meta、注入 schema 时 |
| [`UI_DESIGN_PLAN.md`](./UI_DESIGN_PLAN.md) | 视觉系统 (字体 / 颜色 / 排版 / 组件样式 / 主题 / 动效 / 响应式) | 写 CSS、Tailwind 配置、组件样式时 |

---

## ⚖️ 冲突解决规则

文档之间若出现冲突 (例如 REQUIREMENTS 旧版本和 UI_DESIGN_PLAN 颜色不一致),按以下权威优先级处理:

| 冲突类型 | 权威文档 |
|---|---|
| 视觉规范 (颜色 / 字体 / 间距 / 圆角 / 阴影 / 动效) | **UI_DESIGN_PLAN.md** |
| 游戏组件实现 (棋盘逻辑 / 状态机 / 动效时序) | **GAME_COMPONENT_DESIGN.md** |
| 页面文案 / SEO meta / Schema 内容 | **SEO_CONTENT_PLAN.md** |
| 功能需求 / 技术栈 / 站点结构 / TODO / 部署 / 合规 | **REQUIREMENTS.md** |

特别说明:
- `REQUIREMENTS.md §5 视觉与品牌` 已迁出,该章节仅保留指向 `UI_DESIGN_PLAN.md` 的链接
- 游戏内的颜色 (棋盘绿/黄/灰) 在 `UI_DESIGN_PLAN.md` 中明确"游戏内沿用 NYT 经典色,不动",与 `GAME_COMPONENT_DESIGN.md` 一致

---

## 🚀 开发顺序

按 `REQUIREMENTS.md §7 TODO List` 的 Phase 0 → Phase 10 顺序推进。每个 Phase 需要参考的文档:

| Phase | 任务 | 主要参考文档 |
|---|---|---|
| 0 · 项目初始化 | Astro + Tailwind + TS 脚手架 | REQUIREMENTS §2 |
| 1 · 词库与核心逻辑 | 词库整理 + evaluateGuess + 起手词数据脚本 | GAME_COMPONENT_DESIGN §3 + SEO_CONTENT_PLAN §3 |
| 2 · 游戏组件 | GameBoard / Board / Tile / Keyboard / Modal | **GAME_COMPONENT_DESIGN 全文** + UI_DESIGN_PLAN §4.3 |
| 3 · 全站布局与主题 | Layout / Header / Footer / 主题切换 | **UI_DESIGN_PLAN §3-§5** |
| 4 · 首页 | Hero + 8 Section + Schema | **SEO_CONTENT_PLAN §5** + **UI_DESIGN_PLAN §4.2-§4.10** |
| 5 · 子页面 | /unlimited/ /unblocked/ /how-to-play/ + 合规页 | REQUIREMENTS §3 |
| 6 · SEO 基础设施 | sitemap / robots / 404 | REQUIREMENTS §6.6 + SEO_CONTENT_PLAN |
| 7 · 广告位预留 | 4 个 AdSlot 占位 | REQUIREMENTS §4.7 |
| 8 · 性能优化 | Lighthouse ≥ 95 | UI_DESIGN_PLAN §10 |
| 9 · 部署 | Cloudflare Pages + 绑域名 + GSC | REQUIREMENTS §2.3 + §7 |
| 10 · 上线后 | 索引收录 / 排名跟踪 / v2 规划 | REQUIREMENTS §9 |

---

## 🎯 核心定位回顾

- **棋盘游戏区**: NYT Wordle 视觉零妥协 (熟悉度优先)
- **游戏之外**: "Quiet Editorial" 风格 — Fraunces italic H1 + 暖色调底 + hairline border + 杂志感 Section 头
- **首页字数**: 1880 字 · 主词密度 1.60%
- **独特资产**: Top 10 起手词数据分析 (Skyscraper 评分 18/20,10 个竞品无人做过)
- **MVP 工期**: 5-6 天

---

## 📁 项目结构

```
F:\网站\游戏网站\infinitewordle\
├── README.md                    ← 你正在读
├── REQUIREMENTS.md
├── GAME_COMPONENT_DESIGN.md
├── SEO_CONTENT_PLAN.md
├── UI_DESIGN_PLAN.md
└── (src/ / public/ 待 Phase 0 初始化)
```

---

## ✏️ 文档维护规则

1. **不要复制粘贴跨文档** — 任何决策只在它的权威文档里写一次,其它文档引用即可
2. **修改前查权威** — 改颜色?去 UI_DESIGN_PLAN。改 TODO?去 REQUIREMENTS。改文案?去 SEO_CONTENT_PLAN
3. **跨文档影响** — 若一处修改可能影响另一份文档 (例: 加新页面需同时更新 REQUIREMENTS §3 + SEO_CONTENT_PLAN 内链矩阵),在 commit message 中明确列出
4. **过期内容立即删** — 不留"已废弃"段落,直接删除并在原位置加一行指向新位置的引用 (参考 REQUIREMENTS §5)

# SEO Plan — Daily Answer + Archive Cluster

> Backlinko 2026 (Authority tool-page methodology) + GEO signals.
> Cluster: 3 pages. Site: infinitewordle.net.
> Floor: ≥1,800 words body/page. Primary-keyword density target: **1–3%**.
> Compliance angle: community hint/archive (same posture as Tom's Guide / TechRadar), NOT affiliated with NYT.

---

## 0. Cluster architecture (hub & spoke)

```
/wordle-answers/            ← HUB (evergreen pillar, the archive + stats)  [pillar authority]
   ├── /wordle-answer-today/   ← SPOKE (updated daily, answer + hints)     [recurring traffic]
   └── /wordle-hint-today/     ← SPOKE (updated daily, spoiler-free clues)  [intent split]
```

- **Why this shape**: the archive is the evergreen link magnet that accrues authority; the two "today" pages capture the daily recurring searches and pass freshness + internal links back to the hub.
- **Every page cross-links the other two** + links out to existing assets (Solver, word-list cluster, Dordle→Sedecordle, starter-word data).
- **Data dependency (all three)**: a daily-updated answer feed. Recommended source of truth = `src/data/wordle-answers.json` (`{ num, date, word }[]`), appended by a scheduled build (Cloudflare cron / GitHub Action). All three pages derive from this one file — the archive renders the full array, the "today" pages render the last row + a 14-row slice. **This is the only new data pipeline; design it once.**

### Keyword density mechanics (applies to all 3)

Primary keyword is a phrase, so 1–3% is measured on the **head n-gram**, not the exact 3-word string (exact-matching 40×/page reads as spam and breaks readability). Rule we write to:

| Page | Primary phrase | Body words | Head term counted | Target count (1–3%) | Exact-phrase cap |
|---|---|---|---|---|---|
| answer-today | `wordle answer today` | ~1,850 | "Wordle answer" | 18–40 | exact phrase ≤8, rest as "today's Wordle answer" / "Wordle answer for [date]" |
| answers (archive) | `past wordle answers` | ~1,850 | "Wordle answer(s)" | 18–40 | exact phrase ≤8 |
| hint-today | `wordle hint today` | ~1,850 | "Wordle hint(s)" | 18–40 | exact phrase ≤8, rest as "today's Wordle hints" / "hints for Wordle" |

Vary with LSI/synonyms so density comes from natural coverage: *clue, solution, puzzle #, NYT Wordle, today's word, reveal, spoiler-free.*

---

# PAGE 1 — `/wordle-answer-today/`

**Variant**: Authority (recurring daily). **Intent**: transactional-informational — user is mid-puzzle, wants the answer now.

### Above the fold
- **Target keyword**: `wordle answer today` · secondary: `todays wordle answer`, `wordle answer`, `wordle today`, `nyt wordle answer today`, `wordle #[num] answer`
- **Meta title** (≤60): `Wordle Answer Today (#[num]) — Hints & Solution` *(53)*
- **Meta description** (≤155): `Today's Wordle answer with staged hints so you can choose how much help you get. Spoiler-free clues first, full solution below. Updated daily.` *(146)*
- **H1**: `Today's Wordle Answer` *(with dynamic `#[num] · [date]` subhead — keep H1 static for stable ranking, put the number in an adjacent line)*
- **Subhead** (1 sentence): `Hints first, answer below — pick how much help you want for today's NYT Wordle.`
- **Byline**: `Infinite Wordle Editorial · Updated daily at 00:00 ET`

### H2 structure + word budget (≈1,860 words)

| # | H2 | Words | Type | Notes |
|---|---|---|---|---|
| 1 | `Today's Wordle Answer (#[num])` | ~140 | daily | Answer **gated behind a "Reveal answer" button** (spoiler-safe). One quotable line: *"The Wordle answer today, [date], is **[WORD]** (puzzle #[num])."* |
| 2 | `Today's Wordle Hints (No Spoilers)` | ~220 | daily | 5 staged clues: (1) starts-with letter, (2) ends-with letter, (3) vowel count + which vowels, (4) repeated letters yes/no, (5) one-line meaning riddle. Bulleted, scannable. |
| 3 | `What Does Today's Wordle Answer Mean?` | ~130 | daily | ≤50-word definition block (GEO pull-quote) + part of speech + example sentence. |
| 4 | `Yesterday's Wordle Answer` | ~120 | daily | Word + #num + one-line recap; link to that day's archive row. |
| 5 | `Recent Wordle Answers (Last 14 Days)` | ~150 + table | daily | Mini table (Date · # · Word). CTA to full archive hub. |
| 6 | `How We Post the Wordle Answer Each Day` | ~200 | evergreen | **E-E-A-T**: our process, midnight ET update, data source, "not affiliated with NYT" disclosure. Trust signal. |
| 7 | `How to Solve Wordle Without Seeing the Answer` | ~360 | evergreen | Strategy: best openers (link starter data), grey-letter pivot, vowel-first. Reused across cluster. |
| 8 | `Play Wordle Unlimited Instead of Waiting` | ~190 | evergreen | Bridge to your product: unlimited board, variants. Conversion section. |
| 9 | `Frequently Asked Questions` | ~350 | evergreen | 7 Q — see below. |

### FAQ (Page 1)
1. **What is the Wordle answer today?** → gated one-liner + how to reveal.
2. **What time does the Wordle answer update?** → midnight local / our page at 00:00 ET; NYT resets per timezone.
3. **Is this the official NYT Wordle answer?** → yes, mirrors the official puzzle #num; not affiliated with NYT. *(compliance)*
4. **Can I see hints without the answer?** → link to `/wordle-hint-today/`.
5. **Where can I find past Wordle answers?** → link to `/wordle-answers/`.
6. **What are the best Wordle starting words?** → link to starter-word data / solver.
7. **Can I play Wordle more than once a day?** → link to homepage unlimited.

### Schema: `Article` + `FAQPage` (+ `dateModified` bumped daily). `speakable` on the answer/hint blocks.

### Internal links (Page 1)
| Anchor | Target | Section |
|---|---|---|
| past Wordle answers archive | `/wordle-answers/` | §5 |
| spoiler-free Wordle hints | `/wordle-hint-today/` | §2 |
| Wordle solver | `/wordle-solver/` | §7 |
| best 5-letter starting words | `/5-letter-words-starting-with-s/` (or starter hub) | §7 |
| play Wordle unlimited | `/` | §8 |
| Quordle / Octordle | `/quordle/`, `/octordle/` | §8 |

---

# PAGE 2 — `/wordle-answers/` (HUB / archive)

**Variant**: Authority + Tool (searchable table). **Intent**: informational — check if a word was used, browse history, research.

### Above the fold
- **Target keyword**: `past wordle answers` · secondary: `wordle answers list`, `all wordle answers`, `wordle answer archive`, `previous wordle answers`, `wordle words list`
- **Meta title** (≤60): `Past Wordle Answers — Full Archive & Word List` *(46)*
- **Meta description** (≤155): `Every past Wordle answer since #0, searchable by date, puzzle number, or word. Plus answer stats: most common letters, vowels, and repeats.` *(141)*
- **H1**: `Past Wordle Answers: The Complete Archive`
- **Subhead**: `Every official Wordle answer since June 2021 — searchable, sortable, and analysed. Today's answer stays hidden unless you reveal it.`
- **Byline**: `Infinite Wordle Editorial · Updated daily`

### H2 structure + word budget (≈1,870 words)

| # | H2 | Words | Type | Notes |
|---|---|---|---|---|
| 1 | `The Complete Wordle Answer Archive` | ~150 | evergreen | Intro: scope (#0 → today), count, official-sync note. |
| 2 | *[Interactive archive tool]* | tool | — | Search box (by # / word / date), sort newest↔oldest, filter (all / unique / reused), today masked as `#####`. Full array. |
| 3 | `Wordle Answer Statistics` ⭐ | ~420 + charts | evergreen | **UNIQUE ASSET (Skyscraper) — stuckonwordle & most rivals lack this.** From `answers.json`: most common starting letter, most common ending letter, vowel distribution, % with repeated letters, letters that have NEVER been the answer's start. Each stat cited to our own dataset + date. Quotable stat blocks. |
| 4 | `Most Common Starting & Ending Letters` | ~260 + mini-table | evergreen | Derived tables. Ties to your word-list cluster (internal links to `/5-letter-words-starting-with-[x]/`). |
| 5 | `Has This Word Been a Wordle Answer Yet?` | ~200 | evergreen | Explains the reuse filter; frames the "don't waste a guess" use case. |
| 6 | `How to Use Past Answers to Win Wordle` | ~300 | evergreen | Strategy: NYT rarely repeats within ~1 yr, plurals/rare letters, opener selection. |
| 7 | `Where Wordle Answers Come From` | ~180 | evergreen | E-E-A-T + methodology + NYT non-affiliation disclosure. |
| 8 | `Frequently Asked Questions` | ~360 | evergreen | 8 Q. |

### FAQ (Page 2)
1. How many Wordle answers are there so far? (dynamic count)
2. Does Wordle ever repeat answers?
3. What was the first Wordle answer? (CIGAR, #0, but verify from data)
4. Can I search Wordle answers by letter?
5. What's the most common Wordle answer letter? (from §3 stats)
6. Are these the official NYT answers? (compliance)
7. Where's today's answer? → link to `/wordle-answer-today/`.
8. How do I use this to improve? → link solver / starters.

### Schema: `Article` + `FAQPage` + `Dataset` (the archive as a dataset — strong GEO/rich-result signal) + `ItemList` for the table.

### Internal links (Page 2)
| Anchor | Target | Section |
|---|---|---|
| today's Wordle answer | `/wordle-answer-today/` | §1, FAQ |
| Wordle hints today | `/wordle-hint-today/` | §1 |
| 5-letter words starting with [x] | `/5-letter-words-starting-with-[x]/` | §4 |
| Wordle solver | `/wordle-solver/` | §6 |
| play unlimited Wordle | `/` | §5 |

---

# PAGE 3 — `/wordle-hint-today/`

**Variant**: Authority (recurring daily). **Intent**: informational — wants help but explicitly NOT the answer (spoiler-averse segment).

### Above the fold
- **Target keyword**: `wordle hint today` · secondary: `wordle hints`, `todays wordle hint`, `wordle clue today`, `wordle hint`, `wordle help today`
- **Meta title** (≤60): `Wordle Hint Today (#[num]) — Clues, No Spoilers` *(48)*
- **Meta description** (≤155): `Spoiler-free Wordle hints for today, #[num]. First letter, vowels, and a clue — the answer stays hidden unless you choose to reveal it.` *(139)*
- **H1**: `Today's Wordle Hints`
- **Subhead**: `Just enough to unstick you — clues only, the answer stays behind a button.`
- **Byline**: `Infinite Wordle Editorial · Updated daily at 00:00 ET`

### H2 structure + word budget (≈1,850 words)

| # | H2 | Words | Type | Notes |
|---|---|---|---|---|
| 1 | `Today's Wordle Hints (#[num])` | ~240 | daily | 5 progressive clues, each behind its own reveal so the user controls depth. **No answer on this page** (only a gated link to Page 1). |
| 2 | `First and Last Letter of Today's Wordle` | ~120 | daily | The two most-searched micro-clues, isolated for featured-snippet capture. |
| 3 | `How Many Vowels Are in Today's Wordle?` | ~120 | daily | Vowel count + which vowels; snippet target. |
| 4 | `Today's Wordle Difficulty` | ~150 | daily | Difficulty rating (easy/medium/hard) + why (rare letters, repeats). |
| 5 | `Still Stuck? Reveal the Answer` | ~110 | daily | Gated CTA → `/wordle-answer-today/`. |
| 6 | `How to Read Hints Without Spoiling Wordle` | ~250 | evergreen | Meta-strategy on using clues sparingly. |
| 7 | `Best Wordle Starting Words` ⭐ | ~360 | evergreen | **UNIQUE ASSET** — your starter-word elimination data (`starter-words.json`). Top openers ranked by % letters eliminated. Quotable table. |
| 8 | `More Word Games to Play` | ~200 | evergreen | Variants + unlimited bridge. |
| 9 | `Frequently Asked Questions` | ~300 | evergreen | 6 Q. |

### FAQ (Page 3)
1. What's a hint for today's Wordle? (gated first-letter)
2. How many vowels are in today's Wordle?
3. Can I get a clue without the answer? (yes — that's this page)
4. What's the best Wordle starting word? (link starter data)
5. Where's the actual answer? → `/wordle-answer-today/`.
6. How do I stop needing hints? → strategy / solver.

### Schema: `Article` + `FAQPage` + `speakable` on clue blocks.

### Internal links (Page 3)
| Anchor | Target | Section |
|---|---|---|
| today's Wordle answer | `/wordle-answer-today/` | §5, FAQ |
| past Wordle answers | `/wordle-answers/` | §7 |
| Wordle solver | `/wordle-solver/` | §6 |
| Dordle / Quordle | `/dordle/`, `/quordle/` | §8 |
| play unlimited | `/` | §8 |

---

## GEO signals checklist (all 3 pages)
- [x] ≥3 stats with citation (answer stats, starter elimination %, vowel distribution — cited to our dataset + date)
- [x] ≤50-word "What is X?" / definition block near top (answer meaning; archive scope; hint definition)
- [x] FAQ in direct Q→A form
- [x] Author/Editorial byline + "how we source" section (E-E-A-T)
- [x] Visible last-updated date (critical — these are freshness-ranked)
- [x] Article + FAQPage schema; Dataset on archive; speakable on daily blocks
- [x] SSG (Astro) → content in view-source; AI crawlers see it
- [x] One idea per paragraph, bolded key facts, tables for the archive/stats

## Compliance guardrails
- Every page carries a one-line "Infinite Wordle is not affiliated with, endorsed by, or sponsored by The New York Times. Wordle is a trademark of The New York Times Company." (footer or §methodology).
- Answer/hint framed as community record + commentary — same fair-use posture as Tom's Guide/TechRadar.

## Build sequencing
1. **Data pipeline first** (`wordle-answers.json` + daily updater). Nothing ships without it.
2. Archive hub (`/wordle-answers/`) — evergreen, no daily dependency risk.
3. `/wordle-answer-today/` + `/wordle-hint-today/` — share one daily-derive module.
4. Add all three to sitemap tiering (answer/hint = `daily` changefreq, priority 0.8; archive = `weekly`, 0.8) + Word Lists/footer nav + homepage internal link.

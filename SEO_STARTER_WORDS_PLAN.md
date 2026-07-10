# SEO + UI Plan — Best Wordle Starting Words page

> Single page: `/best-wordle-starting-words/`. Backlinko 2026 Authority + Tool variant.
> Floor: ≥1,800 words body (target ~2,100). Primary-keyword density 1–3%.
> Unique asset: our own elimination-% dataset across 4 word lengths — no competitor has this.

---

## 0. Why this page wins (Skyscraper 2.0)

SERP is crowded and authoritative (TechRadar, Tom's Guide, YourDictionary ~3,500 words). But **every competitor cites someone else's numbers** — WordleBot's SLATE, MIT's SALET, Startle's CANOE. None publish a transparent, reproducible ranking against the real answer pool, and **none cover 4/6/7-letter games**.

Our four owned assets (`starter-words*.json`, already generated):
1. **Elimination %** for every opener, measured against all **2,315** real answers (RAISE = 97.36%).
2. **All four lengths** — 4 (SALE 93.1%), 5 (RAISE 97.4%), 6 (SATIRE 99.1%), 7 (PARTIES 99.6%). Competitors stop at 5.
3. **No-duplicate-letter variant** ranking (`top10NoDuplicateLetters`).
4. **Letter-frequency table** + top-5-letter coverage (E/A/R/O/T = 91.6% of answers).

Plus an **interactive ranked table** (sort, length switch, click-to-play) → earns tool-page status, so we don't need 3,500 words of prose to compete.

---

## 1. Target keyword & intent

| Field | Value |
|---|---|
| Primary | `best wordle starting words` |
| Intent | Informational + tool (player wants the optimal opener, ideally with proof) |
| Secondary | `best wordle starting word`, `best wordle opening word`, `best first word wordle`, `best wordle starter`, `best starting word for wordle` |
| Long-tail (→ FAQ) | `best wordle starting word with no repeats`, `best word for hard mode wordle`, `is RAISE or SLATE better`, `best 6 letter wordle starting word`, `does the starting word matter` |
| SERP angle nobody owns | **Transparent elimination-% ranking against the real answer pool, across 4 lengths** |
| Density plan | head term "Wordle starting word(s)" 1–3% (~20–40 in ~2,100 words); exact phrase "best Wordle starting words" ≤10 |

---

## 2. Above the fold

- **Meta title** (≤60): `Best Wordle Starting Words (Ranked by Data)` *(43)*
- **Meta description** (≤155): `The best Wordle starting words, ranked by how many answers each eliminates — RAISE clears 97%. Real data, no-repeat picks, and 4/6/7-letter openers.` *(150)*
- **H1**: `Best Wordle Starting Words`
- **Subhead**: `Ranked by the one thing that matters — how much of the answer pool each opener rules out. Real numbers, not opinions.`
- **Lead stat (GEO pull-quote, ≤50 words)**: *"The best Wordle starting word is **RAISE**, which eliminates about **97%** of possible answers on average — measured across all 2,315 words the game can choose from."*
- **Byline**: `Infinite Wordle Editorial · Method below · Last updated: [date]`

---

## 3. Content outline (H2 order + budgets ≈ 2,120 words)

| # | H2 | Words | Type | Notes |
|---|---|---|---|---|
| 1 | `The Best Wordle Starting Word` | ~200 | evergreen | Lead with RAISE + the elimination stat. One quotable definition block. |
| 2 | *[Interactive Starter Ranking tool]* | tool | — | The differentiator — see UI §. Sortable table, length switch, click-to-play. |
| 3 | `What Makes a Good Wordle Starting Word?` | ~260 | evergreen | Method in plain English: common letters (E,A,R,O,T), common positions, no wasted rare letters, elimination not "greens". Definitional. |
| 4 | `Top 10 Best Wordle Starting Words, Ranked` | ~360 + table | evergreen | ⭐ From `top10All`: word · elimination % · top-letters covered. Beats rivals with reproducible data. |
| 5 | `Best Starting Words With No Repeated Letters` | ~260 + table | evergreen | ⭐ From `top10NoDuplicateLetters`. Why no-repeat openers reveal more per guess. |
| 6 | `How We Ranked These Words` | ~220 | evergreen | **E-E-A-T / method**: simulate each opener vs all 2,315 answers, average % of pool eliminated. Transparent, reproducible. |
| 7 | `Best Starting Words for 6-, 4-, and 7-Letter Wordle` | ~300 + mini-tables | evergreen | ⭐ Unique multi-length asset. SATIRE / SALE / PARTIES with their %. Links to those game pages. |
| 8 | `What to Play as Your Second Word` | ~250 | evergreen | Strategy: pivot on greys, test the untested vowels/consonants; pair logic. |
| 9 | `Best Wordle Starting Words for Hard Mode` | ~200 | evergreen | Hard-mode constraint (must reuse clues) → favour high-coverage no-repeat words. |
| 10 | `Frequently Asked Questions` | ~380 | evergreen | 8 Q — see §4. |
| 11 | `Related Tools` | ~80 | evergreen | Card grid: Solver, Today's Answer, Word Lists. |

---

## 4. FAQ (8 Q)

1. **What is the best Wordle starting word?** → RAISE + %, and why (data).
2. **Is RAISE or SLATE better?** → both strong; compare on our elimination metric; SLATE also top-tier, RAISE edges it on pool coverage.
3. **Does the starting word actually matter?** → yes — a top opener vs a weak one changes average solve rate; cite mean elimination 90.6% baseline vs 97%+ for the best.
4. **What's the best starting word with no repeated letters?** → from no-dup list; why it matters early.
5. **Best starting word for hard mode?** → high-coverage no-repeat pick.
6. **Can I use the same starting word every day?** → yes, and it's optimal to — consistency + a fixed strong opener.
7. **What's the best 6-letter (or 4/7) Wordle starting word?** → SATIRE / SALE / PARTIES, link to `/6-letter-wordle/` etc.
8. **Should I change my second word based on the first?** → yes; brief pivot logic, link Solver.

Each answer 2–4 sentences, one internal link where natural.

---

## 5. Schema (JSON-LD)

- **Article** (datePublished/dateModified, author = Infinite Wordle Editorial).
- **FAQPage** (from §4).
- **ItemList** — the ranked top-10 openers (position + name), a strong rich-result + GEO signal for "best X" queries.
- **BreadcrumbList** — Home › Wordle Solver (or Guides) › Best Starting Words.

---

## 6. Internal links (7)

| Anchor | Target | Section |
|---|---|---|
| Wordle Solver | `/wordle-solver/` | §2, §8, FAQ |
| today's Wordle answer | `/wordle-answer-today/` | §1 or related |
| 6-letter Wordle | `/6-letter-wordle/` | §7 |
| 4-letter / 7-letter Wordle | `/4-letter-wordle/`, `/7-letter-wordle/` | §7 |
| 5-letter words starting with [x] | `/5-letter-words-starting-with-r/` | §4 |
| play unlimited Wordle | `/` | §1, related |
| how-to-play guide | `/how-to-play/` | §8 |

Also add a link **into** this page from: the hint page's "Best Wordle Starting Words" section (currently a mini chart → link out to this full page), the Solver page, and the Footer "Play & Tools" column.

---

## 7. GEO checklist
- [x] ≥3 stats w/ citation (elimination %, pool size 2,315, top-5 coverage 91.6% — all cited to our dataset).
- [x] ≤50-word definition block up top (the RAISE lead stat).
- [x] FAQ in direct Q→A form.
- [x] Editorial byline + "How We Ranked" method section (E-E-A-T).
- [x] Visible last-updated date.
- [x] Article + FAQPage + ItemList schema.
- [x] SSG → ranked data in view-source (crawlable), not JS-only.

---

# UI Design Spec (Quiet Editorial, reuses existing tokens)

## Signature component ⊕ `StarterRanking` (React island)

The page's differentiator — an interactive, data-backed ranking. Reuses `archive.module.css` table + `.bars` + game `Tile` preview patterns already built.

**Controls bar** (reuse `.chip` geometry from archive/wordlist):
- **Length switch**: chips `4 · 5 · 6 · 7` letters (default 5). Swaps the dataset (`starter-words-[n].json`).
- **Variant toggle**: `All words` / `No repeats` (switches `top10All` ↔ `top10NoDuplicateLetters`).
- **Sort**: elimination % (default) — could expose "letters covered" as secondary.

**Ranked list** (table, in `.container-prose` or slightly wider):
- Columns: **Rank** (mono, `#01`) · **Word** (Fraunces, click → mini game-tile preview + "Play" / "Open in Solver", reusing WordListExplorer's play panel) · **Eliminates** (a `.bar` fill with the % — the visual hero; `--accent` green, near-full bars since top words are 96–99%) · **Top letters** (small badges, e.g. `A E R`).
- Each row's bar animates `scaleX` on scroll-in (reduced-motion safe), same as archive stats.
- Below the table: a one-line **method caption** (`Eliminates = avg % of the 2,315-word answer pool ruled out. Source: Infinite Wordle dataset.`).

**Optional interactive hook (nice-to-have, phase 2)**: a `Rate my opener` input — type any 5-letter word, and show how many of the top-5 letters (E,A,R,O,T) it covers + whether it repeats a letter. Cheap client-side check (no full pool needed); a strong engagement + shareable moment. Mark optional so v1 ships without it.

## Page layout
```
[Header]
Eyebrow: "STRATEGY · DATA-RANKED"
H1 (Fraunces italic): Best Wordle Starting Words
  lead stat callout (RAISE 97%)  ← quotable
⊕ StarterRanking (length switch + variant toggle + ranked bars)   ← hero tool
§ What Makes a Good Starting Word?   (definition + .features)
§ Top 10, Ranked                     (.ptable + bars — mirrors word-list page tables)
§ No-Repeat Picks                    (second ranked table)
§ How We Ranked These Words          (.callout method box + .features)
§ By Length (4/6/7)                  (three mini .ptable + links to game pages)
§ Second Word Strategy               (.tips numbered)
§ Hard Mode                          (prose + callout)
§ FAQ                                (.faqs)
§ Related Tools                      (.related-grid)
[Footer]
```

## Visual notes
- Reuse everything: `.eyebrow`, `.section`/`.section-meta`/`.section-h2`, `.callout`, `.features`, `.tips`, `.ptable`, `.faqs`, `.related-grid`, `.bars` (from archive), the game `Tile` for word preview.
- **Elimination bars are the visual signature** — because top openers cluster at 96–99%, render the bar scale starting near the data floor (e.g. map 85–100% across the track) so differences are visible, not all near-full. Label honestly with the real %.
- Dark mode / responsive / a11y: fully inherited (same patterns as the archive page). Bars need a text % equivalent (already visible). Length/variant chips wrap on mobile like `.chipRow`.
- One React island only (`StarterRanking`); all prose sections are static Astro (crawlable + fast).

## Data
- Consume `starter-words.json` (5) + `-4/-6/-7.json`. All fields already exist: `top10All`, `top10NoDuplicateLetters`, `letterFrequency`, `poolSize`, `meanEliminationPct`, `topLetters`, `topCoveragePct`.
- No new data pipeline, no new dependency — this page is pure reuse of shipped assets.

## Sitemap / nav
- Add to sitemap tier-1 (`priority 0.8`, `changefreq monthly` — evergreen, not daily).
- Footer "Play & Tools" column + a link from the hint page's starter chart + the Solver page.

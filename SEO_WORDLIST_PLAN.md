# SEO Plan — Programmatic Word-List Cluster (T1: "5-letter words starting with [X]")

> Pilot-1 blueprint + reusable T1 template. Sample letter = **S**.
> Variant: **Authority-lite** (tool-first + ~1,700 templated-but-differentiated words).
> Methodology: Backlinko 2026 (tool-page builder, adapted for programmatic scale).
> Floor: ≥1,500 words body. Site: infinitewordle.net (Wordle game site).

---

## 0. Variant decision (why not full Authority)

Backlinko defaults tool pages to AUTHORITY (3,500+ words). We deliberately run **Authority-lite** because:

- This is **one of 26 letters × N lengths** — 3,500 unique words per page is unsustainable and dilutes quality.
- The **interactive word list IS the tool** (filter / sort / highlight / click-to-play), so the page earns its "tool page" status without a wall of prose.
- A **~1,700-word differentiated body** clears the 1,500 floor, beats 9/10 competitors on depth, and stays replicable.

Every section below marks which fields are **`[X]`-parameterized** (auto-generated per letter) vs **hand-curated once** (template prose reused verbatim).

---

## 1. Target keyword & intent

| Field | Value |
|---|---|
| Primary keyword | `5 letter words starting with s` |
| Intent | Informational + game-assist (Wordle/Scrabble players mid-puzzle) |
| Secondary | `5 letter words that start with s`, `5 letter words beginning with s`, `wordle words starting with s` |
| Long-tail (→ FAQ) | `5 letter words starting with s and ending in e`, `…with two vowels`, `…with no repeating letters`, `how many 5 letter words start with s` |
| SERP angle nobody owns | **Wordle-first**: best S openers + which S words can actually be answers |

---

## 2. Above-the-fold

- **Meta title** (≤60): `5 Letter Words Starting With S — Wordle List & Tool`  (54)
- **Meta description** (≤155): `Every 5-letter word starting with S, filterable and playable. Best Wordle openers, answer words, and second-letter groups. Free, no signup.` (139)
- **H1**: `5 Letter Words Starting With S`
- **Subhead** (1 sentence): `A filterable, playable list of every 5-letter word beginning with S — built for Wordle players, with the best openers and real answer words flagged.`
- **Tool UI placeholder** (the differentiator — see §6):
  - Search/filter row: second-letter chips (SA · SC · SE …), "answers only" toggle, vowel-count filter, contains-letter / excludes-letter inputs, sort (A–Z / by frequency)
  - Result grid: word tiles, each tile = **click to load into a mini Wordle board** + badge ("Answer word" / "Valid guess")
  - Primary CTA: **`Play a word`** (loads tile into `/`'s board) + secondary **`Open in Solver`**
- **Byline**: `Infinite Wordle Editorial · Last updated: [date]`

---

## 3. Content outline (H2 order + word budgets)

Total body ≈ **1,720 words** (excludes the word-list data itself). `[X]` = letter-parameterized.

| # | H2 | Words | Parameterized? | Notes |
|---|---|---|---|---|
| 1 | `How Many 5-Letter Words Start With [X]?` | ~140 | **Yes** (count, examples) | Lead with the stat. One quotable definition block. |
| 2 | `Best Wordle Starting Words Beginning With [X]` | ~320 | **Yes** (top words) | ⭐ Unique asset — uses our starter-word analysis (elimination %). |
| 3 | `The Full List, Grouped by Second Letter` | ~200 + list | **Yes** (groups) | Frames the tool; SA/SC/SE… groups = "you know the first two letters" use case. |
| 4 | `[X] Words That Have Been Wordle Answers` | ~260 | **Yes** (answer subset) | ⭐ Unique — answers.json vs valid-guesses.json split. Beats Mental Floss with data. |
| 5 | `5-Letter [X] Words by Vowel Count & Ending` | ~250 + mini-tables | **Yes** | Cross-ref tables (by vowels, by last letter) — info architecture nobody combines. |
| 6 | `How to Use These Words to Win Wordle` | ~300 | **No** (reused prose) | Strategy: openers, grey-letter pivot, vowel-first. Curated once, reused 26×. |
| 7 | `Frequently Asked Questions` | ~350 | **Mixed** (counts per letter) | 7 Q — see §4. |
| 8 | `Related Tools & Lists` | card grid | **Yes** (links) | Solver, /5-letter game, ending-in, contains. |

**Anti-thin-content rule:** sections 1–5 inject `[X]`-specific data (counts, top words, answer subset, group breakdowns) so no two letters read alike; sections 6–7 carry curated prose. This is what keeps 26 pages from tripping Google's thin/duplicate filter.

---

## 4. FAQ (7 Q — FAQPage schema)

Adapted to a word-list page (not a SaaS tool — the 6 SaaS archetypes don't all apply). Counts are `[X]`-parameterized.

1. **How many 5-letter words start with S?** → "There are **[N] valid 5-letter words starting with S** in our Wordle dictionary, of which **[M]** can appear as daily answers." (link: /wordle-solver/)
2. **What are the best 5-letter Wordle starting words beginning with S?** → name top 3 with elimination % (link: /how-to-play/)
3. **Which 5-letter S words have been Wordle answers?** → point to §4 list, give count.
4. **What 5-letter words start with S and end in E?** → sample 5 + how to filter (anchor to tool).
5. **Are there 5-letter S words with no repeating letters?** → yes, count + why it matters for hard mode.
6. **What 5-letter words start with S and have two vowels?** → sample + filter tip.
7. **Where can I play Wordle with these words?** → CTA to `/` and `/games/`.

Each answer 2–4 sentences, one internal link where natural.

---

## 5. Schema JSON-LD (3 stubs — ItemList is the SERP edge)

```json
// 1) ItemList — the word list (0/10 competitors do this) — letter-parameterized
{
  "@context": "https://schema.org",
  "@type": "ItemList",
  "name": "5-Letter Words Starting With S",
  "numberOfItems": "[N]",
  "itemListElement": [
    {"@type": "ListItem", "position": 1, "name": "SAINT"},
    {"@type": "ListItem", "position": 2, "name": "SLATE"}
    /* …top/representative items; full list need not all be enumerated */
  ]
}

// 2) FAQPage — populate from §4
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {"@type": "Question", "name": "[Q]", "acceptedAnswer": {"@type": "Answer", "text": "[A]"}}
  ]
}

// 3) BreadcrumbList — Home › Wordle Words › 5-Letter Words Starting With S
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    {"@type": "ListItem", "position": 1, "name": "Home", "item": "https://infinitewordle.net/"},
    {"@type": "ListItem", "position": 2, "name": "Wordle Words", "item": "https://infinitewordle.net/words/"},
    {"@type": "ListItem", "position": 3, "name": "5-Letter Words Starting With S"}
  ]
}
```

> Optional 4th: `SoftwareApplication` for the embedded mini-board if we want the tool flagged. Keep price=0. Don't invent org IDs.

---

## 6. The differentiator: interactive + playable word list

What makes this page beat all 10 competitors (none have real playability):

1. **Filters act on THIS page's list** (competitors' filters are detached tools): second-letter chips, "answers only" toggle, vowel-count, contains/excludes letter, sort A–Z / by frequency.
2. **Two-tier word source** (reuse existing data): `answers.json` → badge "Answer word"; `valid-guesses.json` → badge "Valid guess". Lets players filter to words that can actually be the solution.
3. **Click-to-play**: tap any word → loads into a mini Wordle board (reuse `GameBoard`/`Board`/`Tile`) or sends to `/wordle-solver/`.
4. **Grouped by second letter** by default (SA/SC/SE…) — maps to the real "I know it starts S_" moment.

Engineering note (planning only): generate per-page data via a script over existing word lists; Astro `getStaticPaths` to emit 26 letters × lengths; the interactive list is a small React island, prose is 0-JS Astro.

---

## 7. Internal links (8)

| Anchor | Target | Section |
|---|---|---|
| `Wordle Solver` | /wordle-solver/ | §1, §4 Q1 |
| `best Wordle starting words` | /how-to-play/ | §2, §6 (strategy) |
| `play 5-letter Wordle` | / | §6, §8 |
| `5-letter words ending in S` | /5-letter-words-ending-in-s/ | §5, footer matrix |
| `5-letter words with S` | /5-letter-words-with-s/ | §5, footer matrix |
| `6-letter words starting with S` | /6-letter-words-starting-with-s/ | footer matrix (length axis) |
| `all Wordle word lists` | /words/ (new hub) | breadcrumb, §8 |
| `all Wordle games` | /games/ | §8 |

**Footer link matrix** (programmatic, reused 26×): length (4/5/6/7) × position (starting / ending / containing) × A–Z. This is the cluster's crawl backbone — funnels into `/words/` hub and the game pages.

---

## 8. Cluster architecture (for scaling)

```
/words/                                  ← NEW Tier-1 hub (CollectionPage) — "Wordle Word Lists"
  ├── /5-letter-words-starting-with-[a..z]/   ← T1 (this template) ×26
  ├── /5-letter-words-ending-in-[a..z]/       ← T2 ×26
  ├── /5-letter-words-with-[a..z]/            ← T3 ×26
  ├── /5-letter-words-with-[x]-and-[y]/       ← T4 (curated high-volume combos)
  └── (later) /6- and /7- length variants
```

- `/words/` hub links down to all; each leaf links up to hub + laterally to its T2/T3 siblings + to the matching game page.
- Roll-out order: **S → A → C → T → P → B → … (by search volume), then T2/T3.** Do NOT publish all 26 at once — batch, check indexation/quality, scale.

---

## 9. GEO signals checklist

- [x] ≥3 specific stats: word count `[N]`, answer-eligible count `[M]`, top-opener elimination % — all from our own data
- [x] One quotable one-sentence definition block (§1)
- [x] FAQ in direct Q→A form (§4)
- [x] Author byline (Infinite Wordle Editorial + updated date)
- [x] ItemList + FAQPage + BreadcrumbList schema
- [ ] Third-party brand mentions — N/A at page level (site-wide effort)

---

## 10. Reusable template fields (parameterize per letter `[X]`)

| Field | Source |
|---|---|
| `[X]`, `[X_upper]` | the letter |
| `[N]` total valid 5-letter words starting with X | count over valid-guesses.json |
| `[M]` answer-eligible count | count over answers.json |
| `[TOP_OPENERS]` (3, with elim %) | starter-word-analysis.mjs, filtered to start=X |
| `[SECOND_LETTER_GROUPS]` | group valid words by char[1] |
| `[ANSWER_SUBSET]` | intersect with answers.json |
| `[VOWEL_TABLES]`, `[ENDING_TABLES]` | derived from list |
| `[SAMPLE_*]` in FAQ | derived samples |
| Curated prose (§6 strategy, FAQ phrasing) | written once, reused |

---

## Next step

→ Step 3 of the per-page flow: `frontend-design` skill to spec the UI (interactive list layout, filter chips, word-tile + badge design, click-to-play mini-board, responsive/dark — consistent with existing game.module.css and the "Quiet Editorial" system).

---

## 11. T3 — "5 letter words with [X]" (contains) — SHIPPED

Built on this same template with contains-specific differences. The "yellow tile" cluster: you know a letter is in the word but not where.

**Architecture decision (user-approved):** single page per letter + **on-page position filter** (no 26×5 thin position sub-pages — avoids thin content + cannibalization). Large lists (S=5214) render **fully into SSR HTML** for crawlers, with groups over 120 words collapsed via CSS until "Show all".

**Unique per-letter assets** (0–1 competitors do these): position-frequency distribution (where X sits across all words containing it), double-X word subset, answer-eligible subset, best Wordle words containing X.

**H2 order** (9 sections, contains-specific): 01 How Many Contain X · 02 Best Words Containing X (yellow-tile follow-up) · 03 Full List Grouped by Position · 04 ⭐Where X Usually Appears (position table) · 05 Answer words · 06 ⭐Double-X + vowels · 07 How to Turn a Yellow X Into a Win (strategy, curated) · 08 FAQ (7Q) · 09 Related. Floor cleared comfortably — thinnest letter (Q) renders ~1,800 prose words.

**The differentiator — dual-row chips** (the contains page's filter UI, vs single chip row on starting/ending):
- Row 1 "**[X] is in**": position chips `1st · 2nd · 3rd · 4th · 5th` — filters to words with X in that square (double-letter words span multiple buckets; default groups by first occurrence).
- Row 2 "**Also contains**": the 25 other letters as chips — narrows to words that also contain the tapped letter (replaces the single-char "Contains" input on these pages; "Excludes" input stays).
- Both axes stack: e.g. X in 1st position **and** also contains T.

**Engineering:** `WordListExplorer` gained `groupBy: 'position'` + `alsoLetters` chip row; data script appends a contains block → `wordlist-contains.json` (per letter: n/m/openers/vowels/posDist/doubles/words); `lib/wordlist.ts` exposes `getContainsLetterData`. Schema: ItemList + FAQPage + BreadcrumbList. `/words/` hub gained a third "Containing — all letters" A–Z matrix; starting/ending leaf pages now cross-link to their contains sibling. Reuse ~85% — only the script block, the island's position mode, and the page template are new.

**Verified (browser, built dist):** position filter (3rd → 465 words, all S at index 2), letter filter (T → 1250, all contain S+T), stacked (1st+T → 397), collapse (5214 in DOM, 563 visible initially), click-to-preview, no horizontal overflow, dual-row chip labels. tsc clean, 14 tests pass, build 97 pages.

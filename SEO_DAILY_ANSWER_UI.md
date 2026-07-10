# UI Design Spec — Daily Answer + Archive Cluster

> Extends the existing **"Quiet Editorial"** system (UI_DESIGN_PLAN.md). Reuses all tokens in `global.css`.
> Rule: **reuse before invent.** Only 4 genuinely new components are introduced (marked ⊕). Everything else is existing classes.
> Stack: Astro page shell + one React island per interactive surface + Tailwind 4 tokens.

---

## 0. Design principle for this cluster

These pages are **read-first, not play-first** — the inverse of the homepage. So the game board is NOT the hero. The hero is an **editorial answer card**. We borrow exactly one thing from the game world: the **NYT tile** as the payload for the answer/clue reveal. That single crossover makes the page feel native to a Wordle site without turning it into a game screen.

**Token reuse (no new colors/fonts):**
- Surface `--surface` (#fafaf7 warm), raised `--surface-raised`, hairline `--rule`, ink scale, accent green `--accent`.
- Tiles use the frozen game palette: `--color-game-correct` #6aaa64 / `--color-game-present` #c9b458 / `--color-game-absent` #787c7e (never theme-swap).
- Type: Fraunces (`.font-display`) for H1/H2/answer word; system sans for body; `--font-mono` tabular for numbers/dates/puzzle #.
- Layout container: `.container-prose` (680px) for the two daily pages; `.container-wide` (1080px) for the archive table.
- Existing components reused verbatim: `.eyebrow`, `.section` / `.section--rule` / `.section-meta` / `.section-h2`, `.callout`, `.features`, `.tips`, `.faqs`, `.related-grid`, `.table-wrap`, `.chip` / `.chipActive`.

---

## ⊕ New Component 1 — Spoiler Gate (`SpoilerReveal`)

The signature interaction of the cluster. Protects the answer; makes revealing a *deliberate* act.

**Closed state**
- A raised card (`--surface-raised`, `1px solid --rule`, radius 4px, generous padding) centered in the hero.
- Center: 5 **empty tiles** (game tile geometry, `--rule` border, no fill) — instantly reads as "a Wordle answer lives here."
- A soft frosted veil over the tiles: `backdrop-filter: blur(7px)` + a diagonal hairline hatch (very low-opacity repeating-linear-gradient in `--ink-subtle`) so it's visibly *withheld*, not empty.
- Button (reuses primary button style from `game.module.css` `.btnPrimary`): **`Reveal today's answer`**, with a small eye icon.
- Micro-label under button, `--ink-subtle`, 12px: `Puzzle #[num] · [date]`.

**Reveal transition (the delight moment)**
- On click: veil dissolves (opacity + blur → 0, 200ms), then the 5 tiles **flip to green** one-by-one, reusing the existing board flip timing (`wordLength * 250ms` stagger already in `GameBoard`). Land on `--color-game-correct`, white uppercase letters, Fraunces-adjacent weight (use the tile's existing font).
- Respect `prefers-reduced-motion`: skip flip, cross-fade the filled tiles in over 120ms.
- After reveal: button swaps to a quiet text link `Hide answer` (`--ink-muted`), state persists in `sessionStorage` so a re-scroll doesn't re-hide.

**Why green tiles**: the answer is, definitionally, the winning row. Using the "correct" color is semantically honest and unmistakably on-brand.

---

## ⊕ New Component 2 — Hint Stepper (`HintLadder`)

Staged clues where the user controls depth. Used on both daily pages (5 rungs on answer page, richer on hint page).

- Vertical list, each rung separated by a hairline `--rule` (visual echo of `.faq` / `.tips`).
- Each rung, **collapsed**: a mono eyebrow label on the left (`HINT 01 · FIRST LETTER`, `--ink-subtle`, letter-spacing 0.1em) + a `Show` affordance on the right (the same +/− icon as `.faq__icon`).
- **Expanded**: the clue text in body sans, with the key fact bolded (`.section strong`, ink). Expands with the native `<details>` height ease already used by `.faq`.
- Progressive tint: rung border-left accent intensifies as danger of spoiler rises — rung 1 no accent, rung 5 `border-left: 3px solid --color-game-present` (yellow = "getting warm"). Subtle, optional.
- Built on native `<details>`/`<summary>` for zero-JS accessibility + view-source visibility (GEO requirement). No React needed for this one.

---

## ⊕ New Component 3 — Archive Table (`AnswerArchive`) — React island

The only heavy interactive surface. Lives in `.container-wide`.

**Control bar** (sticky under the header on scroll; reuses `.chip` geometry)
- Search input: full-width on mobile, 320px on desktop. Placeholder `Filter by word, date, or puzzle #`. Leading magnifier glyph in `--ink-subtle`. Border `--rule`, focus ring `--accent`.
- Sort segment: two chips `Newest` / `Oldest` (active = `.chipActive`).
- Reuse filter: three chips `All` / `Unique` / `Repeated`.
- Result count line, mono tabular: `1,847 answers · showing 1–50`.

**Table** (in `.table-wrap` for mobile x-scroll)
- Columns: `#` (mono tabular, `--ink-subtle`) · `Word` (Fraunces small-caps-ish, ink, **clickable** → loads that word into a mini board / links to its word-list page) · `Date` (mono tabular, `--ink-muted`) · `Last used` (mono, `--ink-subtle`, em-dash if unique).
- Rows: 56px tall, bottom hairline `--rule`, hover raises to `--surface-raised`.
- **Today's row masked**: word shows as five `#####` in `--ink-subtle` with a tiny `Reveal` inline gate (same SpoilerReveal logic, compact).
- Zebra: none — keep it editorial/clean, rely on the hairline rhythm.
- Pagination: 50/page, `First · Prev · Next · Last` as text buttons (`--ink-muted`, hover `--accent`); or infinite-scroll with an IntersectionObserver — **prefer pagination** so the full list stays crawlable in view-source (GEO).

**Empty/typing state**: below-search live region announces `12 matches` for a11y.

---

## ⊕ New Component 4 — Stat Cards + Bars (`AnswerStats`) — the unique asset

Renders the answer-distribution analytics (the Skyscraper differentiator). Static, SSG-rendered from `answers.json` at build.

- **Stat card row**: 3–4 cards in a grid (reuse `.related-card` shell). Each card = a big Fraunces number (`clamp(32px,5vw,44px)`) + a mono eyebrow caption. E.g. *"S — Most common starting letter"*, *"38% — answers with a repeated letter"*.
- **Horizontal bar chart** (letter frequency): pure CSS, no chart lib. Each row = mono letter label + a bar (`--accent` fill on `--code-bg` track, radius 2px) + mono % value right-aligned. Animate width on scroll-in (`@keyframes` grow, honor reduced-motion). Tiles-adjacent visual language: bars share the tile's flat, geometric feel.
- **Vowel donut** (optional): a single conic-gradient ring in accent + game colors — no dependency.
- Every stat has a `<cite>`-style caption: `Source: Infinite Wordle dataset, [count] answers through [date]`. (E-E-A-T + GEO citation.)

---

## Page-by-page layout

### `/wordle-answer-today/`  (`.container-prose`)
```
[Header — existing]
Eyebrow chip: "DAILY · WORDLE #[num]"
H1 (Fraunces italic): Today's Wordle Answer
   sub-line (mono): #[num] · [date]  ·  "Updated daily at 00:00 ET"
⊕ SpoilerReveal card  ← hero
§ section-h2 "Today's Wordle Hints (No Spoilers)"  → ⊕ HintLadder
§ "What Does Today's Answer Mean?"  → .callout (definition pull-quote)
§ "Yesterday's Wordle Answer"  → small inline tile row + text
§ "Recent Wordle Answers (Last 14 Days)"  → compact table, CTA → archive
§ "How We Post the Answer Each Day"  → .features (trust bullets)
§ "How to Solve Wordle Without the Answer"  → .tips (numbered)
§ "Play Wordle Unlimited Instead"  → .related-grid (game cards)
§ FAQ  → .faqs
[Compliance line + Editorial byline]
[Footer — existing]
```

### `/wordle-hint-today/`  (`.container-prose`)
- Same shell, hero is the **HintLadder itself** (no answer card at all — only a gated text link to the answer page at the bottom of the ladder).
- Adds isolated snippet-bait sections `First and Last Letter` / `How Many Vowels` as single-fact `.callout` blocks (featured-snippet targets).
- `Best Wordle Starting Words` renders a mini bar chart (reuse `AnswerStats` bar) from `starter-words.json`.

### `/wordle-answers/`  (`.container-wide`)
```
Eyebrow: "ARCHIVE · SINCE 2021"
H1: Past Wordle Answers
   sub-line: [count] answers · updated daily
⊕ AnswerArchive (search/sort/filter + table)   ← hero, full width
§ "Wordle Answer Statistics"  → ⊕ AnswerStats (cards + bars) ⭐ unique asset
§ "Most Common Starting & Ending Letters"  → two mini bar charts + links to word-list cluster
§ "Has This Word Been an Answer Yet?"  → prose + points back to search
§ "How to Use Past Answers to Win"  → .tips
§ "Where Answers Come From"  → .features + compliance
§ FAQ  → .faqs
```

---

## Motion (restrained, on-brand)
- **One orchestrated moment per page**: the SpoilerReveal tile flip (answer page), the stat bars growing on scroll-in (archive). Everything else is the existing 150–200ms hover/border transitions.
- Page-load: hero fades up 12px over 400ms (staggered eyebrow → H1 → card). Matches the site's quiet tone — no bounce, no parallax.
- All motion gated by `prefers-reduced-motion` (block already in `global.css`).

## Dark mode
- Fully inherited — every surface uses tokens that already theme-swap. Only manual check: the frosted spoiler veil hatch opacity and the bar-track `--code-bg` contrast in dark (test both; the chip already has a documented dark override pattern to follow).
- Game tiles stay NYT-classic in both themes (per existing rule).

## Responsive
- `.container-prose` daily pages: single column always; tiles scale with `min(13vw, 56px)` like the board.
- Archive table: `.table-wrap` x-scroll under 700px; control bar chips wrap (already the `.chipRow` pattern); consider collapsing `Last used` column on mobile.
- Stat cards: 3-col → 1-col at 700px (mirror `.related-grid` breakpoint).

## Accessibility
- SpoilerReveal button: `aria-expanded`, announces `Answer revealed` via live region; keyboard-operable.
- HintLadder / FAQ on native `<details>` — free keyboard + screen-reader support, and content is in view-source (GEO win).
- Archive search: labelled input + `aria-live` result count.
- Bars/donut: give each an accessible text equivalent (the % is visible text, not just visual).
- Contrast: reuse the already-AA-tuned accent (#3a6f31 light / #87c26f dark).

## Performance / CLS
- Reserve the SpoilerReveal card height (like `.game-reservation`) so hydration doesn't shift the hints below it.
- Archive table: SSG-render the first page of rows in HTML (crawlable + no CLS); React island hydrates to add search/sort/filter over the pre-rendered rows (progressive enhancement).
- Stat bars: render at final width in HTML, animate `transform: scaleX` from 0 on load — no layout shift.

---

## Component inventory (build checklist)
| Component | New? | Tech | Reuses |
|---|---|---|---|
| SpoilerReveal | ⊕ | React island | game tile CSS, `.btnPrimary`, reveal timing |
| HintLadder | ⊕ | native `<details>` (no JS) | `.faq` mechanics, `.eyebrow` |
| AnswerArchive | ⊕ | React island | `.chip`, `.table-wrap`, `.container-wide` |
| AnswerStats | ⊕ | Astro static + CSS bars | `.related-card`, tokens |
| Hero / sections / FAQ / game cards | — | Astro static | all existing classes |

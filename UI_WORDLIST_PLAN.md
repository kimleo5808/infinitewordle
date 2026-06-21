# UI Design Plan — Word-List Page (T1: "5 letter words starting with [X]")

> Pilot-1 UI spec + reusable T1 template. Sample letter = **S**.
> Companion to `SEO_WORDLIST_PLAN.md` (content) — this doc owns visual/interaction only.
> Authority: visual tokens defer to `UI_DESIGN_PLAN.md`; game-board visuals defer to `GAME_COMPONENT_DESIGN.md`. This doc only adds the word-list-specific layer.

---

## 0. Aesthetic direction & the memorable hook

**Stay inside the established system, don't invent a new one.** The site already runs a deliberate "Quiet Editorial" aesthetic (Fraunces italic display, warm `#fafaf7` surface, hairline `--rule` borders, magazine `SECTION 0X · TOPIC` eyebrows) with NYT-classic game colors locked. Inventing a fresh look here would fracture brand consistency across 26+ programmatic pages. The restraint **is** the design decision.

**The one unforgettable thing:** the word list is not text — **every word is a live Wordle tile you can tap to play**. Competitors show dead `<a>` link walls; ours is a board you can touch. The signature micro-moment: tap a word pill → it flips (reusing the real `.tileFlip*` animation) → lands in a mini board below → "Play full game" CTA. That single interaction is the moat, so it gets the design budget; everything else stays calm editorial.

---

## 1. Page layout & information hierarchy

```
┌─────────────────────────────────────────────┐
│ Header (existing global Header.astro)         │
├─────────────────────────────────────────────┤
│ HERO  (.container-game / 580 → wider tool)    │
│   eyebrow:  WORD LISTS · 5 LETTERS            │
│   H1 (Fraunces italic): 5 Letter Words        │
│        Starting With S                        │
│   subhead (lead): filterable + playable …     │
│                                               │
│   ╔═══════ INTERACTIVE WORD-LIST TOOL ══════╗ │ ← the differentiator, ABOVE fold
│   ║ filter bar (chips + toggles + inputs)   ║ │
│   ║ ─────────────────────────────────────  ║ │
│   ║ result count · sort                     ║ │
│   ║ grouped word-pill grid (SA / SC / SE…)  ║ │
│   ║ ─────────────────────────────────────  ║ │
│   ║ mini Wordle board (appears on tap)      ║ │
│   ║ [ Play full game ]  [ Open in Solver ]  ║ │
│   ╚═════════════════════════════════════════╝ │
├─────────────────────────────────────────────┤
│ [ad-top]  ← only AFTER the tool, never inside │
├─────────────────────────────────────────────┤
│ §1 How Many 5-Letter Words Start With S?      │  .container-prose (680)
│ §2 Best Wordle Openers Beginning With S  ⭐   │  + data callout
│ §3 The Full List, Grouped by Second Letter    │  (refers up to tool)
│ [ad-mid]                                      │
│ §4 S Words That Have Been Wordle Answers  ⭐  │
│ §5 By Vowel Count & Ending (mini-tables)      │
│ §6 How to Use These Words to Win Wordle       │
│ §7 FAQ (7 · native <details> accordion)       │
│ [ad-faq]                                      │
│ §8 Related Tools & Lists (.related-grid)      │
├─────────────────────────────────────────────┤
│ FOOTER LINK MATRIX (length × position × A–Z)  │
│ [ad-bottom] + global Footer.astro             │
└─────────────────────────────────────────────┘
```

Hierarchy rule: **tool first, prose second.** A player mid-puzzle gets the answer in 2 seconds; the editorial content earns the ranking but never blocks utility.

---

## 2. Component: interactive word-list tool (new React island)

The only new interactive surface. Lives in a new `wordlist.module.css` (sibling to `game.module.css`); reuses tokens + tile-flip classes.

### 2.1 Filter bar

```
┌───────────────────────────────────────────────────────┐
│ 2nd letter:  [SA][SC][SE][SH][SI][SK][SL][SM][SN]…     │  ← scroll-x chip row
│ [ ✓ Answers only ]   Vowels: [1][2][3]   Sort: A–Z ▾   │
│ Contains: [ _ ]   Excludes: [ _ ]            (clear ×)  │
└───────────────────────────────────────────────────────┘
```

- **Second-letter chips**: reuse `.eyebrow` pill geometry (999px radius, `--accent` 8% bg, 40% border). Active = filled `--accent` bg + white text. Horizontal scroll on mobile (no wrap-to-3-rows).
- **"Answers only" toggle**: switch styled with `--color-game-correct` when on — visually ties "answer" to the green game semantics.
- **Vowel-count segmented control** (1 / 2 / 3): hairline-bordered segment group, active segment `--ink` bg.
- **Contains / Excludes**: single-char inputs, monospace, uppercase-transform.
- **Sort**: native `<select>` styled minimal (A–Z / By frequency). "By frequency" uses our starter-analysis weighting.
- All filters compose and act **on this page's grid in place** (the competitor gap — their filters were detached tools).

### 2.2 Result grid — word pills

**Decision: pills, not 5 full tiles per word.** Rendering 5 Wordle tiles × ~1,500 words = DOM bloat + mobile overflow. Each word is a compact **monospace pill**; the full 5-tile board is reserved for the mini-board on tap.

```
 ┌──────────────┐   word pill (one word)
 │ S A I N T  ● │   • letters: mono, tracked, tabular
 └──────────────┘   • right dot: green = answer-eligible,
                      hollow/grey = valid-guess only
```

- **Badge system** (the two-tier data made visible):
  - Answer-eligible (`answers.json`): solid `--color-game-correct` dot + subtle green-tinted border.
  - Valid-guess only (`valid-guesses.json`): hollow `--ink-subtle` dot, neutral border.
  - A tiny legend sits above the grid: `● Answer word   ○ Valid guess`.
- **Grouped by second letter** (default): each group gets a small `SA` `.section-meta`-style label, then its pills. Maps to the real "I know it starts S_" moment.
- **Hover**: border → `--ink` (same language as `.related-card:hover`), pill lifts 1px.
- **Tap/click**: pill's letters run the `.tileFlip*` stagger (reused), then the word loads into the mini board (§2.3).

### 2.3 Mini Wordle board (reuse boundary)

- Appears **below the grid** on first tap (not a modal — keeps it inline, no layout jump if space pre-reserved).
- **Reuses** `Board` / `Row` / `Tile` from `src/components/game/` at `wordLength={5}`, plus the real evaluate + keyboard flow — this is a genuine playable board seeded with the tapped word, not a static preview.
- Two CTAs under it (reuse `.btn`/`.btnPrimary` from game.module.css):
  - **`Play full game`** → `/` (or `/5-letter` variant), seeded.
  - **`Open in Solver`** → `/wordle-solver/` with the word prefilled.
- Mobile: board centers, max 320px (existing board intrinsic width), no overflow.

---

## 3. Body sections (reuse existing editorial classes — zero new CSS)

| Section | Reused class | Visual note |
|---|---|---|
| §1 count + definition | `.section`, `.section-h2`, `p.lead` + `.callout` | callout 📊 holds the `[N]` / `[M]` stats (quotable for GEO) |
| §2 best openers ⭐ | `.tips` (numbered) | each opener = a tip with mono `.tip__num`, elimination % bolded |
| §3 full list framing | prose + anchor link up to tool | "use the filters above" |
| §4 answer subset ⭐ | `.features` (accent-dot list) or mini grid of green-badge pills | reuses pill component, answers-only |
| §5 vowel/ending tables | `.table-wrap` + simple table | scroll-x safe on mobile |
| §6 strategy | `.section`, `.callout` 💡 Pro tip | curated prose, reused across 26 |
| §7 FAQ | `.faqs` / `.faq` native `<details>` | already styled — drop in 7 Q |
| §8 related | `.related-grid` / `.related-card` | 3 cards: Solver · 5-Letter Wordle · Ending-in-S |

No new section-level CSS needed — the existing editorial kit covers §1–§8. **New CSS is confined to the tool island (`wordlist.module.css`).**

---

## 4. Footer link matrix (new, lightweight)

```
WORD LISTS
By start letter:   A B C D … Z          (this page's row highlights S)
By end letter:     A B C D … Z
Containing:        A B C D … Z
By length:         4 · 5 · 6 · 7 letter
```

- Rendered as compact `--ink-muted` letter links, hairline `--rule` separators, `.section--rule` top border.
- Current letter/length = `--ink` bold + underline (orientation cue).
- Pure Astro, 0 JS. This is the crawl backbone → also links into `/words/` hub, `/wordle-solver/`, game pages.

---

## 5. Color & typography (all reused tokens)

| Element | Token |
|---|---|
| Page surface / raised | `--surface` / `--surface-raised` |
| H1 / H2 | `--font-display` (Fraunces), `--ink` |
| Body / labels | `--font-sans`, `--ink-muted` / `--ink-subtle` |
| Word pill letters, % numbers, inputs | `--font-mono`, `tabular-nums` |
| Hairlines / borders | `--rule` |
| Accent (chips active, links, CTA) | `--accent` / `--accent-hover` |
| Answer badge / answers-only toggle | `--color-game-correct` (#6aaa64) |
| Mini board tiles | game tokens (correct/present/absent) — never theme-swap |

Zero new colors. The only new semantic mapping: **green = "can be the answer"**, reinforcing the game's existing color meaning.

---

## 6. Responsive (320 / 375 / 768 / 1080)

| Breakpoint | Word-pill grid | Filter bar | Tool width |
|---|---|---|---|
| 320 | 2 cols (`minmax(0,1fr)`) | chips scroll-x; toggles wrap to 2 rows | full-bleed `.container-game` |
| 375 | 2 cols | same | same |
| 768 | 3–4 cols (`auto-fill, minmax(140px,1fr)`) | single row | widen tool toward `.container-table` 760 |
| 1080 | 4–5 cols | single row, roomy | tool may use `.container-wide` 1080; prose stays 680 |

- Word pills use `grid auto-fill minmax` so columns reflow without overflow — verified-by-design against the 7-letter-board overflow lesson (mobile must compute by column count).
- **CLS guard**: reserve the tool's min-height (filter bar + ~6 grid rows + collapsed mini-board slot) the same way `.game-reservation` reserves the homepage board, so prose below doesn't shift on hydration.

---

## 7. Dark mode

- Everything rides existing `[data-theme="dark"]` token swaps — pills, chips, tables all inherit. No bespoke dark rules except verifying:
  - Answer green dot stays `#6aaa64` (game color, fixed) — already AA on dark `--surface-raised`.
  - Hollow "valid-guess" dot uses `--ink-subtle` (swaps correctly).
  - Active chip white text on `--accent` — `--accent` lightens to `#87c26f` in dark, so chip active text switches to `--ink` (dark) for contrast (one conditional, noted for build).

---

## 8. Motion (restrained, one hero moment)

- **Signature**: tapped word → `.tileFlip*` stagger (reuse, 250ms/tile) → mini board fills. This is the single high-impact moment; everything else is calm.
- Filter apply: grid items fade/translate-in 120ms stagger (cheap, `animation-delay` by index, cap the count).
- Chip / pill hover: 150–200ms border/transform, matching `.related-card`.
- All wrapped by the existing `prefers-reduced-motion` reset in global.css — no extra work.

---

## 9. Ad slots (compliance with REQUIREMENTS §4.7)

- `ad-top` only **after** the tool block, never between filter bar and grid, never between grid and mini-board.
- `ad-mid` between §3 and §4. `ad-faq` above §7. `ad-bottom` above footer.
- **Never** inside the tool island. The first screen is pure utility.

---

## 10. Reuse vs new — build boundary

| Reuse as-is | New (confined) |
|---|---|
| All global.css editorial classes (`.section*`, `.faqs`, `.related-grid`, `.callout`, `.tips`, `.features`, `.eyebrow`, `.table-wrap`, containers) | `wordlist.module.css` — filter bar, chips, word-pill grid, badge legend, mini-board wrapper |
| Game `Board`/`Row`/`Tile` + `.tileFlip*` + `.btn*` for the mini board | A small `WordList.tsx` React island + `getStaticPaths` data wiring |
| All design tokens, dark variant, reduced-motion | One conditional: active-chip text color in dark |

**Net new surface: one CSS module + one React island.** Everything else is composition of what already ships. This keeps all 26 letter pages visually identical-by-construction and cheap to generate.

---

## Next step

→ Pilot-1 spec is complete across all three gates (research → content → UI). Ready to either (a) build the S page end-to-end as the working template, or (b) first scaffold the data-generation script + `/words/` hub. Recommend confirming scope before any code.
```

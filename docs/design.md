# Design

The visual rules of the deck. Values are defined in `src/styles/tokens.css`. For the engine and build, see [`framework.md`](framework.md). The base rules come from [talk 1's deck](https://github.com/matfain/Attention-Is-All-You-Need-Lecture); the colour roles, the template and the citation tree are specific to this one.

The deck was made for a projector in a classroom, so text is large, contrast is high, and lines are thick. Slides carry short phrases, and the explanation is spoken.

## Canvas and layout

- Slides are authored on a 1920 × 1080 canvas and scaled to the window, with letterboxing in `--paper-deep`.
- Margins: 112 px left and right, 80 px top, ~96 px at the bottom for the footer.
- Titles are centred, 54 px, on one line. The engine shrinks a long title to 46 px at most, and anything longer has to be shortened.
- Footer on every slide except the title: part progress (clickable, each part's dot in its section colour), citation, slide number.
- Footer citations name the paper first: "ViT, Dosovitskiy et al., 2021"; two papers are joined with " · ". Tree slides say "full references at the end". The citation must fit on one line.
- Bullets are left-aligned. Equations, stage titles and bottom lines are centred.

### Slides without bullets

Most diagram slides use stage titles instead of a bullet list:

```
┌───────────────────────────────────────────────────────────┐
│                       Slide Title                         │
│              framing line (optional, build 0)             │
│                                                           │
│    Stage One          Stage Two          Stage Three      │  ← .stage-title, one per build
│  ─────────────      ─────────────      ─────────────      │
│   subtitle            subtitle           subtitle         │  ← .stage-sub
│   [ visual ]   →      [ visual ]   →     [ visual ]       │
│                                                           │
│            bottom line (optional, last build)             │
│ ───────────────────────────────────────────────────────── │
│ ● Refresher — ○ Language …     citation             12/38 │
└───────────────────────────────────────────────────────────┘
```

- Build 0 shows the title, sometimes with a framing line or the starting object.
- Each build adds one stage: `.stage-title` (34 px bold, centred, with a 3 px rule under it) and optionally `.stage-sub` (30 px).
- A bottom line states the conclusion, usually on the last build.
- A stage title takes a role colour when the stage has one (e.g. text in blue, generated output in orange), otherwise ink.

## Colour

| Token | Hex | Use |
|---|---|---|
| `--paper` | `#F4F5F7` | slide background |
| `--paper-deep` | `#E9ECF1` | letterbox, light panels |
| `--panel` | `#FCFCFD` | tables, widgets |
| `--ink` | `#1A2232` | text, axes, arrows, outlines |
| `--graphite` | `#5D6678` | captions, footer, secondary data |
| `--rule` | `#D5DAE2` | hairlines, gridlines, dimmed outlines |

The deck keeps talk 1's hues and gives them new meanings. Each colour has one fixed meaning across the deck. Slides use the token names in the first column; the talk-1 names still exist because the inherited components use them.

| Token | Same as (talk 1) | Fill | Text variant | Meaning | Talk 1 meaning |
|---|---|---|---|---|---|
| `--text` | `--src` | `#2D5BD2` | `#1F43A3` | text tokens, Language section | source / encoder |
| `--image` | `--q` | `#7347C9` | `#55309F` | image patches, Vision section | queries |
| `--spread` | `--k` | `#138FB3` | `#0C6A86` | audio, time series, tables, Spread section | keys |
| `--joint` | `--v` | `#4E9A2E` | `#36731D` | the shared embedding space, Multimodal section | values |
| `--gen` | `--tgt` | `#E8811A` | `#A85A08` | generated output (next token, actions), Frontiers section | target / decoder |
| `--block` | `--key` | `#4F64AE` | (used as text) | the shared Transformer block, attention, the tree's root, bold key terms | key terms |
| `--mask` | `--problem` | `#D1323F` | `#A3212C` | masked / hidden tokens ([MASK], masked patches, causal mask) | bottlenecks, masking |

- **Tokens keep the colour of their data in every section.** On the CLIP slides, text tokens are blue and image patches purple. Green marks only where they meet (the matching diagonal, the joint space).
- **Section colours** appear on the citation tree, the template card frames and the footer. Refresher and Summary are neutral ink in the footer, because indigo is too close to blue there.
- **One teal for the Spread section.** Audio, time series and tables are told apart by icon, not by colour.
- **q and k** (RoPE) are drawn in ink and graphite, not talk 1's purple and teal.
- **Positions** get their own warm hues, one per location: `--pos-1` `#D9A21B`, `--pos-2` `#C0582E`, `--pos-3` `#6E3B1E` (S3, S4, S15). They are used only for position vectors and position numbers.
- Talk 1's architecture map keeps its encoder blue and decoder orange (text in, generated output out), which fits the new meanings.

- Fills and tints (~14 % over paper) use the main value. Text uses the darker variant, for contrast.
- Elements without a role are ink or grey.
- Green is reserved for the joint space, so ticks are drawn in ink on a light badge.
- Highlighting uses contrast rather than a new colour: the highlighted item is ink and bold, the rest graphite or faded. On the map, the highlighted block gets a 3 px outline and the others drop to ~25 % opacity.
- Attention heatmaps use one ramp from paper to dark indigo: `#F4F5F7 → #C9D2EA → #8E9FD3 → #4F64AE → #22305E`. Cell text turns white above ~0.5. Position heatmaps (S14, S17) use a warm ramp ending in the position hues (`C.rampWarm`: paper → #ECD39A → --pos-1 → --pos-2 → --pos-3), and RoPE's x / y / z pair groups take --pos-1 / --pos-2 / --pos-3.
- Image–text similarities and probabilities (S26, S27) use a grey ramp (`C.rampInk`), so the green of the matched pairs (S26's diagonal) and of the winning label's bar (S27) stands out. Good vs bad cells are outlined green vs red (S15). Embedding vectors are small cell glyphs (`C.mmVec`): image vectors purple, text vectors blue.
- Masked cells are hatched and show −∞ in score matrices and 0 in weight matrices.

## Recurring visuals

**Template diagram**
- **Full version** (S4): four stages left to right, each with a `.stage-title` and the question as `.stage-sub`:
  - Tokenize: "how is the data cut into pieces?" Raw data fans out into token chips.
  - Position: "where is each piece?" Each token gets "+" and a small position vector.
  - Same Block: "in every field". Talk 1's encoder layer, cropped from `C.archMap`, with "× N" under it.
  - Objective: "what does it learn to predict?" Output bars, then the predicted token.
  - Under each field-specific stage, the answer sits in a rounded chip in the data's colour. The block's column has no chip, because it never changes.
- **The block** is recoloured for this deck: a neutral indigo frame (`--block`), a white Feed Forward (teal now means Spread), and "N×" in indigo. Text in it must stay ≥ 20 px, so the full-size crop is at least ~330 px tall.
- **Compact strip** (paper slides, under the title): data glyph → [Tokenize] [Position] → small block (`C.archMap` thumb crop) → [Objective].
  - Slots have equal widths, a tint fill and a border in the data's colour, an uppercase 20 px label and a 26 px value. Text in the slots is centred.
- **The same strip, three uses:** one strip per paper slide · three strips with "?" on S20 · stacked filled rows on S36.

**Citation tree**
- Rows are the years that have papers, equally spaced (2017, 2018, 2020, 2021, 2022, 2023, 2024, 2025), with year labels on the left. The root (Transformer) is a filled indigo node at the top.
- Each section has a vertical band in its tint, labelled at the bottom in its colour. The Language and Vision bands have two sub-columns (decoder / encoder line, patches / positions).
- Nodes show the paper name (bold, in the section's ink) and "first author et al. year" (graphite). Text is centred, and boxes are wide enough for the longest author line.
- Edges are verified citations that carried a concept, drawn in the child's colour with no arrowheads (time runs down) and no labels.
  - Edges never pass through a node: an edge whose straight drop would cross one enters from the side, or through the gap under the blocking node.
- **Section opener:** the section's nodes and incoming edges are at full strength, the papers they came from at ~55 % opacity, everything else at ~20 %, and the other bands faded.

## Typography

- **Atkinson Hyperlegible** for all text.
- **KaTeX** fonts for math. Math is always rendered by KaTeX, never typed in the text font.
- **JetBrains Mono** only for literal tokens in chips (`<BOS>`, words) and the parse-tree brackets.

| Element | Size |
|---|---|
| Title slide: title / subtitle | 84 / 40 px |
| Slide title | 54 px bold |
| Display equation | ~44 px |
| Anchors, bottom lines | 32 px |
| Stage title / subtitle | 34 px bold / 30 px |
| Labels, token chips | 26–28 px |
| Captions, axes | 22–24 px |
| Footer | 20 px |

- **Minimum text size is 20 px.** The review script checks this.
- Digits: Atkinson's slashed zero looks like "Ø", so digits in running text use a digits-only face built from KaTeX_Main ("Deck Digits", first in `--font-text`). The digits then match those in the math.
- Sentence case. Bold only for key terms, in `--key`. No semicolons on slides.

## Motion and interaction

- Slide change: ~200 ms crossfade. Build step: ~180 ms fade.
- The title slide's background lines and travelling dots are the only continuous animation. S37's citation cloud fades in row by row (drawn on a canvas, see framework.md).
- Sliders and toggles update immediately. Nothing important is shown only on hover.
- Where a slide has a widget, the builds set its state, so the slide can be presented with the clicker alone. The widget can still be used by hand.
- With `prefers-reduced-motion`, all motion becomes an instant change.

## Other rules

- Displayed distributions sum to exactly 1.00 (largest-remainder rounding).
- Arrowheads on curves sit on a short straight tail (~24 px) aligned with the head, so the head never looks off its line. This is automatic: `C.straightenArrows` (util.js), called by the engine after every render and build update, rewrites any path with an arrowhead whose last segment is an absolute cubic/quadratic Bézier. Arcs (A) are left as they are (RoPE dial rotations).
- The matrix at the end of an arrow is that operation's output. Parameters such as $W^O$ are shown separately.
- No "illustrative" labels or explanatory captions on visuals. Sources go in the footer.
- Metric names carry ↑ / ↓. A truncated axis shows its start value.
- Tables: 2 px top and bottom rules, 1 px under the header, no vertical lines.

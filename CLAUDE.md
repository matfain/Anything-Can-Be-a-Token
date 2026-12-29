# Lecture deck: "Anything Can Be a Token", the impact of "Attention Is All You Need"

The second of two M.Sc seminar talks (statistics & data science, Tel Aviv University), built as **one self-contained offline HTML deck**: `dist/lecture.html`, 38 numbered slides plus a References backup. [Talk 1](https://github.com/matfain/Attention-Is-All-You-Need-Lecture) presented the paper itself; this talk follows its impact through later work.

- **Theme:** *anything can be a token.* The Transformer block doesn't care what its tokens are, and field after field adopted it by answering "what is a token here?". Every paper slide is read through **tokenize → position → objective**.
- **Story:** one coherent history, one thing leading to another: language → vision → audio, time series and tables → multimodal models → frontiers (images, robots, proteins) → summary.
- **Accuracy matters most.** Claims about each paper must match the paper. Results come from the papers; visuals use synthetic teaching values.

## Sources of truth
- `docs/lecture-content.md`: **content**. What every slide shows, every number and its source, notes on the harder slides, the citation tree, the decisions to keep, links to all papers.
- `docs/design.md`: **design**. Colour roles, typography, layout, the "no bullets" pattern, the template and the citation tree.
- `docs/framework.md`: **engine**. Slide API, builds, components, build pipeline, review harness, gotchas.
- The papers themselves (linked in the content doc). Check claims against them, not memory.

## Working rules
- **Content first.** Never change, add or reorder content or numbers without the user's OK: propose instead. When a change is approved, update `docs/lecture-content.md` (and `design.md` / `framework.md` if relevant) in the same round, so the docs always describe the final state.
- When the user asks a conceptual question or says "let's discuss" / "don't edit yet": answer or give options with a recommendation, and don't edit.
- Work in small rounds: build, screenshot the slides you touched, check them, report. Run the full review in bigger batches, or when asked.
- Before redesigning a slide, copy it to `src/slides/_backup/` (gitignored) and delete the copy when the user approves.
- Refer to slides by footer number plus ID: "S12 (s-vit)".
- Writing (docs, slide text): plain and concise, no slogans, no promotional phrasing.

## Commands
- `npm install`: dependencies + Playwright's headless Chromium.
- `npm run build`: `build/build.js` → `dist/lecture.html` (inlines CSS, JS, data, media, base64 fonts; pre-renders KaTeX).
- `npm run review` (optionally `-- <label>` / `-- --firefox`): build + `test/review.mjs` → screenshots of every slide × build in `review/<label>/` (default `review/latest/`) + `report.txt`. Checks reversibility, click and footer navigation, Questions tiles, text ≥ 20 px, wrapped titles, slide IDs in slide text, console errors, network requests, reduced motion. The checks don't cover layout, so look at the screenshots too.
- `npm run gifs` (optionally `-- <names>`): build + `scripts/make-gifs.mjs` → README media in `assets/readme/`.
- One-off screenshot scripts go in `test/_*.mjs` (gitignored) and are deleted afterwards.

## Layout
```
docs/                      lecture-content.md (content), design.md, framework.md
src/index.html             shell (CSP: default-src 'none' → no network)
src/engine/deck.js         navigation, builds, hash, scaling, footer, Q&A jump, arrowhead fix hook
src/components/            C.* drawing helpers: template.js (strip, block, glyphs), tree.js (citation tree),
                           vision.js (cat picture, position grid, RoPE dial), prior.js (sampling loop),
                           multimodal.js (vector glyphs, step column, chips, speech), util.js, and the base helpers
src/styles/                tokens.css base.css components.css slides.css talk2.css (all slides, prefixed classes)
src/slides/manifest.json   slide order · part0/ (S1–S5) … part6/ (S36–S38 + References)
src/data/                  deck.json (footer parts, totalSlides 38) · tree.json · opening, language, vision, spread,
                           multimodal, frontiers, summary (.json, one per section)
assets/fonts/              inlined by the build · assets/media/ figure crops (→ DATA.media.<camelName>) · assets/readme/ README GIFs
build/ test/ scripts/      build.js · review.mjs · make-gifs.mjs
```

## Slide module API (`Deck.slide({...})`)
`id, part, title (html), cite, builds, numbered, noFooter, hideProgress, cls, render() → html, mount(el) → { update(build), leave(info) }`. Details and an annotated example: `docs/framework.md`.
- `render()` runs on every entry (widgets reset). `update(b)` derives all build state from `b` alone (going back must restore the exact state).
- `data-build="k"` = visible from build k; `data-build-max="k"` = hidden after build k.
- Clicks on `[data-interactive]`, buttons, inputs and the footer never advance the deck.
- Math: `` tex`...` `` / `` texd`...` ``, pre-rendered at build time. No `${}` inside tex``.
- Every number shown on a slide lives in `src/data/*.json` (→ `DATA.<camelName>`).
- Footer citations name the paper first: `cite: 'ViT, Dosovitskiy et al., 2021'`, two papers joined with ` · `; it must fit on one line.

## Conventions
- **"No bullets" pattern** on diagram slides: build 0 = start, then titled stages (`.stage-title` + `.stage-sub`), a framing line and/or a bottom line. Short anchors only, no semicolons on slides, titles on one line.
- Paper slides carry the compact template strip and follow task → tokens → training → use → result.
- Colours have fixed roles (`docs/design.md`). Bold key terms in `--key`.
- Every displayed distribution sums to exactly 1.00 (`C.roundDist`).
- Builds can drive widgets, so the talk runs on the clicker while widgets stay playable.
- Curved arrows: write them as absolute C/Q paths; the engine gives them a straight tail so heads sit on their lines.

## Gotchas
- Reversibility false positives: toggling classes can leave `class=""` or reordered classes. Use `el.hidden` / full `style.cssText`.
- Elements in later builds are `visibility:hidden`, so measuring in `mount()` works.
- Prefix slide-specific CSS classes (`.s-vit-…`): generic names have clashed across slides.
- Thousands of animated SVG elements flicker; draw them on a canvas (S37).
- Shell heredocs: quote the delimiter (`<<'EOF'`) when the text contains backticks.

# Framework

How the deck is built, and how to reuse it for your own deck. It uses plain HTML, CSS, JS and SVG: one engine file, a set of drawing helpers, and one file per slide. There is no front-end framework, and the output is a single offline HTML file.

The engine and the base components come from [talk 1's deck](https://github.com/matfain/Attention-Is-All-You-Need-Lecture). This deck adds the template strip, the citation tree, the vision, multimodal and sampling-loop helpers, and an automatic fix for arrowheads on curves.

- [Architecture](#architecture)
- [A slide, end to end](#a-slide-end-to-end)
- [Builds](#builds)
- [Math](#math)
- [Data and media](#data-and-media)
- [Components](#components)
- [Engine features](#engine-features)
- [The build](#the-build)
- [The review harness](#the-review-harness)
- [Making your own deck](#making-your-own-deck)
- [Gotchas](#gotchas)

## Architecture

```
src/index.html            shell: CSP (no network), placeholders for fonts, CSS, data, JS
src/engine/deck.js        canvas scaling, navigation, builds, URL hash, footer, Q&A jumps, FLIP helper
src/components/*.js       drawing helpers on the global C (chips, matrices, template, tree, dials, …)
src/styles/*.css          tokens.css (design tokens) → base → components → slides → talk2 (this deck's slides)
src/slides/manifest.json  slide order
src/slides/partN/*.js     one file per slide, each calls Deck.slide({...})
src/data/*.json           every number shown on a slide → window.DATA.<camelCaseName>
assets/media/             images (figure crops from the papers) → window.DATA.media.<camelCaseName>
build/build.js            inlines everything into dist/lecture.html, pre-renders KaTeX
test/review.mjs           screenshots + automatic checks (Playwright)
scripts/make-gifs.mjs     README media
```

At runtime the slide modules register themselves, the engine creates one `<section>` per slide on a 1920 × 1080 stage, scales the stage to the window, and renders a slide each time it is entered.

## A slide, end to end

A complete slide with two builds, a formula, numbers from `src/data` and a small interactive control:

```js
/* src/slides/part2/s-example.js: softmax temperature. Build 0: the formula · 1: the bars (T = 0.5)
 * · 2: T = 2 + the bottom line. The builds drive the toggle, which stays clickable (clicks on it
 * never advance the deck). */
(function () {
  const D = DATA.vision.example;                     // src/data/vision.json → "example": {...}
  const bars = (k) => C.weightBars({ x: 60, y: 260, labels: D.labels, weights: D[k] });

  Deck.slide({
    id: 's-example',                                 // stable ID: URL hash, Questions tiles, tests
    part: 3,                                         // footer progress segment
    title: 'Softmax Has a Temperature',
    cite: 'Transformer, Vaswani et al., 2017',       // footer citation, paper first
    builds: 2,                                       // build steps after build 0
    render() {                                       // called on EVERY entry → widgets reset
      return `
        <div class="abs anchor-line" style="left:0;right:0;top:200px;text-align:center">
          ${tex`\alpha_j = \exp(e_j / T) \,/\, \sum_m \exp(e_m / T)`}
        </div>
        <div class="abs" data-build="1" style="left:660px;top:340px">
          ${C.seg('temp', [{ key: 'low', label: 'T = 0.5' }, { key: 'high', label: 'T = 2' }], 'low')}
          <svg class="abs s-ex-bars" width="600" height="300" style="left:0;top:90px">${bars('low')}</svg>
        </div>
        <div class="abs anchor-line" data-build="2" style="left:0;right:0;top:820px;text-align:center">
          lower <b>temperature</b> → sharper weights
        </div>`;
    },
    mount(el) {                                      // after render: wire interactions
      const svg = el.querySelector('.s-ex-bars');
      const show = (k) => { svg.innerHTML = bars(k); };
      const select = C.wireSeg(el, 'temp', show);    // live clicks
      return {
        update(b) {                                  // derive ALL build state from b alone
          const k = b >= 2 ? 'high' : 'low';
          select(k);
          show(k);
        },
      };
    },
  });
})();
```

Then add `"part2/s-example.js"` to `src/slides/manifest.json`, the numbers to `src/data/vision.json`, slide styles (prefixed, `.s-ex-…`) to `src/styles/talk2.css`, and run `npm run build`.

### `Deck.slide({...})` options

| Option | Meaning |
|---|---|
| `id` | stable slide ID (URL hash `#s-rope`, `Deck.jump`, tests) |
| `part` | 1–7, the footer segment it belongs to (`DATA.deck.parts`) |
| `title` | HTML title (centred, auto-shrinks to stay on one line) |
| `cite` | footer citation HTML |
| `builds` | number of build steps after build 0 |
| `thumb` | array of architecture-map block IDs → map thumbnail top-right (not used in this deck) |
| `numbered` | `false` for unnumbered slides (the References backup) |
| `noFooter`, `hideProgress` | footer off entirely / progress bar off (title slide) |
| `cls` | extra class on the slide's `<section>` |
| `render()` | returns the slide's HTML, called on every entry |
| `mount(el)` | optional, returns `{ update(build), leave({ to, dir, instant }) }` |

## Builds

- `data-build="k"`: the element is visible from build `k` on.
- `data-build-max="k"`: the element is hidden after build `k`. Both together give a range (e.g. a visual that is replaced).
- `update(b)` runs after every build change. It must compute the whole build-dependent state from `b` alone, never from the previous state, because the review harness checks that going forward and then backward gives identical DOM.
- Entering a slide forward starts at build 0. Entering it backward shows its final build. Re-entering always re-renders (widgets reset).
- **Builds can drive widgets** (S14's grid mode and chosen patch, S16's token positions, S22's bin slider, S27's labels): `update(b)` sets the widget, so the talk runs on the clicker, and the widget stays playable between clicks.
- **Clicks:** a click on the slide background advances. Clicks on buttons, inputs, the footer and anything with `data-interactive` do not.

## Math

Write `` tex`...` `` (inline) or `` texd`...` `` (display) anywhere in slide or component JS:

```js
`${tex`\text{softmax}\!\left(\frac{QK^\top}{\sqrt{d_k}}\right)V`}`
```

`build/build.js` replaces each one with KaTeX HTML at build time, so the deck ships KaTeX's CSS and fonts but not its JS. There is one restriction: **no `${}` inside a tex literal** (the build fails). For a label that varies, pre-render each variant (`const H = [tex`h_1`, tex`h_2`]`) or put the varying number next to the formula in plain text.

Arrows and symbols in running text (→, ≈, ≤) go through `C.sym('…')`, which swaps in KaTeX glyphs. Never pass KaTeX output through it.

## Data and media

- Every number a slide shows lives in `src/data/*.json`, one file per section: `vision.json` becomes `DATA.vision`. Numbers computed on the slide (softmax probabilities, losses) are computed from values in these files.
- Exact values are stored, and display rounding happens in components. `C.roundDist` rounds a distribution to 2 decimals with the largest remainder, so it still sums to 1.00.
- Notes about provenance ("Table 3", "synthetic") go in `_note` fields next to the numbers.
- `DATA.deck` holds the part labels, section colours, `totalSlides` (shown as "n / 38" in the footer), presenter and email.
- Images in `assets/media/` are inlined as `DATA.media.<camelName>` (`photo-bus.jpg` → `DATA.media.photoBus`).

## Components

All on the global `C`. They return SVG or HTML strings (to embed in `render()`), and some have a small API to update them in place.

| File | Helpers | What they draw |
|---|---|---|
| `util.js` | `C.ov`, `C.icon`, `C.sym`, `C.fmt`, `C.esc`, `C.roundDist`, `C.ramp`, `C.rampInk`, `C.straightenArrows` | positioned HTML over SVG, icons, number formatting, colour ramps, the arrowhead fix (below) |
| `tokenChip.js` | `C.chip`, `C.chipW`, `C.chipHTML` | token chips (SVG / inline HTML) |
| `attentionLines.js` | `C.curve`, `C.attnStyle`, `C.setAttn` | attention lines: width 1 + 9w px, opacity 0.15 + 0.85w |
| `matrix.js` | `C.matrix` | numbers / heatmap matrices with masked cells and row labels |
| `vectorBar.js`, `weightBars.js`, `table.js`, `controls.js` | `C.vbar`, `C.weightBars`, `C.table`, `C.seg` / `C.wireSeg` | shaded vectors, softmax bars, booktabs tables, segmented toggles |
| `architectureMap.js` | `C.archMap`, `C.archMapApi`, `C.archMapVB` | the 2017 paper's Figure 1 as SVG (full or cropped to the encoder block) |
| `template.js` | `C.tplBlock`, `C.tplStrip`, `C.tplAnswer`, `C.dataGlyph`, `C.tokenMark` | the shared block, the compact template strip on paper slides, data-type glyphs |
| `tree.js` | `C.tree`, `C.treeApi`, `C.treeGeom` | the citation tree from `DATA.tree`; `set({ lit, focus })` lights sections; `C.tree({ under })` inserts a layer under the edges |
| `vision.js` | `C.catImg`, `C.catPatch`, `C.gridLines`, `C.posGrid`, `C.posGridPaint`, `C.rampWarm`, `C.ropeDial` | the synthetic cat picture and its patches, the position-grid widget, the warm ramp for positions, the RoPE dial |
| `prior.js` | `C.spark`, `C.miniGraph`, `C.sampleStack`, `C.repeatLoop` | the shared "generator → samples → model" loop (Chronos, TabPFN) |
| `multimodal.js` | `C.mmVec`, `C.mmLock`, `C.mmRight`, `C.mmLegend`, `C.mmChips`, `C.mmBullets`, `C.mmSpeech` | embedding-vector glyphs, the frozen-weights lock, the step column with phase tags, mono token chips, one-line bullets, synthetic speech |

**Shared CSS classes:** `.abs` (absolute position in canvas px), `.anchor-line` (32 px, bold in `--key`), `.caption`, `.muted`, `.stage-title` / `.stage-sub` (the "no bullets" stages, see [`design.md`](design.md)).

## Engine features

- **Navigation:** next: → / Space / PageDown / background click; previous: ← / PageUp; first / last: Home / End; `F` toggles fullscreen. The URL hash keeps your place on reload.
- **Footer:** progress segments from `DATA.deck.parts` (each jumps to the part's first slide), the citation, the slide number.
- **Questions hub:** `Deck.jump(id, b)` (used by the S38 tiles) opens a slide at build `b`, or its final build, and shows "← back to Questions". The button or Esc returns, and any other navigation clears it.
- **Arrowheads on curves:** after every render and build update the engine calls `C.straightenArrows(el)`. Any path with `marker-end` whose last segment is an absolute cubic or quadratic Bézier gets a straight 24 px tail aligned with the head, so the head sits on its line. Arcs are left alone.
- **FLIP transitions and measuring:** `Deck.flip(srcEl, dstEl, ms)` flies a clone from one element's box to another's. `Deck.stageRect(el)` returns an element's box in canvas px.
- **Title fitting:** titles shrink from 54 to 46 px to stay on one line.
- **Reduced motion:** `Deck.reduced`, and the CSS motion tokens drop to 0 ms.
- **Test API:** `window.deck.go(id, build)`, `next()`, `prev()`, `state()`, `list()`.

## The build

`npm run build` (`build/build.js`):

1. reads the CSS files, components, engine and the slides in manifest order,
2. replaces every `tex`/`texd` literal with KaTeX HTML,
3. inlines fonts as base64 woff2 (Atkinson Hyperlegible, JetBrains Mono, KaTeX, plus the "Deck Digits" face),
4. inlines all `src/data/*.json` and `assets/media/*`,
5. fills the placeholders in `src/index.html` and fails if any external `src=`/`href=` remains.

The result, `dist/lecture.html` (about 2 MB), opens by double-click. Its Content-Security-Policy (`default-src 'none'`) makes network access impossible.

## The review harness

`npm run review` builds the deck and runs `test/review.mjs` in headless Chromium, offline:

- screenshots of every slide × every build, plus key widget states → `review/latest/` (or `npm run review -- <label>`),
- checks:
  - build reversibility (forward vs backward DOM),
  - backward entry lands on the final build,
  - widget reset on re-entry,
  - clicks on widgets don't advance and the background does,
  - keyboard navigation, footer navigation, the Questions tiles with back button and Esc,
  - **no text below 20 px**, no wrapped titles, no slide IDs leaking into slide text,
  - no console errors, no network requests, reduced motion honoured, letterboxing at 1366×768 and 1024×768,
- `--firefox` adds a quick Firefox pass.

Problems are listed in `review/latest/report.txt`. The checks don't cover layout (overlaps, crowding, alignment), so the screenshots need to be looked at too.

## Making your own deck

1. Fork the repo, run `npm install`.
2. Keep `src/engine/`, `src/components/`, `src/styles/tokens.css` / `base.css` / `components.css`, `build/` and `test/`.
3. Replace `src/slides/` (and the manifest), `src/data/`, `src/styles/talk2.css` and `assets/media/`.
4. Update `DATA.deck` (part labels, `totalSlides`) and the title in `src/index.html`.
5. Adapt `test/review.mjs`: its widget states and the Questions slide name this deck's slide IDs.
6. Write your own content document (like [`lecture-content.md`](lecture-content.md)) and a `CLAUDE.md` for your coding agent.

## Gotchas

- **Reversibility false positives:** toggling classes can leave `class=""`, reordered class lists or empty `style=""`. Use `el.hidden` / full `style.cssText`, or normalise in the test.
- **Fonts load before init:** the engine waits for the inlined fonts so title fitting and chip widths are measured correctly.
- **Measure in `mount()`:** elements of later builds are `visibility: hidden`, not `display: none`, so they already have layout.
- **Mouse-clicked controls are blurred on pointerup,** so Space and the arrows keep driving the deck.
- **SVG crops via `viewBox` need `overflow: hidden`** to actually clip.
- **CSS name clashes across slides:** prefix slide-specific classes (`.s-vit-…`). A generic name can restyle another slide.
- **Many animated marks:** thousands of SVG elements with their own CSS animations force a full-slide repaint every frame and flicker. S37's citation cloud (~2,700 dots and threads) is drawn on one `<canvas>` animated with `requestAnimationFrame` instead.

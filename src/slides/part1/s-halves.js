/* S7 Two Halves of the Transformer. S2's architecture map, centred, splits into its two halves.
 * Build 0 = the map · 1 the encoder lights up → BERT (2018), full attention mask (left) ·
 * 2 the decoder without its cross-attention lights up → GPT-1 (2018), lower-triangular mask (right) ·
 * 3 both halves lit (the cross-attention that joined them faded) + the bottom line.
 * The masks show only the pattern: indigo = can see, red hatch = hidden. */
(function () {
  const TOK = DATA.language.halves.tokens, n = TOK.length;
  const MAP_H = 640, MAP_TOP = 196, k = MAP_H / C.archMapVB.h, MAP_W = C.archMapVB.w * k, MAP_LEFT = (1920 - MAP_W) / 2;
  const X = (vx) => MAP_LEFT + vx * k, Y = (vy) => MAP_TOP + vy * k;
  const PW = 500, PX = [150, 1920 - 150 - PW], PC = PX.map((x) => x + PW / 2); // panels
  const CELL = 70, MTOP = 424;
  const ENC = ['enc-stack', 'inputs', 'in-embed', 'in-pe'];
  const DEC = ['dec-masked-mha', 'dec-addnorm1', 'dec-ffn', 'dec-addnorm3', 'out-embed', 'out-pe', 'outputs-shifted', 'linear', 'softmax', 'out-probs'];

  const mask = (causal) => C.matrix({
    values: TOK.map(() => TOK.map(() => 0.62)), rows: TOK, cols: TOK, mode: 'heatmap', cell: CELL,
    rowRole: 'src', colRole: 'src', masked: causal ? TOK.map((_, i) => TOK.map((__, j) => j > i)) : null, maskText: '',
  });
  const panel = (i, b, title, sub, caption, causal) => `
    <div class="abs stage-title" data-build="${b}" style="left:${PX[i]}px;width:${PW}px;top:250px;color:var(--text-ink)">${title}</div>
    <div class="abs stage-sub" data-build="${b}" style="left:${PX[i]}px;width:${PW}px;top:316px">${sub}</div>
    <div class="abs s-halves-mask" data-build="${b}" style="left:${PC[i]}px;top:${MTOP}px;transform:translateX(-50%)">${mask(causal)}</div>
    <div class="abs label" data-build="${b}" style="left:${PX[i] - 40}px;width:${PW + 80}px;top:${MTOP + 44 + n * (CELL + 4) + 34}px;text-align:center">${caption}</div>`;

  Deck.slide({
    id: 's-halves',
    part: 2,
    title: 'Two Halves of the Transformer',
    cite: 'GPT-1, Radford et al., 2018 · BERT, Devlin et al., 2019',
    builds: 3,
    render() {
      // arrows from each stack's outer edge to its panel's mask (mask centre ≈ MTOP + 22 + n·(CELL+4)/2)
      const my = MTOP + 48 + (n * (CELL + 4)) / 2;
      const encL = X(95) - 10, decR = X(665) + 10;
      const mL = PC[0] + 168, mR = PC[1] - 216;
      return `
        <div class="abs" style="left:${MAP_LEFT}px;top:${MAP_TOP}px">${C.archMap({ mode: 'full', height: MAP_H, cls: 's-halves-map' })}</div>
        <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">
          <path class="wire" data-build="1" d="${C.curve(encL, Y(470), mL + 20, my, 'h')}" marker-end="url(#arr-ink)"/>
          <path class="wire" data-build="2" d="${C.curve(decR, Y(640), mR - 20, my, 'h')}" marker-end="url(#arr-ink)"/>
        </svg>
        ${panel(0, 1, 'BERT (2018)', 'encoder only', 'every token sees <b>the whole sentence</b>', false)}
        ${panel(1, 2, 'GPT-1 (2018)', 'decoder only', 'each token sees <b>only the past</b>', true)}
        <div class="abs anchor-line" data-build="3" style="left:0;right:0;top:900px;text-align:center">pretrain once on <b>unlabelled text</b>, then reuse for many tasks</div>`;
    },
    mount(el) {
      const svg = el.querySelector('svg.s-halves-map'), map = C.archMapApi(svg);
      const frame = (sel, on) => { const e = svg.querySelector(sel); if (on) e.classList.add('hl'); };
      return {
        update(b) {
          const ids = b === 1 ? ENC : b === 2 ? DEC : b >= 3 ? ENC.concat(DEC) : [];
          map.highlight(ids);
          // the decoder frame and its N× stay lit with the GPT half (its cross-attention block stays faded)
          frame('rect.frame.dec', b >= 2);
          frame('text.nx[data-id="dec-stack"]', b >= 2);
        },
      };
    },
  });
})();

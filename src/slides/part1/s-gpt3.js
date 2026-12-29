/* S9 GPT-3: Next Token at Scale. Compact template strip (subword · learned 1D · next token).
 * Build 0 = the strip + the comparison table, the 2017 base model and GPT-3 side by side ·
 * 1 bars for the 8 GPT-3 sizes on a log axis (from 10M), the 2017 base model as a grey first bar · 2 the bottom line.
 * Numbers: Brown et al. 2020 Table 2.1 (d_ff = 4·d_model, §2.1), Vaswani et al. 2017 Table 3 and §5.1. */
(function () {
  const D = DATA.language.gpt3;
  const LABEL = {
    layers: 'layers', dmodel: tex`d_{\text{model}}`, heads: `heads × ${tex`d_{\text{head}}`}`, dff: tex`d_{\text{ff}}`,
    parameters: 'parameters', 'training data': 'training data',
  };
  // chart: one bar per model on a log axis that starts at 10M (labelled), the 2017 base model first in grey
  const CH = { x: 1130, w: 660, top: 446, bot: 800 }, LO = 7, HI = 11.5, BW = 44, SLOT = 66, GROUP_GAP = 26;
  const yOf = (n) => CH.bot - ((Math.log10(n) - LO) / (HI - LO)) * (CH.bot - CH.top);
  const bx = (i) => CH.x + 18 + (i === 0 ? 0 : SLOT + GROUP_GAP + (i - 1) * SLOT) + (SLOT - BW) / 2; // i = 0: base model, 1–8: GPT-3
  const TICKS = [[1e7, '10M'], [1e8, '100M'], [1e9, '1B'], [1e10, '10B'], [1e11, '100B']];

  const stage = (b, x, w, title, sub) =>
    `<div class="abs stage-title" data-build="${b}" style="left:${x}px;width:${w}px;top:296px">${title}</div>` +
    `<div class="abs stage-sub" data-build="${b}" style="left:${x}px;width:${w}px;top:362px">${sub}</div>`;

  Deck.slide({
    id: 's-gpt3',
    part: 2,
    title: 'GPT-3: Next Token at Scale',
    cite: 'GPT-3, Brown et al., 2020 · Vaswani et al., 2017',
    builds: 2,
    render() {
      const g3 = (html) => ({ html, cls: 's-gpt3-new' });
      const table = C.table({
        cls: 's-gpt3-tab',
        head: ['', 'Transformer base', g3('GPT-3')],
        rows: D.table.map((r) => ({ cells: [{ html: LABEL[r.label], cls: 'lab' }, r.base, g3(r.gpt3)] })),
      });
      let chart = TICKS.map(([v, l]) => `<line class="s-gpt3-grid" x1="${CH.x}" x2="${CH.x + CH.w}" y1="${yOf(v)}" y2="${yOf(v)}"/>` +
        `<text class="s-gpt3-tick" x="${CH.x - 14}" y="${yOf(v)}">${l}</text>`).join('');
      const bars = [{ label: '65M', n: D.baseParams }].concat(D.sizes);
      chart += bars.map((s, i) => {
        const x = bx(i), y = yOf(s.n), cls = i === 0 ? 'base' : i === bars.length - 1 ? 'last' : '';
        return `<path class="s-gpt3-bar ${cls}" d="M${x},${CH.bot} V${y + 5} Q${x},${y} ${x + 5},${y} H${x + BW - 5} Q${x + BW},${y} ${x + BW},${y + 5} V${CH.bot} Z"/>` +
          `<text class="s-gpt3-xl ${cls}" x="${x + BW / 2}" y="${CH.bot + 32}">${s.label}</text>`;
      }).join('');
      chart += `<line class="s-gpt3-axis" x1="${CH.x}" x2="${CH.x + CH.w}" y1="${CH.bot}" y2="${CH.bot}"/>`;
      // group labels under the size labels: the 2017 base model, then a bracket over the eight GPT-3 sizes
      const g1 = bx(1), g2 = bx(8) + BW, gy = CH.bot + 56;
      chart += `<path class="s-gpt3-brace" d="M${g1},${gy} V${gy + 8} H${g2} V${gy}"/>`;
      chart += `<text class="s-gpt3-grp base" x="${bx(0) + BW / 2}" y="${gy + 30}">2017</text><text class="s-gpt3-grp" x="${(g1 + g2) / 2}" y="${gy + 34}">GPT-3</text>`;
      return `
        <div class="abs" style="left:0;right:0;top:158px">${C.tplStrip({ role: 'text', kind: 'text', tok: 'subword', pos: 'learned 1D', obj: 'next token' })}</div>
        ${stage(0, 112, 900, '2017 vs 2020', 'the base model and GPT-3')}
        ${stage(1, 1070, 738, 'Eight Sizes', 'parameters, log scale')}
        <div class="abs" style="left:112px;width:900px;top:446px;display:flex;justify-content:center">${table}</div>
        <svg class="abs" data-build="1" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">${chart}</svg>
        <div class="abs anchor-line" data-build="2" style="left:0;right:0;top:904px;text-align:center">same block, same objective, <b>only bigger</b></div>`;
    },
  });
})();

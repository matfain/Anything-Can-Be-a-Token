/* S24 TabPFN: Learning to Do Inference (optional). Two halves, then the results.
 * Left, pretraining (once, synthetic data only), as a loop (the same visual as Chronos' training data on S22):
 *   0 sample a random causal model (its edges are small random networks, decision trees or thresholds) ·
 *   1 it generates one table (features + a label) · 2 the model learns to predict the held-out labels (a gradient
 *   update), and the loop repeats ~100 million times.
 * Right, a new real table: 3 one forward pass with the weights fixed gives p(y_test | x_test, D_train), the
 *   posterior predictive (the paper's framing).
 * 4 the halves give way to the results (main text): normalized ROC AUC on 29 classification datasets with up to
 *   10,000 samples, TabPFN vs CatBoost (the strongest baseline), with default settings and both tuned for 4 h;
 *   TabPFN's default takes 2.8 s on average. + the bottom line. */
(function () {
  const D = DATA.spread.bayes, P = DATA.spread.tabpfn.pred, R = D.results;
  const MID = 548;
  const GEN = { x: 130, w: 280 }, ST = { x: 488 }, BH = 180, BW = C.tplBlockW(BH), BX = 708;
  const lock = (x, y) => `<g transform="translate(${x - 15},${y - 18})"><path d="M7 14 V9 A8 8 0 0 1 23 9 V14" fill="none" stroke="var(--ink)" stroke-width="3"/>` +
    `<rect x="3" y="14" width="24" height="20" rx="4" fill="var(--ink)"/><circle cx="15" cy="23" r="2.6" fill="var(--paper)"/></g>`;
  const half = (x, w, title, sub, color) => `<div class="abs stage-title" style="left:${x}px;width:${w}px;top:220px;color:${color}">${title}</div>` +
    `<div class="abs stage-sub" style="left:${x}px;width:${w}px;top:286px">${sub}</div>`;
  // results chart
  const RC = { x: 640, base: 790, h: 380, bw: 120, gap: 26, groupGap: 150 };

  Deck.slide({
    id: 's-tabpfn-bayes',
    part: 4,
    title: 'TabPFN: Learning to Do Inference',
    cite: 'TabPFN, Hollmann et al., 2025',
    builds: 4,
    render() {
      const bTop = MID - BH / 2, lx1 = BX + BW * 0.72, lx2 = BX + BW * 0.28;
      const RB = 130, RBW = C.tplBlockW(RB), RBX = 1290;
      const WB = { x: 1500, base: MID + 60, h: 120, bw: 70, gap: 24 };
      const tbl = C.dataGlyph('table', 'spread', 1.5);
      const genBottom = MID + 70;
      const yv = (v) => RC.base - v * RC.h;
      let bars = '', labs = '';
      R.groups.forEach((g, gi) => {
        const gx = RC.x + gi * (2 * RC.bw + RC.gap + RC.groupGap);
        [['catboost', 'CatBoost', 'cb'], ['tabpfn', 'TabPFN', 'tp']].forEach(([k, name, cls], i) => {
          const x = gx + i * (RC.bw + RC.gap), v = g[k];
          bars += `<rect class="s-tb-rbar ${cls}" x="${x}" y="${yv(v)}" width="${RC.bw}" height="${RC.base - yv(v)}" rx="4"/>`;
          labs += `<div class="abs s-tb-rv ${cls}" style="left:${x}px;width:${RC.bw}px;top:${yv(v) - 40}px">${v.toFixed(3)}</div>` +
            `<div class="abs s-tb-rn ${cls}" style="left:${x - 10}px;width:${RC.bw + 20}px;top:${RC.base + 10}px">${name}</div>`;
        });
        labs += `<div class="abs s-tb-rg" style="left:${gx - 20}px;width:${2 * RC.bw + RC.gap + 40}px;top:${RC.base + 46}px">${g.label}</div>`;
      });
      const right = RC.x + 4 * RC.bw + 2 * RC.gap + RC.groupGap;
      return `
        <div data-build-max="3">
          ${half(112, 748, 'Pretraining, Once', 'on <b>synthetic</b> tables only', 'var(--ink)')}
          <div class="abs pl-gen s-tb-gen" style="left:${GEN.x}px;top:${MID - 92}px;width:${GEN.w}px">
            <div class="s-tb-graphs">${[2, 1, 0].map((k) => `<div class="s-tb-g" style="left:${k * 16}px;top:${k * 12}px">${C.miniGraph(k, 1.35)}</div>`).join('')}</div>
            <div class="caption">a random causal model</div></div>
          <div data-build="1">
            <div class="abs" style="left:${ST.x}px;top:${MID - 58}px">${C.sampleStack([tbl, tbl, tbl], 104, 84)}</div>
            <div class="abs caption" style="left:${ST.x - 30}px;width:200px;top:${MID + 62}px;text-align:center">one table</div>
          </div>
          <div data-build="2">
            <div class="abs" style="left:${BX}px;top:${bTop}px">${C.tplBlock(BH, 'thumb')}</div>
            <div class="abs s-icl-pill" style="left:${BX + BW / 2}px;top:${bTop - 96}px;transform:translate(-50%,-50%)">gradient update</div>
            <div class="abs pl-pill s-tb-rep" style="left:${(BX + BW / 2 + GEN.x + GEN.w / 2) / 2}px;top:${MID + 192}px">repeat <b>~${D.datasets}</b> times</div>
          </div>
          <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">
            <path class="wire" data-build="1" d="M${GEN.x + GEN.w + 8},${MID} H${ST.x - 12}" marker-end="url(#arr-ink)"/>
            <g data-build="2"><path class="wire" d="M${ST.x + 146},${MID} H${BX - 12}" marker-end="url(#arr-ink)"/>
              <path class="s-icl-loop" d="M${lx1},${bTop - 6} C${lx1 + 10},${bTop - 84} ${lx2 - 10},${bTop - 84} ${lx2},${bTop - 10}" marker-end="url(#arr-ink)"/>
              <path class="pl-loop" d="M${BX + BW / 2},${bTop + BH + 4} C${BX + BW / 2},${MID + 200} ${GEN.x + GEN.w / 2},${MID + 200} ${GEN.x + GEN.w / 2},${genBottom + 12}" marker-end="url(#arr-ink)"/></g>
            <line class="s-icl-div" data-build="3" x1="900" x2="900" y1="220" y2="820"/>
            <g data-build="3">
              <path class="wire" d="M${1130},${MID} H${RBX - 10}" marker-end="url(#arr-ink)"/>
              <path class="wire" d="M${RBX + RBW + 8},${MID} H${WB.x - 18}" marker-end="url(#arr-ink)"/>
              ${lock(RBX + RBW / 2, MID - RB / 2 - 26)}
              <g class="s-tb-bars">${C.weightBars({ x: WB.x, y: WB.base, labels: ['yes', 'no'], weights: [P[0], 1 - P[0]], h: WB.h, bw: WB.bw, gap: WB.gap, labelFs: 24 })}</g>
            </g>
          </svg>
          <div data-build="3">
            ${half(940, 868, 'A New Table', '<b>one forward pass</b>, weights fixed', 'var(--spread-ink)')}
            <div class="abs" style="left:980px;top:${MID - 50}px">${C.dataGlyph('table', 'spread', 2.4)}</div>
            <div class="abs caption" style="left:930px;width:260px;top:${MID + 70}px;text-align:center">a real table</div>
            <div class="abs" style="left:${RBX}px;top:${MID - RB / 2}px">${C.tplBlock(RB, 'thumb')}</div>
            <div class="abs caption" style="left:${RBX + RBW / 2}px;top:${MID + RB / 2 + 12}px;transform:translateX(-50%);white-space:nowrap">TabPFN</div>
            <div class="abs anchor-line" style="left:1420px;width:340px;top:${MID - 196}px;text-align:center">${tex`p(y_{\text{test}} \mid x_{\text{test}},\, D_{\text{train}})`}</div>
            <div class="abs caption" style="left:1420px;width:340px;top:${MID - 138}px;text-align:center">the posterior predictive</div>
          </div>
        </div>
        <div data-build="4">
          <div class="abs stage-title" style="left:360px;width:1200px;top:200px">Results</div>
          <div class="abs stage-sub" style="left:260px;width:1400px;top:266px">29 classification datasets, up to ${D.maxRows} samples</div>
          <div class="abs caption" style="left:${RC.x - 70}px;top:${RC.base - RC.h - 56}px">normalized ROC AUC ${tex`\uparrow`}</div>
          <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">
            ${[0, 0.25, 0.5, 0.75, 1].map((v) => `<line class="s-tb-grid" x1="${RC.x - 20}" x2="${right + 20}" y1="${yv(v)}" y2="${yv(v)}"/><text class="s-tb-tick" x="${RC.x - 30}" y="${yv(v)}">${v.toFixed(2)}</text>`).join('')}
            ${bars}</svg>
          ${labs}
          <div class="abs s-tb-note" style="left:${right + 50}px;top:${yv(R.groups[1].tabpfn) + 10}px">TabPFN default:<br><b>${D.fast}</b> on average</div>
          <div class="abs anchor-line" style="left:0;right:0;top:930px;text-align:center">a new table needs <b>no training</b>: inference is one forward pass</div>
        </div>`;
    },
  });
})();

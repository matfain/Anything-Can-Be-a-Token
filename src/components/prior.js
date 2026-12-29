/* Shared visuals for "train on samples from a prior" (S22 Chronos' training data, S24 TabPFN's prior):
 * a generator card → a stack of sampled datasets → the model, with a "repeat ×N" loop back to the generator.
 * Small pieces: a sparkline, a mini causal graph, the stack of samples, the repeat loop. */
(function (C) {
  // sparkline of values in [0, 1] (w × h px)
  C.spark = (vals, w, h, cls = '') => {
    const d = vals.map((v, i) => `${i ? 'L' : 'M'}${((i / (vals.length - 1)) * (w - 4) + 2).toFixed(1)},${(h - 3 - v * (h - 6)).toFixed(1)}`).join(' ');
    return `<svg class="pl-spark ${cls}" width="${w}" height="${h}" aria-hidden="true"><path d="${d}"/></svg>`;
  };
  // a small causal graph (variant 0–2), the target node filled
  const GRAPHS = [
    { n: [[10, 30], [50, 10], [50, 50], [92, 30]], e: [[0, 1], [0, 2], [1, 3], [2, 3]] },
    { n: [[10, 12], [10, 48], [52, 30], [92, 12], [92, 48]], e: [[0, 2], [1, 2], [2, 3], [2, 4]] },
    { n: [[10, 30], [46, 30], [80, 12], [80, 48]], e: [[0, 1], [1, 2], [1, 3], [0, 3]] },
  ];
  C.miniGraph = (k, s = 1) => {
    const g = GRAPHS[k % GRAPHS.length], y = g.n.length - 1;
    return `<svg class="pl-graph" width="${104 * s}" height="${60 * s}" viewBox="0 0 104 60" aria-hidden="true">
      ${g.e.map(([a, b]) => `<path d="M${g.n[a][0]},${g.n[a][1]} L${g.n[b][0]},${g.n[b][1]}"/>`).join('')}
      ${g.n.map(([x, yy], i) => `<circle cx="${x}" cy="${yy}" r="7.5" class="${i === y ? 'y' : ''}"/>`).join('')}</svg>`;
  };
  // a fanned stack of sample cards (html items), front card last
  C.sampleStack = (items, w, h) => `<div class="pl-stack" style="width:${w + 2 * 16}px;height:${h + 2 * 16}px">${items.map((it, i) =>
    `<div class="pl-card" style="left:${(items.length - 1 - i) * 16}px;top:${(items.length - 1 - i) * 16}px;width:${w}px;height:${h}px">${it}</div>`).join('')}</div>`;
  // the repeat loop: from (x2, y) back to (x1, y), dipping by `dip`, with a pill label at the bottom
  C.repeatLoop = (x1, x2, y, dip, label) => {
    const xm = (x1 + x2) / 2;
    return `<path class="pl-loop" d="M${x2},${y} C${x2},${y + dip} ${x1},${y + dip} ${x1},${y + 6}" marker-end="url(#arr-ink)"/>` +
      `<foreignObject x="${xm - 210}" y="${y + dip * 0.75 - 18}" width="420" height="40"><div xmlns="http://www.w3.org/1999/xhtml" class="pl-pill">${label}</div></foreignObject>`;
  };
})(window.C);

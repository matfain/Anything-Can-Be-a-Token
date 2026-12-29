/* S14 Where Is Each Patch? Each patch gets a position vector; the heatmap compares them.
 * Left: an 8 × 8 grid of patches. Each cell is labelled with what its position vector encodes (1D: its raster
 * index 0–63, 2D: its (row, col)), and coloured by how similar its position vector is to the chosen patch's
 * (cosine similarity, warm ramp, min–max scaled). Click a patch to choose it, click a mode to switch.
 * Right: the vectors themselves for the chosen patch, its right neighbour and the patch below, so the
 * heatmap can be read from them; then ViT Table 8 as four tiles.
 * Builds: 0 1D sinusoidal over the raster order · 1 2D sinusoidal: [ row half | column half ] ·
 * 2 learned (synthetic: the 2D vectors plus noise, the shape ViT's Fig. 7 shows) · 3 Table 8 + bottom line.
 * The heatmap and the vector bars come from the same synthetic vectors. */
(function () {
  const D = DATA.vision.gridPe, N = D.n, PX = 520, GX = 150, GY = 300;
  // position vectors (12 numbers each)
  const W1 = [0.6, 0.35, 0.2, 0.11, 0.06, 0.03];
  const W2 = [0, 1, 2].map((i) => 1.1 * Math.pow(6, -i / 2));
  const sinus = (p, ws) => ws.flatMap((w) => [Math.sin(w * p), Math.cos(w * p)]);
  const hash = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
  const VEC = {
    d1: (r, c) => sinus(r * N + c, W1),
    d2: (r, c) => [...sinus(r, W2), ...sinus(c, W2)],
    learned: (r, c) => [...sinus(r, W2), ...sinus(c, W2)].map((v, j) => v + 0.45 * (hash(r * N + c, j) - 0.5)),
  };
  const cos = (a, b) => { let d = 0, na = 0, nb = 0; a.forEach((v, i) => { d += v * b[i]; na += v * v; nb += b[i] * b[i]; }); return d / Math.sqrt(na * nb); };
  const MODES = [
    { key: 'd1', label: '1D', title: '1D: One Long Line', sub: 'patches numbered row by row, <b>0 to 63</b>', note: 'the patch <b>below</b> is 8 steps away, so it looks far' },
    { key: 'd2', label: '2D', title: '2D: Row and Column', sub: 'half the vector encodes the <b>row</b>, half the <b>column</b>', note: 'the right neighbour shares the <b>row</b> half, the patch below the <b>column</b> half' },
    { key: 'learned', label: 'Learned', title: 'Learned', sub: 'one free vector per patch, <b>trained with the model</b>', note: 'rows and columns <b>emerge from the data</b>' },
  ];
  const RX = 760, RW = 1808 - 760;
  const BAR = { x: 1010, cell: 34 };
  const ROWS = [['chosen', 0, 0], ['right', 0, 1], ['below', 1, 0]];

  Deck.slide({
    id: 's-grid-pe',
    part: 3,
    title: 'Where Is Each Patch?',
    cite: 'ViT, Dosovitskiy et al., 2021',
    builds: 3,
    render() {
      const tiles = D.table8.map((r, i) => `<div class="s-gp-tile${i ? '' : ' none'}"><div class="s-gp-tile-v">${(100 * r.v).toFixed(1)}</div><div class="s-gp-tile-l">${r.label}</div></div>`).join('');
      const bars = ROWS.map(([name], k) => `<div class="abs s-gp-row" style="left:${RX + 40}px;top:${GY + 210 + k * 62}px">
          <span class="s-gp-rowname">${name}</span><span class="s-gp-rowpos" data-k="${k}"></span>
          <span class="s-gp-bar" data-k="${k}">${'<i></i>'.repeat(12)}</span></div>`).join('');
      return `
        <div class="abs label" style="left:${GX}px;width:${PX}px;top:${GY - 54}px;text-align:center">position similarity to the <b class="s-gp-ring">chosen</b> patch</div>
        <div class="abs" style="left:${GX}px;top:${GY}px">${C.posGrid(N, PX, 's-gp-grid')}</div>
        <div class="abs s-gp-legend" style="left:${GX}px;width:${PX}px;top:${GY + PX + 18}px"><span>less similar</span><i></i><span>more similar</span></div>
        <div class="abs" style="left:${RX}px;width:${RW}px;top:${GY - 6}px;display:flex;justify-content:center">${C.seg('mode', MODES.map((m) => ({ key: m.key, label: m.label })), 'd1')}</div>
        ${MODES.map((m) => `<div class="s-gp-mode" data-mode="${m.key}">
          <div class="abs stage-title" style="left:${RX}px;width:${RW}px;top:${GY + 74}px;color:var(--pos-3)">${m.title}</div>
          <div class="abs stage-sub" style="left:${RX}px;width:${RW}px;top:${GY + 140}px">${m.sub}</div>
          <div class="abs label s-gp-note" style="left:${RX}px;width:${RW}px;top:${GY + 404}px;text-align:center">${m.note}</div></div>`).join('')}
        ${bars}
        <div data-build="3">
          <div class="abs s-gp-tiles" style="left:${RX}px;width:${RW}px;top:${GY + 466}px">${tiles}</div>
          <div class="abs caption" style="left:${RX}px;width:${RW}px;top:${GY + 590}px;text-align:center">ViT-B/16, ImageNet 5-shot accuracy (%) ${tex`\uparrow`}</div>
        </div>
        <div class="abs anchor-line" data-build="3" style="left:0;right:0;top:920px;text-align:center">positions matter, <b>their type barely does</b></div>`;
    },
    mount(el) {
      const grid = el.querySelector('.s-gp-grid'), modes = [...el.querySelectorAll('.s-gp-mode')];
      const cells = [...grid.querySelectorAll('.pg-cell')];
      let mode = 'd1', sel = D.preset;
      const paint = () => {
        const f = VEC[mode], ref = f(...sel);
        C.posGridPaint(grid, sel, (r, c) => cos(f(r, c), ref));
        const sims = cells.map((e) => cos(f(+e.dataset.r, +e.dataset.c), ref)), lo = Math.min(...sims), hi = Math.max(...sims);
        cells.forEach((e, i) => {
          const r = +e.dataset.r, c = +e.dataset.c, dark = (sims[i] - lo) / (hi - lo) > 0.62;
          e.textContent = mode === 'd1' ? r * N + c : `${r},${c}`;
          e.style.color = dark ? '#fff' : 'var(--ink)';
        });
        modes.forEach((m) => { m.hidden = m.dataset.mode !== mode; });
        ROWS.forEach(([, dr, dc], k) => {
          const r = Math.min(N - 1, sel[0] + dr), c = Math.min(N - 1, sel[1] + dc), v = f(r, c);
          el.querySelector(`.s-gp-rowpos[data-k="${k}"]`).textContent = mode === 'd1' ? `${r * N + c}` : `(${r},${c})`;
          const bar = el.querySelector(`.s-gp-bar[data-k="${k}"]`);
          bar.className = 's-gp-bar' + (mode === 'd1' ? '' : ' split');
          [...bar.children].forEach((ci, j) => { ci.style.cssText = `background:${C.rampWarm(Math.max(0, Math.min(1, (v[j] + 1.2) / 2.4)))}`; });
        });
      };
      const setSeg = C.wireSeg(el, 'mode', (k) => { mode = k; paint(); });
      grid.addEventListener('click', (e) => {
        const b = e.target.closest('.pg-cell');
        if (!b) return;
        sel = [+b.dataset.r, +b.dataset.c];
        paint();
      });
      return {
        update(b) {
          mode = MODES[Math.min(b, 2)].key;
          sel = D.preset;
          setSeg(mode);
          paint();
        },
      };
    },
  });
})();

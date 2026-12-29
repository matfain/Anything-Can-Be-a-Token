/* S17 RoPE on a Grid (axial 2D RoPE), continuing S16 in the same form: the grid on the left, the steps on the right,
 * one step per build, every step stays (the newest is marked). q = (x group | y group): the first half of the pairs
 * turns with the patch's column x, the second half with its row y.
 * 0 offset on a grid: q and k with Δx (gold) and Δy (rust); a neighbour is one step, not 8 raster steps (S14) ·
 * 1 two groups: q = (x pairs | y pairs) at the top; worked example: q at column 1, row 2 turns its x pairs by 1·θ, its
 *   y pairs by 2·θ; k at column 4, row 4 by 4·θ and 4·θ ·
 * 2 each group sees one offset: score = Σ_x pairs cos(αᵢ + θᵢΔx) + Σ_y pairs cos(αⱼ + θⱼΔy) ·
 * 3 the grid becomes the score from q to every patch · 4 move q: the pattern moves with it ·
 * 5 results (RoPE-ViT, ViT-B, learned added positions → 2D RoPE): COCO detection 49.4 → 50.8 box AP (Table 1),
 *   ADE20k segmentation 47.7 → 49.0 mIoU (Table 3) ·
 * 6 volumes: a third group turns with z (top row gains a z group); the grid becomes a 3D heatmap, three stacked slices
 *   (z = +1, 0, −1) of the score from the query voxel. Clicking a patch moves k. All angles are synthetic. */
(function () {
  const D = DATA.vision.rope2d, PX = 400, GX = 200, GY = 340;
  const TH = D.theta, AMP = D.amp, PH = { x: D.phaseX, y: D.phaseY };
  const cosd = (d) => Math.cos((d * Math.PI) / 180);
  // score from q (qr, qc) to k (r, c): Σ over the pairs of each group, angle = content angle + θ·(q − k)
  const score = (r, c, [qr, qc]) => TH.reduce((s, t, i) => s + AMP[i] * (cosd(PH.x[i] + t * (qc - c)) + cosd(PH.y[i] + t * (qr - r))), 0);
  const POS = (b) => (b >= 4 ? [D.qMove, [D.qMove[0] + D.k[0] - D.q[0], D.qMove[1] + D.k[1] - D.q[1]]] : [D.q, D.k]);
  const R = D.results.items;
  const LX = 760, LW = 1048, LY = [306, 372, 528, 676, 742, 808, 874];
  const ex = (who, p) => `<div class="s-r2-exr"><span class="who ${who}">${who === 'q' ? tex`q` : tex`k`}</span><span>at ${tex`x`} = <b>${p[1]}</b>, ${tex`y`} = <b>${p[0]}</b></span><span class="ar">${C.sym('→')}</span>` +
    `<span class="g x">x pairs: ${p[1]}θ</span><span class="g y">y pairs: ${p[0]}θ</span></div>`;
  const STEPS = [
    ['offset', `${tex`(\Delta x, \Delta y)`}: a neighbour is <b>one step</b>`],
    ['two groups', ex('q', D.q) + ex('k', D.k)],
    ['one offset each', tex`\text{score} = \underbrace{\textstyle\sum_{x\ \text{pairs}} \cos(\alpha_i + \theta_i\,\Delta x)}_{\Delta x\ \text{only}} \;+\; \underbrace{\textstyle\sum_{y\ \text{pairs}} \cos(\alpha_j + \theta_j\,\Delta y)}_{\Delta y\ \text{only}}`],
    ['every patch', `colour = score from ${tex`q`}`],
    ['move q', 'the pattern <b>moves with it</b>'],
    ['results', R.map((r) => `${r.task === 'Object detection' ? 'detection' : 'segmentation'} <span class="s-r2-num">${r.ape.toFixed(1)} ${C.sym('→')} <b>${r.rope.toFixed(1)}</b></span>`).join('<span class="s-r2-sep">·</span>')],
    ['volumes', `a third group turns with ${tex`z`}`],
  ];
  const grp = (cls, label, a, b) => `<span class="s-r2-grp ${cls}"><span class="s-r2-grp-in">${a}${tex`,`}${b}</span><i>${label}</i></span>`;
  const vector = (z) => `<div class="abs s-r2-vec" ${z ? 'data-build="6"' : 'data-build="1" data-build-max="5"'} style="left:0;right:0;top:150px">${tex`q = (`}
      ${grp('x', 'x pairs: turn with the column', tex`q_1,q_2`, tex`q_3,q_4`)}${tex`\,|\,`}${grp('y', 'y pairs: turn with the row', tex`q_5,q_6`, tex`q_7,q_8`)}
      ${z ? `${tex`\,|\,`}${grp('z', 'z pairs: turn with the depth', tex`q_9,q_{10}`, tex`q_{11},q_{12}`)}` : ''}${tex`)`}</div>`;
  // 3D heatmap: three stacked slices (z = +1, 0, −1) of an n × n volume in perspective; the query voxel in the middle slice;
  // score = x group (Δx) + y group (Δy) + z group (Δz), all synthetic
  const vol3d = () => {
    const V = D.vol, n = V.n, CW = 46, CH = 22, SK = 24, X0 = 210, Y0 = 360, GAP = 150, PZ = D.phaseZ;
    const sc = (c, r, z) => score(r, c, V.q) + TH.reduce((t, th, i) => t + AMP[i] * cosd(PZ[i] + th * (0 - z)), 0);
    const all = []; for (let z = 1; z >= -1; z--) for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) all.push(sc(c, r, z));
    const lo = Math.min(...all), hi = Math.max(...all);
    let s = '';
    [1, 0, -1].forEach((z, si) => {
      const y0 = Y0 + si * GAP;
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        const x = X0 + 60 + c * CW + (n - 1 - r) * SK, y = y0 + r * CH, isQ = z === 0 && r === V.q[0] && c === V.q[1];
        s += `<path d="M${x},${y} h${CW - 3} l${-SK},${CH - 3} h${-(CW - 3)} Z" fill="${C.rampWarm((sc(c, r, z) - lo) / (hi - lo))}"${isQ ? ' class="s-r2-vq"' : ''}/>`;
      }
      s += `<text class="s-r2-zl" x="${X0 + 40}" y="${y0 + n * CH / 2}">z = ${z > 0 ? '+1' : z < 0 ? '−1' : '0'}</text>`;
    });
    return `<svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">${s}</svg>`;
  };

  Deck.slide({
    id: 's-rope-2d',
    part: 3,
    title: 'RoPE on a Grid',
    cite: 'RoFormer, Su et al., 2021 · RoPE-ViT, Heo et al., 2024',
    builds: 6,
    render() {
      const steps = STEPS.map(([t, f], i) => `<div class="abs s-ro-step" data-i="${i}" ${i ? `data-build="${i}"` : ''} style="left:${LX}px;width:${LW}px;top:${LY[i]}px">
          <span class="s-ro-no">${i + 1}</span><div class="s-r2-line${i === 1 || i === 2 ? ' blk' : ''}"><span class="s-r2-t">${t}</span><span class="s-r2-c">${f}</span></div></div>`).join('');
      return `
        ${vector(false)}${vector(true)}
        <div class="abs s-r2-g8" data-build-max="5" style="left:${GX}px;top:${GY}px">${C.posGrid(D.n, PX)}</div>
        <svg class="abs s-r2-over" data-build-max="5" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true"></svg>
        <div class="abs s-gp-legend" data-build="3" data-build-max="5" style="left:${GX - 30}px;width:${PX + 60}px;top:${GY + PX + 18}px;white-space:nowrap"><span>low score</span><i></i><span>high score</span></div>
        <div class="abs" data-build="6">${vol3d()}</div>
        <div class="abs s-ro-div" style="left:${LX - 40}px;top:300px;height:640px"></div>
        ${steps}`;
    },
    mount(el) {
      const over = el.querySelector('.s-r2-over'), grid = el.querySelector('.s-r2-g8 .pg');
      const steps = [...el.querySelectorAll('.s-ro-step')];
      let b = 0, kSel = null;
      const draw = () => {
        const n = D.n, cell = (PX - (n - 1) * 3) / n, step = cell + 3;
        const [q, k0] = POS(b), k = kSel || k0;
        const cells = [...grid.querySelectorAll('.pg-cell')];
        const vals = cells.map((e) => score(+e.dataset.r, +e.dataset.c, q)), lo = Math.min(...vals), hi = Math.max(...vals);
        cells.forEach((e, i) => {
          const r = +e.dataset.r, c = +e.dataset.c, isQ = r === q[0] && c === q[1], isK = r === k[0] && c === k[1];
          const bg = b >= 3 ? C.rampWarm((vals[i] - lo) / (hi - lo)) : 'var(--paper-deep)';
          const mark = 'font-family:KaTeX_Math,serif;font-style:italic;font-size:28px;font-weight:700;';
          e.textContent = isQ ? 'q' : isK ? 'k' : '';
          e.style.cssText = `background:${bg};${isQ ? `box-shadow:0 0 0 4px var(--ink);z-index:2;color:var(--ink);${mark}` : isK ? `box-shadow:0 0 0 4px var(--graphite);z-index:1;color:var(--graphite);${mark}` : ''}`;
        });
        const cx = (c) => GX + c * step + cell / 2, cy = (r) => GY + r * step + cell / 2;
        let s = '';
        if (k[1] !== q[1]) s += `<path class="s-r2-dx" d="M${cx(q[1])},${cy(q[0])} H${cx(k[1]) + (k[1] > q[1] ? -6 : 6)}" marker-end="url(#s-r2-ax)"/>` +
          `<text class="s-r2-dl x" x="${(cx(q[1]) + cx(k[1])) / 2}" y="${cy(q[0]) - 14}">Δx = ${k[1] - q[1]}</text>`;
        if (k[0] !== q[0]) s += `<path class="s-r2-dy" d="M${cx(k[1])},${cy(q[0])} V${cy(k[0]) + (k[0] > q[0] ? -6 : 6)}" marker-end="url(#s-r2-ay)"/>` +
          `<text class="s-r2-dl y" x="${cx(k[1]) + 14}" y="${(cy(q[0]) + cy(k[0])) / 2}">Δy = ${k[0] - q[0]}</text>`;
        over.innerHTML = `<defs><marker id="s-r2-ax" viewBox="0 0 10 10" refX="8.6" refY="5" markerWidth="16" markerHeight="16" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0.8 L9.4,5 L0,9.2 L2.2,5 Z" fill="var(--pos-1)"/></marker>` +
          `<marker id="s-r2-ay" viewBox="0 0 10 10" refX="8.6" refY="5" markerWidth="16" markerHeight="16" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0.8 L9.4,5 L0,9.2 L2.2,5 Z" fill="var(--pos-2)"/></marker></defs>${s}`;
        steps.forEach((st, i) => { st.className = `abs s-ro-step${i === b ? ' cur' : ''}${i > b ? ' build-off' : ''}`; });
      };
      grid.addEventListener('click', (e) => {
        const c = e.target.closest('.pg-cell');
        if (!c) return;
        kSel = [+c.dataset.r, +c.dataset.c];
        draw();
      });
      return { update(bb) { b = bb; kSel = null; draw(); } };
    },
  });
})();

/* Vision helpers (section 2): the synthetic picture (a grey tabby cat in a 160 × 160 box), its patches
 * (the same drawing cropped with a viewBox), patch-grid lines, the position-grid widget used on S14/S17,
 * and a warm heat ramp (positions are warm in this deck, docs/design.md). */
(function (C) {
  const CAT = `
    <rect width="160" height="160" fill="#EFE6D8"/>
    <rect y="128" width="160" height="32" fill="#E2D3BE"/>
    <ellipse cx="80" cy="166" rx="58" ry="40" fill="#8E97A3"/>
    <path d="M36 70 L44 22 L74 52 Z M124 70 L116 22 L86 52 Z" fill="#8E97A3"/>
    <path d="M44 60 L48 34 L66 52 Z M116 60 L112 34 L94 52 Z" fill="#E9B7AE"/>
    <circle cx="80" cy="90" r="50" fill="#9AA3AE"/>
    <path d="M70 44 Q72 56 70 64 M80 41 V62 M90 44 Q88 56 90 64" stroke="#6C7581" stroke-width="5" stroke-linecap="round" fill="none"/>
    <path d="M32 92 H44 M116 92 H128 M34 104 H46 M114 104 H126" stroke="#6C7581" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="62" cy="86" rx="9" ry="11" fill="#D8DE7A"/><ellipse cx="98" cy="86" rx="9" ry="11" fill="#D8DE7A"/>
    <ellipse cx="62" cy="87" rx="3.5" ry="9" fill="#24292F"/><ellipse cx="98" cy="87" rx="3.5" ry="9" fill="#24292F"/>
    <ellipse cx="80" cy="114" rx="22" ry="14" fill="#E4E7EA"/>
    <path d="M73 104 H87 L80 112 Z" fill="#D47C77"/>
    <path d="M80 112 V117 M80 117 Q74 122 69 118 M80 117 Q86 122 91 118" stroke="#24292F" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M60 112 L22 106 M60 117 L22 120 M100 112 L138 106 M100 117 L138 120" stroke="#F7F7F5" stroke-width="1.8" stroke-linecap="round"/>`;
  const S = 160;

  // whole picture, `size` px square
  C.catImg = (size, cls = '') => `<svg class="vis-img ${cls}" width="${size}" height="${size}" viewBox="0 0 ${S} ${S}" style="overflow:hidden" aria-hidden="true">${CAT}</svg>`;
  // patch (r, c) of an n × n grid, drawn at `size` px; extra = svg attrs/style; filter = id of an svg filter or ''
  C.catPatch = (r, c, n, size, extra = '', filter = '') => {
    const s = S / n;
    const art = filter ? `<g filter="url(#${filter})">${CAT}</g>` : CAT;
    return `<svg class="vis-patch" width="${size}" height="${size}" viewBox="${c * s} ${r * s} ${s} ${s}" style="overflow:hidden;display:block" aria-hidden="true" ${extra}>${art}</svg>`;
  };
  // grid lines over a picture of `size` px cut into n × n
  C.gridLines = (n, size, cls = 'vis-gridlines') => {
    let d = '';
    for (let i = 1; i < n; i++) { const p = (i * size) / n; d += `M${p},0 V${size} M0,${p} H${size} `; }
    return `<svg class="${cls}" width="${size}" height="${size}" style="position:absolute;left:0;top:0" aria-hidden="true"><path d="${d}"/><rect x="1" y="1" width="${size - 2}" height="${size - 2}" fill="none"/></svg>`;
  };

  // warm ramp for position heatmaps: paper → --pos-1 → --pos-2 → --pos-3
  const WARM = ['#F4F5F7', '#ECD39A', '#D9A21B', '#C0582E', '#6E3B1E'].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
  C.rampWarm = (w) => {
    w = Math.max(0, Math.min(1, w)) * (WARM.length - 1);
    const i = Math.min(WARM.length - 2, Math.floor(w)), t = w - i;
    return `rgb(${WARM[i].map((a, j) => Math.round(a + (WARM[i + 1][j] - a) * t)).join(',')})`;
  };

  // position grid widget: n × n clickable cells, `px` = total width/height
  C.posGrid = (n, px, cls = '') => {
    const cell = (px - (n - 1) * 3) / n;
    let html = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) html += `<button type="button" class="pg-cell" data-r="${r}" data-c="${c}" aria-label="patch ${r + 1}, ${c + 1}"></button>`;
    return `<div class="pg ${cls}" data-interactive style="grid-template-columns:repeat(${n},${cell}px);grid-auto-rows:${cell}px;width:${px}px">${html}</div>`;
  };
  // paint: f(r, c, sr, sc) → raw value; values are min–max scaled to the ramp; the selected cell gets a ring
  C.posGridPaint = (grid, [sr, sc], f) => {
    const cells = [...grid.querySelectorAll('.pg-cell')];
    const vals = cells.map((e) => f(+e.dataset.r, +e.dataset.c, sr, sc));
    const lo = Math.min(...vals), hi = Math.max(...vals);
    cells.forEach((e, i) => {
      const sel = +e.dataset.r === sr && +e.dataset.c === sc;
      e.style.cssText = `background:${C.rampWarm((vals[i] - lo) / (hi - lo || 1))};${sel ? 'box-shadow:0 0 0 4px var(--ink);z-index:1' : ''}`;
    });
  };
  // RoPE dial: one 2D pair drawn as a query arrow (ink) and a key arrow (graphite) on a circle.
  // o = {cx, cy, r, q, k (degrees, counter-clockwise from +x), ghost: {q, k} | null, arc: bool (angle between),
  //      rot: [from, to] | null (the query's rotation, drawn as a curved arrow), label: svg text above}
  const rad = (d) => (d * Math.PI) / 180;
  C.angNorm = (d) => ((d % 360) + 540) % 360 - 180;
  C.ropeDial = (o) => {
    const P = (deg, r) => [o.cx + r * Math.cos(rad(deg)), o.cy - r * Math.sin(rad(deg))];
    const f = (v) => v.toFixed(1);
    const line = (cls, deg, r, mk) => { const [x, y] = P(deg, r); return `<line class="${cls}" x1="${o.cx}" y1="${o.cy}" x2="${f(x)}" y2="${f(y)}" marker-end="url(#${mk})"/>`; };
    const arc = (a0, a1, r, cls, mk = '') => {
      const [x0, y0] = P(a0, r), [x1, y1] = P(a1, r), sw = C.angNorm(a1 - a0);
      return `<path class="${cls}" d="M${f(x0)},${f(y0)} A${r},${r} 0 0 ${sw > 0 ? 0 : 1} ${f(x1)},${f(y1)}" ${mk ? `marker-end="url(#${mk})"` : ''}/>`;
    };
    const rq = o.r, rk = o.r * 0.82, d = C.angNorm(o.q - o.k);
    let s = `<circle class="rd-circle" cx="${o.cx}" cy="${o.cy}" r="${o.r}"/>` +
      `<line class="rd-axis" x1="${o.cx - o.r - 14}" x2="${o.cx + o.r + 14}" y1="${o.cy}" y2="${o.cy}"/><line class="rd-axis" x1="${o.cx}" x2="${o.cx}" y1="${o.cy - o.r - 14}" y2="${o.cy + o.r + 14}"/>`;
    if (o.ghost) {
      if (o.ghost.k != null) s += line('rd-k ghost', o.ghost.k, rk, 'arr-graphite');
      if (o.ghost.q != null) s += line('rd-q ghost', o.ghost.q, rq, 'arr-graphite');
    }
    if (o.rot && Math.abs(C.angNorm(o.rot[1] - o.rot[0])) > 1) s += arc(o.rot[0], o.rot[1], o.r * 0.55, 'rd-rot', 'arr-ink');
    if (o.rotK && Math.abs(C.angNorm(o.rotK[1] - o.rotK[0])) > 1) s += arc(o.rotK[0], o.rotK[1], o.r * 0.42, 'rd-rot k', 'arr-graphite');
    if (o.rotLab) o.rotLab.forEach(([deg, r, t, cls]) => { const [x, y] = P(deg, o.r * r); s += `<text class="rd-rl ${cls || ''}" x="${f(x)}" y="${f(y)}">${t}</text>`; });
    if (o.arc) {
      s += arc(o.k, o.k + d, o.r * 0.36, 'rd-arc');
      const [ax, ay] = P(o.k + d / 2, o.r * 0.36 + 30);
      s += `<text class="rd-ang" x="${f(ax)}" y="${f(ay)}">${o.arcLabel || `${Math.round(Math.abs(d))}°`}</text>`;
    }
    s += line('rd-k', o.k, rk, 'arr-graphite') + line('rd-q', o.q, rq, 'arr-ink');
    const [qx, qy] = P(o.q, rq + 26), [kx, ky] = P(o.k, rk + 26);
    s += `<text class="rd-lab q" x="${f(qx)}" y="${f(qy)}">q</text><text class="rd-lab k" x="${f(kx)}" y="${f(ky)}">k</text>`;
    if (o.label) s += `<text class="rd-title" x="${o.cx}" y="${o.cy - o.r - 56}">${o.label}</text>`;
    return s;
  };
})(window.C);

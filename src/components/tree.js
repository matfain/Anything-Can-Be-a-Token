/* Citation tree (docs/design.md, Recurring visuals). Data: DATA.tree.
 * C.tree() → HTML for the whole map (year labels, section bands, edges, nodes), in canvas px.
 * C.treeApi(el).set({ lit, focus }) sets every opacity from the state alone (reversible builds):
 *   lit:   array of section keys shown at full strength (the rest faint), e.g. [] = root only;
 *   focus: one section key → section opener view (its papers bright, their parents half, rest faint). */
(function (C) {
  const G = { left: 180, right: 1808, top: 220, bottom: 880, w: 164, h: 64, pad: 8, inner: 8, bandTop: 262 };

  const layout = () => {
    const T = DATA.tree, totalCols = T.bands.reduce((a, b) => a + b.cols, 0);
    const bandW = (b) => 2 * G.pad + b.cols * G.w + (b.cols - 1) * G.inner;
    const used = T.bands.reduce((a, b) => a + bandW(b), 0);
    const gap = (G.right - G.left - used) / (T.bands.length - 1);
    const bands = {}; let x = G.left;
    T.bands.forEach((b) => {
      const cx = Array.from({ length: b.cols }, (_, i) => x + G.pad + G.w / 2 + i * (G.w + G.inner));
      bands[b.sec] = { ...b, x1: x, x2: x + bandW(b), cx };
      x += bandW(b) + gap;
    });
    const rowY = (yr) => G.top + T.rows.indexOf(yr) * ((G.bottom - G.top) / (T.rows.length - 1));
    const P = { [T.root.id]: { ...T.root, sec: 'root', x: 960, y: rowY(T.root.year) } };
    T.nodes.forEach((n) => { P[n.id] = { ...n, x: bands[n.sec].cx[n.col], y: rowY(n.year) }; });
    return { T, bands, P, rowY, totalCols };
  };

  // an edge from parent p to child q; never through another node (side entry, or through the gap under the blocker)
  const edgePath = (a, b, P) => {
    const p = P[a], q = P[b], h = G.h, w = G.w;
    if (Math.abs(p.y - q.y) < 30) {
      const l = p.x < q.x;
      return `M${p.x + (l ? 1 : -1) * w / 2},${p.y} H${q.x - (l ? 1 : -1) * w / 2}`;
    }
    const y1 = p.y + h / 2, y2 = q.y - h / 2, ym = (y1 + y2) / 2;
    const others = Object.entries(P).filter(([id]) => id !== a && id !== b).map(([, n]) => n);
    const blockers = others.filter((n) => Math.abs(n.x - q.x) < w / 2 && n.y > p.y && n.y < q.y);
    if (!blockers.length) return `M${p.x},${y1} C${p.x},${ym} ${q.x},${ym} ${q.x},${y2}`;
    // a node in the child's row between parent and child (or right under the parent) blocks the side entry
    const sideFree = !others.some((n) => Math.abs(n.y - q.y) < 30 && (Math.abs(n.x - p.x) < w / 2 || (n.x - p.x) * (n.x - q.x) < 0));
    if (sideFree) {
      const s = p.x < q.x ? -1 : 1, sx = q.x + s * w / 2;
      return `M${p.x},${y1} C${p.x},${q.y} ${sx + s * 60},${q.y} ${sx},${q.y}`;
    }
    const gy = (Math.max(...blockers.map((n) => n.y + h / 2)) + y2) / 2, ex = q.x + (p.x < q.x ? -1 : 1) * w / 4;
    return `M${p.x},${y1} C${p.x},${gy} ${ex},${gy} ${ex},${y2}`;
  };

  // geometry for slides that draw on top of the tree (S37's citation cloud)
  C.treeGeom = () => ({ ...layout(), G });
  // opts.under: extra HTML placed above the bands and below the edges and nodes
  C.tree = (opts = {}) => {
    const { T, bands, P, rowY } = layout();
    let s = T.rows.map((yr) => `<div class="abs tree-year" style="left:112px;top:${rowY(yr) - 16}px">${yr}</div>`).join('');
    const bottom = rowY(T.rows[T.rows.length - 1]) + G.h / 2 + 14;
    Object.values(bands).forEach((b) => {
      s += `<div class="abs tree-band" data-sec="${b.sec}" style="left:${b.x1}px;width:${b.x2 - b.x1}px;top:${G.bandTop}px;height:${bottom - G.bandTop}px;background:color-mix(in srgb,var(--${b.sec}) 7%,var(--paper))"></div>` +
        `<div class="abs tree-band-label" data-sec="${b.sec}" style="left:${b.x1 - 20}px;width:${b.x2 - b.x1 + 40}px;top:${bottom + 8}px;color:var(--${b.sec}-ink)">${b.label}</div>`;
    });
    s += opts.under || '';
    s += `<svg class="abs tree-edges" width="1920" height="1080" style="left:0;top:0" aria-hidden="true">${T.edges.map(([a, b]) =>
      `<path class="tree-edge" data-from="${a}" data-to="${b}" data-sec="${P[b].sec}" d="${edgePath(a, b, P)}" style="stroke:var(--${P[b].sec})"/>`).join('')}</svg>`;
    Object.values(P).forEach((n) => {
      const root = n.sec === 'root';
      s += `<div class="abs tree-node${root ? ' root' : ''}" data-node="${n.id}" data-sec="${n.sec}" style="left:${n.x - G.w / 2}px;top:${n.y - G.h / 2}px;width:${G.w}px;height:${G.h}px;` +
        (root ? '' : `border-color:var(--${n.sec});background:var(--${n.sec}-tint)`) + `">` +
        `<span class="tree-name"${root ? '' : ` style="color:var(--${n.sec}-ink)"`}>${C.esc(n.name)}</span><span class="tree-author">${C.esc(n.author)}</span></div>`;
    });
    return `<div class="tree">${s}</div>`;
  };

  C.treeApi = (el) => {
    const T = DATA.tree;
    const secOf = Object.fromEntries(T.nodes.map((n) => [n.id, n.sec]).concat([[T.root.id, 'root']]));
    return {
      set({ lit = [], focus = null } = {}) {
        const on = new Set(lit);
        const parents = new Set(T.edges.filter(([, b]) => secOf[b] === focus).map(([a]) => a));
        el.querySelectorAll('.tree-node').forEach((n) => {
          const id = n.dataset.node, sec = n.dataset.sec;
          let o = 1;
          if (sec !== 'root') o = focus ? (sec === focus ? 1 : parents.has(id) ? 0.55 : 0.2) : (on.has(sec) ? 1 : 0.15);
          n.style.opacity = String(o);
        });
        el.querySelectorAll('.tree-edge').forEach((p) => {
          const strong = focus ? p.dataset.sec === focus : on.has(p.dataset.sec);
          p.style.opacity = strong ? '1' : '0.12';
          p.style.strokeWidth = focus && strong ? '4' : '3';
        });
        el.querySelectorAll('.tree-band, .tree-band-label').forEach((b) => {
          const strong = focus ? b.dataset.sec === focus : on.has(b.dataset.sec);
          b.style.opacity = strong ? '1' : '0.3';
        });
      },
    };
  };
})(window.C);

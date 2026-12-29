/* S37 The Full Map. 0 the citation tree, every branch lit · 1 the citation cloud: one grey dot per 100 works that
 * cite the Transformer (OpenAlex counts by year, 2017–2025), placed at random in its year's row (2019, which has no
 * paper on the tree, sits between 2018 and 2020, unlabelled), each joined to the root by a faint thread; the
 * dots appear row by row; a tile with the total and the dot key · 2 well-known papers the talk skipped, as faint
 * named nodes (DATA.summary.ghosts). The curated tree stays on top at full strength. Data: DATA.summary.
 * The cloud (~1,300 dots + threads) is drawn on one canvas, animated with requestAnimationFrame: animating that many
 * SVG elements one by one made the browser repaint the whole slide every frame, which flickered. */
(function () {
  const CI = DATA.summary.citations, GH = DATA.summary.ghosts.nodes;
  const ROOT = [960, 252], R = 3.4;
  const gw = (g) => Math.round(g.name.length * 12.5 + 30); // ghost pill width (21 px bold)

  // dot positions, grouped by year (seeded, so the same on every entry)
  const layout = () => {
    const { P, rowY, G } = C.treeGeom();
    const yc = (yr) => (yr === 2019 ? (rowY(2018) + rowY(2020)) / 2 : rowY(yr));
    const half = (yr) => (yr === 2019 || yr === 2018 ? 16 : 34);
    const ghostY = (g) => rowY(g.year);
    const boxes = Object.values(P).map((n) => [n.x - G.w / 2 - 6, n.y - G.h / 2 - 6, n.x + G.w / 2 + 6, n.y + G.h / 2 + 6])
      .concat(GH.map((g) => [g.x - gw(g) / 2 - 6, ghostY(g) - 26, g.x + gw(g) / 2 + 6, ghostY(g) + 26]));
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const years = Object.keys(CI.byYear).map(Number);
    const groups = [];
    years.forEach((yr, yi) => {
      const pts = [];
      const n = Math.floor(CI.byYear[yr] / CI.perDot); // one dot per full 100 (2017: 73 → none)
      for (let k = 0, tries = 0; k < n && tries < 20000; tries++) {
        const x = 186 + rnd() * (1808 - 192), y = yc(yr) + (rnd() * 2 - 1) * half(yr);
        if (boxes.some(([a, b, c, d]) => x > a && x < c && y > b && y < d)) continue;
        pts.push([x, y]);
        k++;
      }
      groups.push({ delay: yi * DELAY, pts });
    });
    return { groups, ghostY };
  };
  const DELAY = 0.22, FADE = 0.5, K = 2; // s between rows, s per fade, canvas pixels per slide pixel
  let L = null;

  const cloud = () => {
    L = L || layout();
    const ghosts = GH.map((g) => `<div class="abs s-tf2-ghost" style="left:${g.x - gw(g) / 2}px;top:${L.ghostY(g) - 20}px;width:${gw(g)}px;--c:var(--${g.sec})">${g.name}</div>`).join('');
    return `<canvas class="abs s-tf2-cloud" width="${1920 * K}" height="${1080 * K}" style="left:0;top:0" aria-hidden="true"></canvas>
      <div class="s-tf2-ghosts">${ghosts}</div>`;
  };
  // t = seconds since the cloud started (Infinity = finished); each row fades in like CSS ease-out
  const paint = (ctx, ink, t) => {
    ctx.setTransform(K, 0, 0, K, 0, 0);
    ctx.clearRect(0, 0, 1920, 1080);
    const a = L.groups.map((g) => { const x = Math.max(0, Math.min(1, (t - g.delay) / FADE)); return 1 - (1 - x) * (1 - x); });
    ctx.strokeStyle = ink; ctx.lineWidth = 1;
    L.groups.forEach((g, i) => {
      if (!a[i]) return;
      ctx.globalAlpha = 0.05 * a[i];
      g.pts.forEach(([x, y]) => { ctx.beginPath(); ctx.moveTo(ROOT[0], ROOT[1]); ctx.lineTo(x, y); ctx.stroke(); });
    });
    ctx.fillStyle = ink;
    L.groups.forEach((g, i) => {
      if (!a[i]) return;
      ctx.globalAlpha = 0.55 * a[i];
      g.pts.forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, R, 0, 2 * Math.PI); ctx.fill(); });
    });
    ctx.globalAlpha = 1;
  };

  Deck.slide({
    id: 's-tree-full',
    part: 7,
    title: 'The Full Map',
    cite: 'full references at the end',
    builds: 2,
    render() {
      return C.tree({ under: cloud() }) + `
        <div class="abs s-tf2-tile" data-build="1" style="left:1290px;top:156px"><b>${CI.total.toLocaleString('en-US')}</b> papers cite the Transformer
          <span class="k"><i></i> = ${CI.perDot} papers · ${CI.source}</span></div>`;
    },
    mount(el) {
      const api = C.treeApi(el), gh = el.querySelector('.s-tf2-ghosts');
      const ctx = el.querySelector('.s-tf2-cloud').getContext('2d');
      const ink = getComputedStyle(el).getPropertyValue('--graphite').trim() || '#5D6678';
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const END = L.groups[L.groups.length - 1].delay + FADE;
      let on = false, raf = 0;
      const stop = () => { cancelAnimationFrame(raf); raf = 0; };
      return {
        update(b) {
          api.set({ lit: ['text', 'image', 'spread', 'joint', 'gen'] });
          gh.className = `s-tf2-ghosts${b >= 2 ? ' on' : ''}`;
          if (b < 1) { stop(); on = false; paint(ctx, ink, -1); return; }
          if (on) return; // already shown (b1 ↔ b2): keep it
          on = true;
          if (reduced) { paint(ctx, ink, Infinity); return; }
          const t0 = performance.now();
          const frame = (now) => { const t = (now - t0) / 1000; paint(ctx, ink, t); raf = t < END ? requestAnimationFrame(frame) : 0; };
          raf = requestAnimationFrame(frame);
        },
        leave() { stop(); },
      };
    },
  });
})();

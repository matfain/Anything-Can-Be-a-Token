/* S13 Data Instead of Built-In Assumptions. Two phases.
 * Phase 1 (builds 0–6), the two mechanisms side by side:
 *   0–2 Convolution: an 8 × 8 picture and a 3 × 3 filter (9 numbers); the window moves to three positions and
 *     each gives one number (the sum of the 9 products) in the feature map, filled in as it goes ·
 *   3 every window → the full feature map · 4 three filters → three feature maps (stacked) ·
 *   5 Attention: one patch of the S12 picture mixes every patch (content-dependent weights), and the outputs,
 *     one mixed vector per patch, form a new map (schematic) · 6 the built-in assumptions of each.
 * Phase 2 (builds 7–8): a redraw of ViT Figure 4 for the pair the text compares (ResNet152x2 vs ViT-L/16, similar
 *   compute): ImageNet 5-shot accuracy against the JFT subset used for pretraining (values read from the plot,
 *   no numbers printed) · 8 the regions where each is ahead + the bottom line (the paper's phrase).
 * Picture, filters and attention weights are synthetic. */
(function () {
  const D = DATA.vision.vitData, K = DATA.vision.conv, F4 = D.fig4;
  // phase 1 geometry
  const IMG = { x: 140, y: 384, cell: 28 }, FIL = { x: 432, y: 432, cell: 38 }, MAP = { x: 650, y: 372, cell: 46 };
  const AG = { x: 1139, y: 390, size: 216, n: 6 }, OUT = { x: 1485, y: 396, cell: 34 };
  const conv = (f) => Array.from({ length: 6 }, (_, r) => Array.from({ length: 6 }, (_, c) =>
    f.reduce((s, row, i) => s + row.reduce((t, w, j) => t + w * K.img[r + i][c + j], 0), 0)));
  const MAPS = K.filters.map(conv), ST = K.steps;
  const range = (m) => { const a = m.flat(); return [Math.min(...a), Math.max(...a)]; };
  // chart (phase 2)
  const CH = { x: 600, w: 760, top: 350, bot: 760 }, Y0 = 40, Y1 = 75;
  const lx = (n) => Math.log10(n), LX0 = lx(F4.sizes[0].n), LX1 = lx(F4.sizes[3].n);
  const xOf = (n) => CH.x + 60 + ((lx(n) - LX0) / (LX1 - LX0)) * (CH.w - 120);
  const yOf = (v) => CH.bot - ((v - Y0) / (Y1 - Y0)) * (CH.bot - CH.top);
  const SUBS = ['a small filter slides over the picture', 'a small filter slides over the picture', 'a small filter slides over the picture',
    'every window gives one number: a <b>feature map</b>', 'each filter makes its own <b>feature map</b>'];

  const pix = () => {
    let s = '';
    K.img.forEach((row, r) => row.forEach((v, c) => { s += `<rect x="${c * IMG.cell}" y="${r * IMG.cell}" width="${IMG.cell - 2}" height="${IMG.cell - 2}" rx="2" fill="${C.rampInk(0.12 + 0.75 * v)}"/>`; }));
    return `<svg class="abs" width="${8 * IMG.cell}" height="${8 * IMG.cell}" style="left:${IMG.x}px;top:${IMG.y}px;overflow:visible" aria-hidden="true">${s}
      <rect class="s-vd-win" x="-3" y="-3" width="${3 * IMG.cell + 4}" height="${3 * IMG.cell + 4}" rx="5"/></svg>`;
  };
  const filter = (f, k) => `<div class="abs s-vd-fil" ${k ? 'data-build="4"' : ''} style="left:${FIL.x + k * 10}px;top:${FIL.y + k * 10}px;grid-template-columns:repeat(3,${FIL.cell}px);grid-auto-rows:${FIL.cell}px">
      ${f.flat().map((w) => `<span>${C.fmt(w, 0)}</span>`).join('')}</div>`;
  const fmap = (m, k) => {
    let s = '';
    m.forEach((row, r) => row.forEach((v, c) => {
      s += `<rect class="s-vd-mc" data-r="${r}" data-c="${c}" x="${c * MAP.cell}" y="${r * MAP.cell}" width="${MAP.cell - 2}" height="${MAP.cell - 2}" rx="2"/>`;
    }));
    if (!k) s += ST.map(([r, c], i) => `<text class="s-vd-mnum" data-i="${i}" x="${c * MAP.cell + MAP.cell / 2 - 1}" y="${r * MAP.cell + MAP.cell / 2}">${C.fmt(m[r][c], 1)}</text>`).join('') +
      `<rect class="s-vd-cell" x="-3" y="-3" width="${MAP.cell + 4}" height="${MAP.cell + 4}" rx="4"/>`;
    return `<svg class="abs s-vd-map" data-k="${k}" ${k ? 'data-build="4"' : ''} width="${6 * MAP.cell}" height="${6 * MAP.cell}" style="left:${MAP.x + k * 10}px;top:${MAP.y + k * 10}px;overflow:visible" aria-hidden="true">
      <rect x="-6" y="-6" width="${6 * MAP.cell + 10}" height="${6 * MAP.cell + 10}" rx="6" class="s-vd-mapbg"/>${s}</svg>`;
  };
  const attn = () => {
    const cell = AG.size / AG.n, sr = 2, sc = 1, cx = (sc + 0.5) * cell, cy = (sr + 0.5) * cell;
    const face = (r, c) => Math.exp(-(((r - 2.6) ** 2) + ((c - 2.5) ** 2)) / 3); // content: the cat's face draws more weight
    let s = '', o = '';
    for (let r = 0; r < AG.n; r++) for (let c = 0; c < AG.n; c++) {
      if (!(r === sr && c === sc)) s += `<path class="attn indigo" d="M${cx},${cy} L${(c + 0.5) * cell},${(r + 0.5) * cell}" style="${C.attnStyle(0.12 + 0.75 * face(r, c))}"/>`;
      const w = 0.25 + 0.55 * face(r, c) + 0.15 * Math.sin(r * 1.7 + c * 2.3);
      o += `<rect x="${c * OUT.cell}" y="${r * OUT.cell}" width="${OUT.cell - 2}" height="${OUT.cell - 2}" rx="2" fill="${C.ramp(w)}"/>`;
    }
    o += `<rect class="s-vd-cell q" x="${sc * OUT.cell - 3}" y="${sr * OUT.cell - 3}" width="${OUT.cell + 4}" height="${OUT.cell + 4}" rx="4"/>`;
    return `<div class="abs" style="left:${AG.x}px;top:${AG.y}px;width:${AG.size}px;height:${AG.size}px">${C.catImg(AG.size, 's-vd-cat')}${C.gridLines(AG.n, AG.size)}
      <svg class="abs" width="${AG.size}" height="${AG.size}" style="left:0;top:0;overflow:visible" aria-hidden="true">${s}
      <rect class="s-vd-q" x="${sc * cell}" y="${sr * cell}" width="${cell}" height="${cell}" rx="3"/></svg></div>
      <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true"><path class="wire" d="M${AG.x + AG.size + 14},${AG.y + AG.size / 2} H${OUT.x - 16}" marker-end="url(#arr-ink)"/></svg>
      <svg class="abs" width="${6 * OUT.cell}" height="${6 * OUT.cell}" style="left:${OUT.x}px;top:${OUT.y}px;overflow:visible" aria-hidden="true">
        <rect x="-6" y="-6" width="${6 * OUT.cell + 10}" height="${6 * OUT.cell + 10}" rx="6" class="s-vd-mapbg"/>${o}</svg>
      <div class="abs caption" style="left:${AG.x}px;width:${AG.size}px;top:${AG.y + AG.size + 14}px;text-align:center">patches</div>
      <div class="abs caption" style="left:${OUT.x - 40}px;width:${6 * OUT.cell + 80}px;top:${AG.y + AG.size + 14}px;text-align:center">one mixed vector per patch</div>`;
  };
  const card = (x, title, items) => `<div class="abs s-vd-card" style="left:${x}px;top:760px"><div class="s-vd-card-t">${title}</div>${items}</div>`;

  const chart = () => {
    let s = [40, 50, 60, 70].map((v) => `<line class="s-vd-gridl" x1="${CH.x}" x2="${CH.x + CH.w}" y1="${yOf(v)}" y2="${yOf(v)}"/><text class="s-vd-tick" x="${CH.x - 14}" y="${yOf(v)}">${v}</text>`).join('');
    s += `<line class="s-vd-axis" x1="${CH.x}" x2="${CH.x + CH.w}" y1="${CH.bot}" y2="${CH.bot}"/>`;
    const xs = F4.sizes.map((d) => xOf(d.n));
    s += F4.sizes.map((d, i) => `<text class="s-vd-xl" x="${xs[i]}" y="${CH.bot + 32}">${d.label}</text>`).join('');
    // crossing point (linear in log x between the two sizes where the order flips)
    const i = F4.cnn.v.findIndex((v, j) => F4.vit.v[j] > v), d0 = F4.cnn.v[i - 1] - F4.vit.v[i - 1], d1 = F4.cnn.v[i] - F4.vit.v[i];
    const xc = xs[i - 1] + (xs[i] - xs[i - 1]) * (d0 / (d0 - d1));
    const reg = `<g data-build="8"><rect class="s-vd-reg cnn" x="${CH.x}" y="${CH.top}" width="${xc - CH.x}" height="${CH.bot - CH.top}"/>
      <rect class="s-vd-reg vit" x="${xc}" y="${CH.top}" width="${CH.x + CH.w - xc}" height="${CH.bot - CH.top}"/>
      <line class="s-vd-cross" x1="${xc}" x2="${xc}" y1="${CH.top}" y2="${CH.bot}"/></g>`;
    let labs = `<div class="abs s-vd-regl cnn" data-build="8" style="left:${(CH.x + xc) / 2}px;top:${yOf(46)}px">less data:<br><b>the CNN is ahead</b></div>
      <div class="abs s-vd-regl vit" data-build="8" style="left:${(xc + CH.x + CH.w) / 2}px;top:${yOf(46)}px">more data:<br><b>the ViT is ahead</b></div>`;
    [['cnn', 'c'], ['vit', 'v']].forEach(([k, cls]) => {
      const pts = F4[k].v.map((v, j) => [xs[j], yOf(v)]);
      s += `<path class="s-vd-ser ${cls}" d="M${pts.map((p) => p.join(',')).join(' L')}"/>`;
      s += pts.map(([x, y]) => cls === 'c' ? `<rect class="s-vd-pt c" x="${x - 8}" y="${y - 8}" width="16" height="16" rx="2"/>` : `<circle class="s-vd-pt v" cx="${x}" cy="${y}" r="8.5"/>`).join('');
      const [ex, ey] = pts[pts.length - 1];
      labs += `<div class="abs s-vd-name ${cls}" style="left:${ex + 22}px;top:${ey + (cls === 'c' ? 16 : -14)}px">${F4[k].name}</div>`;
    });
    return `<svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">${reg}${s}</svg>${labs}
      <div class="abs caption" style="left:${CH.x - 60}px;top:${CH.top - 50}px">ImageNet 5-shot accuracy (%) ${tex`\uparrow`}</div>
      <div class="abs caption" style="left:${CH.x}px;width:${CH.w}px;top:${CH.bot + 62}px;text-align:center">images used for pretraining (subsets of JFT-300M)</div>`;
  };

  Deck.slide({
    id: 's-vit-data',
    part: 3,
    title: 'Data Instead of Built-In Assumptions',
    cite: 'ViT, Dosovitskiy et al., 2021',
    builds: 8,
    render() {
      return `
        <div data-build-max="6">
          <div class="abs stage-title" style="left:112px;width:788px;top:200px">Convolution</div>
          ${SUBS.map((t, b) => `<div class="abs stage-sub" ${b ? `data-build="${b}"` : ''} ${b < 4 ? `data-build-max="${b}"` : ''} style="left:112px;width:788px;top:266px">${t}</div>`).join('')}
          ${pix()}
          <div class="abs s-vd-op" style="left:${IMG.x + 8 * IMG.cell + 32}px;top:${FIL.y + 58}px">${tex`\ast`}</div>
          ${K.filters.map(filter).reverse().join('')}
          <div class="abs s-vd-op" style="left:${MAP.x - 30}px;top:${FIL.y + 58}px">=</div>
          ${MAPS.map(fmap).reverse().join('')}
          <div class="abs caption" style="left:${IMG.x}px;width:${8 * IMG.cell}px;top:${IMG.y + 8 * IMG.cell + 14}px;text-align:center">picture</div>
          <div class="abs caption" data-build-max="3" style="left:${FIL.x - 30}px;width:${3 * FIL.cell + 60}px;top:${FIL.y + 3 * FIL.cell + 56}px;text-align:center">filter: 9 weights</div>
          <div class="abs caption" data-build="4" style="left:${FIL.x - 30}px;width:${3 * FIL.cell + 60}px;top:${FIL.y + 3 * FIL.cell + 56}px;text-align:center">3 filters</div>
          <div class="abs caption" data-build-max="3" style="left:${MAP.x - 20}px;width:${6 * MAP.cell + 40}px;top:${MAP.y + 6 * MAP.cell + 14}px;text-align:center">feature map</div>
          <div class="abs caption" data-build="4" style="left:${MAP.x - 20}px;width:${6 * MAP.cell + 40}px;top:${MAP.y + 6 * MAP.cell + 24}px;text-align:center">3 feature maps</div>
          <div class="abs label s-vd-eq" style="left:112px;width:788px;top:700px;text-align:center"></div>
          <svg class="abs" data-build="5" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true"><line class="s-vd-div" x1="960" x2="960" y1="200" y2="900"/></svg>
          <div data-build="5">
            <div class="abs stage-title" style="left:1020px;width:788px;top:200px">Attention</div>
            <div class="abs stage-sub" style="left:1020px;width:788px;top:266px">every patch <b>mixes every patch</b></div>
            ${attn()}
            <div class="abs label" style="left:1020px;width:788px;top:700px;text-align:center">weights are <b>computed from the content</b>, not fixed</div>
          </div>
          <div data-build="6">
            ${card(150, 'CNN: built-in assumptions', '<div><b>locality</b>: nearby pixels matter most</div><div><b>smooth changes</b>: one small filter fits everywhere</div><div class="s-vd-card-x">mostly <b>local</b> features</div>')}
            ${card(1060, 'Attention: built-in assumptions', '<div><b>none</b>: everything is learned</div><div>no rule that nearby patches matter more</div><div class="s-vd-card-x"><b>local and global</b> features</div>')}
          </div>
        </div>
        <div data-build="7">
          <div class="abs stage-title" style="left:460px;width:1000px;top:170px">What Wins Depends on the Data</div>
          <div class="abs stage-sub" style="left:310px;width:1300px;top:236px">a CNN and a ViT of similar compute, pretrained on more and more images</div>
          ${chart()}
        </div>
        <div class="abs anchor-line" data-build="8" style="left:0;right:0;top:920px;text-align:center">large-scale training <b>trumps inductive bias</b></div>`;
    },
    mount(el) {
      const win = el.querySelector('.s-vd-win'), eq = el.querySelector('.s-vd-eq');
      const maps = [...el.querySelectorAll('.s-vd-map')].sort((a, b) => +a.dataset.k - +b.dataset.k);
      const nums = [...maps[0].querySelectorAll('.s-vd-mnum')], ring = maps[0].querySelector('.s-vd-cell');
      return {
        update(b) {
          const step = Math.min(b, 2), [wr, wc] = ST[step];
          win.setAttribute('x', wc * IMG.cell - 3); win.setAttribute('y', wr * IMG.cell - 3);
          win.style.cssText = b >= 3 ? 'opacity:0' : '';
          ring.setAttribute('x', wc * MAP.cell - 3); ring.setAttribute('y', wr * MAP.cell - 3);
          ring.style.cssText = b >= 3 ? 'opacity:0' : '';
          const shown = (r, c) => b >= 3 || ST.slice(0, step + 1).some(([sr, sc]) => sr === r && sc === c);
          maps.forEach((m, k) => {
            const [lo, hi] = range(MAPS[k]);
            m.querySelectorAll('.s-vd-mc').forEach((e) => {
              const r = +e.dataset.r, c = +e.dataset.c;
              e.style.cssText = shown(r, c) ? `fill:${C.ramp((MAPS[k][r][c] - lo) / (hi - lo))}` : 'fill:var(--panel);stroke:var(--rule);stroke-width:1.5;stroke-dasharray:3 3';
            });
          });
          const [lo0, hi0] = range(MAPS[0]);
          nums.forEach((t, i) => {
            const [r, c] = ST[i], v = (MAPS[0][r][c] - lo0) / (hi0 - lo0);
            t.style.cssText = i <= step && b < 3 ? `fill:${v > 0.5 ? '#fff' : 'var(--ink)'}` : 'opacity:0';
          });
          eq.innerHTML = b <= 2 ? `the 9 products of window and filter add up to <b>one number: ${C.fmt(MAPS[0][wr][wc], 1)}</b>`
            : C.sym('one window → <b>one number</b> · the <b>same 9 weights</b> at every position');
        },
      };
    },
  });
})();

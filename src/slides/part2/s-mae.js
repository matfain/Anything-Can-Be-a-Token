/* S18 MAE: BERT for Images. Compact strip (patches · 2D sine-cosine · masked patches).
 * A left-to-right pipeline on the S12 picture (4 × 4 patches, 12 of 16 = 75 % masked):
 * 0 the picture · 1 Mask: 75 % of the patches hidden · 2 Encode: the encoder sees only the
 * 4 visible patches · 3 Decode + Reconstruct: mask tokens fill the gaps, a small decoder predicts the hidden
 * pixels (synthetic: the hidden patches drawn blurred) + the bottom line ·
 * 4 real MAE outputs (triplets from MAE Figure 2: masked, reconstruction, original) replace the pipeline ·
 * 5–6 Reuse the encoder (replaces the triplets): two small pipelines, picture → patches → MAE encoder → task head
 *   → output: 5 classification (a linear head → "cat"; ImageNet-1K, ViT-H 87.8 %, abstract) ·
 *   6 object detection (a detection head → a box + class per object; COCO, ViT-L box AP 53.3 vs 49.3 with
 *   supervised pretraining, Table 4). */
(function () {
  const D = DATA.vision.mae, N = D.grid, VIS = new Set(D.visible);
  const CY = 640, IMG = 236, cell = IMG / N;
  const X = { img: 400, vis: 700, enc: 800, tok: 1032, dec: 1110, rec: 1290 };
  const EH = 236, EW = C.tplBlockW(EH), DH = 140, DW = C.tplBlockW(DH);
  const VS = 50, VG = 10, TS = 22, TG = 4;

  const maskedGrid = (blur) => {
    let s = '';
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const i = r * N + c;
      s += `<div class="abs" style="left:${c * cell}px;top:${r * cell}px">${C.catPatch(r, c, N, cell, '', blur && !VIS.has(i) ? 's-mae-blur' : '')}</div>`;
    }
    return s;
  };
  const hatch = () => [...Array(N * N).keys()].filter((i) => !VIS.has(i)).map((i) =>
    `<div class="abs s-mae-hidden" style="left:${(i % N) * cell}px;top:${Math.floor(i / N) * cell}px;width:${cell}px;height:${cell}px"></div>`).join('');
  const stage = (b, x, w, title, sub) =>
    `<div class="abs stage-title" data-build="${b}" data-build-max="3" style="left:${x}px;width:${w}px;top:290px">${title}</div>` +
    `<div class="abs stage-sub" data-build="${b}" data-build-max="3" style="left:${x}px;width:${w}px;top:356px">${sub}</div>`;
  const icon = (k) => ({
    cls: '<path d="M10 12 H23 L31 20 L23 28 H10 Z" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/><circle cx="15" cy="20" r="2.2" fill="#fff"/>',
    det: '<rect x="9" y="11" width="22" height="18" rx="2" fill="none" stroke="#fff" stroke-width="2.4" stroke-dasharray="5 3"/><rect x="9" y="7" width="12" height="6" rx="1.5" fill="#fff"/>',
  })[k];
  // a small network glyph: layers of nodes, every node joined to every node of the next layer
  const net = (layers, outCls = []) => {
    const W = 170, H = 58, gx = W / (layers.length - 1);
    const pos = layers.map((n, l) => Array.from({ length: n }, (_, i) => [l * gx + 8, n === 1 ? H / 2 : 6 + (i * (H - 12)) / (n - 1)]));
    let e = '', v = '';
    pos.slice(0, -1).forEach((A, l) => A.forEach(([x1, y1]) => pos[l + 1].forEach(([x2, y2]) => { e += `M${x1},${y1} L${x2},${y2} `; })));
    pos.forEach((A, l) => A.forEach(([x, y], i) => { v += `<circle class="s-mae-node ${l === pos.length - 1 ? (outCls[i] || 'out') : ''}" cx="${x}" cy="${y}" r="5.5"/>`; }));
    return `<svg width="${W + 16}" height="${H}" aria-hidden="true"><path class="s-mae-edge" d="${e}"/>${v}</svg>`;
  };
  // downstream pipeline row: [title] picture → tokens → MAE encoder → head → output [result]
  const RX = { title: 112, img: 400, tok: 600, enc: 800, head: 950, out: 1236, res: 1450 }, RS = 150;
  const row = (b, cy, k, title, sub, head, out, value, note) => {
    const top = cy - RS / 2, BH = 130, BW = C.tplBlockW(BH);
    const toks = [0, 1, 2, 3, 4].map((i) => `<div class="abs s-mae-mini" style="left:${RX.tok + i * 30}px;top:${cy - 13}px">${C.catPatch(1 + (i % 2), i % 4, N, 22)}</div>`).join('') +
      `<div class="abs s-mae-dots" style="left:${RX.tok + 152}px;top:${cy - 16}px">…</div>`;
    const a = (x1, x2) => `<path class="wire" d="M${x1},${cy} H${x2}" marker-end="url(#arr-ink)"/>`;
    return `<div data-build="${b}">
      <div class="abs s-mae-rowt" style="left:${RX.title}px;top:${cy}px">
        <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="var(--image)"/>${icon(k)}</svg>
        <div><div class="s-mae-rowt-t">${title}</div><div class="s-mae-rowt-s">${sub}</div></div></div>
      <div class="abs s-mae-img" style="left:${RX.img}px;top:${top}px;width:${RS}px;height:${RS}px">${C.catImg(RS)}${C.gridLines(N, RS)}</div>
      ${toks}
      <div class="abs" style="left:${RX.enc}px;top:${cy - BH / 2}px">${C.tplBlock(BH, 'thumb')}</div>
      <div class="abs caption" style="left:${RX.enc + BW / 2}px;top:${cy + BH / 2 + 6}px;transform:translateX(-50%);white-space:nowrap">MAE encoder</div>
      <div class="abs s-mae-head" style="left:${RX.head}px;top:${cy - 64}px">${head}</div>
      ${out}
      <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">
        ${a(RX.img + RS + 8, RX.tok - 12)}${a(RX.tok + 186, RX.enc - 10)}${a(RX.enc + BW + 8, RX.head - 10)}${a(RX.head + 236, RX.out - 12)}</svg>
      <div class="abs s-mae-res" style="left:${RX.res}px;top:${cy}px"><div class="s-mae-res-v">${value}</div><div class="s-mae-res-s">${note}</div></div>
    </div>`;
  };

  Deck.slide({
    id: 's-mae',
    part: 3,
    title: 'MAE: BERT for Images',
    cite: 'MAE, He et al., 2022',
    builds: 6,
    render() {
      const visY = (k) => CY - (4 * VS + 3 * VG) / 2 + k * (VS + VG);
      const tokY = (i) => CY - (N * N * (TS + TG) - TG) / 2 + i * (TS + TG);
      const vis = D.visible.map((i, k) => `<div class="abs s-mae-vis" style="left:${X.vis}px;top:${visY(k)}px">${C.catPatch(Math.floor(i / N), i % N, N, VS - 4)}</div>`).join('');
      const toks = [...Array(N * N).keys()].map((i) => `<div class="abs s-mae-tok${VIS.has(i) ? ' enc' : ''}" style="left:${X.tok}px;top:${tokY(i)}px;width:${TS}px;height:${TS}px"></div>`).join('');
      const w = (d, b) => `<path class="wire" d="${d}" marker-end="url(#arr-ink)" data-build="${b}"/>`;
      const encR = X.enc + EW, decR = X.dec + DW;
      const triplets = D.triplets.map((k) => `<div class="s-mae-trip"><img src="${DATA.media[k]}" alt="MAE example: masked, reconstruction, original">
          <div class="s-mae-trip-l"><span>masked</span><span>MAE</span><span>original</span></div></div>`).join('');
      return `
        <div class="abs" style="left:0;right:0;top:158px">${C.tplStrip({ role: 'image', kind: 'image', tok: 'patches', pos: '2D sine-cosine', obj: 'masked patches' })}</div>
        <svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="s-mae-blur"><feGaussianBlur stdDeviation="5"/></filter></svg>
        <div data-build-max="3">
          ${stage(1, X.img - 40, IMG + 80, 'Mask', 'hide 75%')}
          ${stage(2, X.vis - 20, encR - X.vis + 40, 'Encode', 'visible 25% only')}
          ${stage(3, X.tok - 40, decR - X.tok + 80, 'Decode', '+ mask tokens')}
          ${stage(3, X.rec - 20, IMG + 40, 'Reconstruct', 'the hidden pixels')}
          <div class="abs s-mae-img" style="left:${X.img}px;top:${CY - IMG / 2}px;width:${IMG}px;height:${IMG}px">${maskedGrid(false)}${C.gridLines(N, IMG)}<div data-build="1">${hatch()}</div></div>
          <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">
            ${w(`M${X.img + IMG + 8},${CY} H${X.vis - 12}`, 2)}
            ${w(`M${X.vis + VS + 6},${CY} H${X.enc - 10}`, 2)}
            ${w(`M${encR + 8},${CY} H${X.tok - 10}`, 3)}
            ${w(`M${X.tok + TS + 8},${CY} H${X.dec - 10}`, 3)}
            ${w(`M${decR + 8},${CY} H${X.rec - 12}`, 3)}
          </svg>
          <div data-build="2">${vis}
            <div class="abs" style="left:${X.enc}px;top:${CY - EH / 2}px">${C.tplBlock(EH, 'thumb')}</div>
            <div class="abs caption" style="left:${X.enc + EW / 2}px;top:${CY + EH / 2 + 12}px;transform:translateX(-50%);white-space:nowrap">encoder (ViT)</div></div>
          <div data-build="3">${toks}
            <div class="abs" style="left:${X.dec}px;top:${CY - DH / 2}px">${C.tplBlock(DH, 'thumb')}</div>
            <div class="abs caption" style="left:${X.dec + DW / 2}px;top:${CY + DH / 2 + 12}px;transform:translateX(-50%);white-space:nowrap">small decoder</div>
            <div class="abs s-mae-img" style="left:${X.rec}px;top:${CY - IMG / 2}px;width:${IMG}px;height:${IMG}px">${maskedGrid(true)}${C.gridLines(N, IMG)}</div>
            <div class="abs anchor-line" style="left:0;right:0;top:904px;text-align:center">no labels needed: <b>the image is its own target</b></div></div>
        </div>
        <div data-build="4" data-build-max="4">
          <div class="abs stage-title" style="left:360px;width:1200px;top:290px">Real MAE Outputs</div>
          <div class="abs stage-sub" style="left:360px;width:1200px;top:356px">ImageNet validation images, 75% masked</div>
          <div class="abs s-mae-trips" style="left:112px;width:1696px;top:430px">${triplets}</div>
        </div>
        <div data-build="5">
          <div class="abs stage-title" style="left:360px;width:1200px;top:290px">Reuse the Encoder</div>
          <div class="abs stage-sub" style="left:260px;width:1400px;top:356px">pretrained <b>without labels</b>, then fine-tuned with a small task head</div>
        </div>
        ${row(5, 520, 'cls', 'Classification', 'ImageNet', `${net([5, 4])}<div class="s-mae-hb">Linear head</div><div class="s-mae-hs">one score per class</div>`,
          `<div class="abs s-mae-cat" style="left:${RX.out}px;top:${520 - 24}px">cat</div>`,
          `${D.in1k}%`, `top-1 ${tex`\uparrow`}, ViT-Huge, ImageNet-1K only`)}
        ${row(6, 760, 'det', 'Object detection', 'COCO', `${net([5, 4, 6], ['box', 'box', 'box', 'box', 'out', 'out'])}<div class="s-mae-hb">Detection head</div><div class="s-mae-hs">box (4 numbers) + class</div>`,
          `<div class="abs s-mae-img" style="left:${RX.out}px;top:${760 - RS / 2}px;width:${RS}px;height:${RS}px">${C.catImg(RS)}<div class="s-mae-box" style="left:14%;top:24%;width:72%;height:62%"><span>cat</span></div></div>`,
          `${D.coco.mae} <span class="s-mae-vs">vs ${D.coco.supervised}</span>`, `box AP ${tex`\uparrow`}, ViT-Large: MAE vs supervised pretraining`)}
        </div>`;
    },
  });
})();

/* S21 AST: Sound as an Image. Compact strip (spectrogram patches · learned 2D grid · class label).
 * Left to right: 0 a waveform (three barks) · 1 its log-Mel spectrogram: how much of each frequency at each
 * moment · 2 cut into 16×16 patches (grid), laid out as tokens after [CLS] (as in ViT) · 3 the Transformer encoder,
 * initialised from a ViT trained on ImageNet photos (the S12 cat) · 4 one independent score per class from [CLS]
 * (AudioSet is multi-label: AST uses a sigmoid, so scores need not sum to 1) · 5 results (AST abstract) + the ImageNet start (Table 2, full AudioSet mAP 0.366 → 0.459) + the bottom line.
 * The waveform and spectrogram are synthetic and share one envelope; the scores are synthetic. */
(function () {
  const D = DATA.spread.ast;
  const CY = 612;
  const WV = { x: 112, w: 230, h: 150 };
  const SP = { x: 396, w: 320, h: 160 };
  const NT = 192, NF = 96, P = 16; // spectrogram cells (time × mel bins), patch size in cells → 12 × 6 patches
  const TK = { x: 790, s: 34, gap: 6, rows: 2, per: 7 };
  const BH = 200, BW = C.tplBlockW(BH), BX = 1238;
    const WB = { x: 1510, base: CY + 70, h: 140, bw: 64, gap: 30 };
  const BARKS = [[26, 1.0], [86, 0.85], [150, 0.95]]; // onset frame, loudness

  // ---- one synthetic log-Mel spectrogram (canvas → data URL), and its loudness envelope for the waveform ----
  const mel = (f) => 2595 * Math.log10(1 + f / 700), M8 = mel(8000), binOfHz = (f) => (mel(f) / M8) * NF;
  const hash = (a, b) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };
  const env = (t) => BARKS.reduce((m, [t0, a]) => Math.max(m, t >= t0 - 1 ? a * Math.exp(-Math.max(0, t - t0) / 15) * (t < t0 ? 0.5 : 1) : 0), 0);
  const energy = (t, f) => {
    let e = 0.16 + 0.12 * hash(t, f) + 0.1 * Math.exp(-f / 6); // noise floor, a little low-frequency hum
    BARKS.forEach(([t0, a]) => {
      const dt = t - t0;
      if (dt < -1 || dt > 44) return;
      const dec = a * Math.exp(-Math.max(0, dt) / 15);
      if (dt >= -1 && dt <= 3) e += 0.3 * a * (0.6 + 0.4 * hash(f, t0)); // broadband onset
      e += 0.22 * dec * hash(t * 3 + f, f) * Math.exp(-((f - 48) ** 2) / 900); // breathy noise
      const f0 = 560 + 40 * Math.sin(Math.min(dt, 12) / 4) - 5 * Math.max(0, dt); // rise, then fall
      for (let k = 1; k <= 14; k++) {
        const fb = binOfHz(k * f0), form = Math.exp(-(((k * f0) - 1600) ** 2) / (2 * 1300 ** 2));
        e += dec * (0.4 + 0.6 * form) * Math.exp(-((f - fb) ** 2) / 3.2);
      }
    });
    return Math.min(1, e);
  };
  const RAMP = ['#0D3340', '#0E5A70', '#159AC0', '#86D6E8', '#F2FBFD'].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
  const ramp = (w) => {
    w = Math.max(0, Math.min(1, w)) * (RAMP.length - 1);
    const i = Math.min(RAMP.length - 2, Math.floor(w)), u = w - i;
    return RAMP[i].map((a, j) => Math.round(a + (RAMP[i + 1][j] - a) * u));
  };
  const SPEC = (() => {
    const cv = document.createElement('canvas'); cv.width = NT; cv.height = NF;
    const ctx = cv.getContext('2d'), img = ctx.createImageData(NT, NF);
    for (let t = 0; t < NT; t++) for (let f = 0; f < NF; f++) {
      const [r, g, b] = ramp(Math.pow(energy(t, f), 0.8)), o = ((NF - 1 - f) * NT + t) * 4;
      img.data.set([r, g, b, 255], o);
    }
    ctx.putImageData(img, 0, 0);
    return cv.toDataURL('image/png');
  })();
  const sx = SP.w / NT, sy = SP.h / NF;
  // a patch (pc, pr) of the spectrogram as a CSS crop, s px wide (pr = 0 is the lowest frequencies)
  const patch = (pc, pr, s) => {
    const k = s / (P * sx);
    return `<div class="s-ast-patch" style="width:${s}px;height:${P * sy * k}px;background-image:url(${SPEC});background-size:${SP.w * k}px ${SP.h * k}px;background-position:-${pc * P * sx * k}px -${(NF / P - 1 - pr) * P * sy * k}px"></div>`;
  };

  const wave = () => {
    let d = '';
    for (let i = 0; i <= 600; i++) {
      const t = (i / 600) * NT, a = 0.04 + 0.96 * env(t);
      const y = WV.h / 2 - (WV.h / 2 - 6) * a * Math.sin(i * 2.3) * (0.65 + 0.35 * hash(i, 1));
      d += `${i ? 'L' : 'M'}${((i / 600) * WV.w).toFixed(1)},${y.toFixed(1)} `;
    }
    return `<svg width="${WV.w}" height="${WV.h}" aria-hidden="true"><line x1="0" x2="${WV.w}" y1="${WV.h / 2}" y2="${WV.h / 2}" class="s-ast-axis"/><path class="s-ast-wave" d="${d}"/></svg>`;
  };
  const stage = (b, x, w, title, sub) =>
    `<div class="abs stage-title" data-build="${b}" style="left:${x}px;width:${w}px;top:296px">${title}</div>` +
    `<div class="abs stage-sub s-ast-sub" data-build="${b}" style="left:${x - 16}px;width:${w + 32}px;top:362px">${sub}</div>`;
  const tile = (t, hl) => `<div class="s-ast-tile${hl ? ' hl' : ''}"><div class="s-ast-tile-v">${t.v}${t.unit ? ` <span>${t.unit}</span>` : ''}</div>
      <div class="s-ast-tile-l">${t.label}</div><div class="s-ast-tile-s">${t.sub}</div></div>`;

  Deck.slide({
    id: 's-ast',
    part: 4,
    title: 'AST: Sound as an Image',
    cite: 'AST, Gong et al., 2021',
    builds: 5,
    render() {
      const picks = [[[1, 1], [1, 2], [2, 0], [2, 3], [5, 1], [5, 2], [6, 0]], [[6, 2], [9, 1], [9, 2], [9, 3], [10, 0], [10, 2], [11, 1]]];
      const ph = TK.s, rowY = (r) => CY - (TK.rows * (ph + TK.gap) - TK.gap) / 2 + r * (ph + TK.gap);
      const CW = 52, px0 = TK.x + CW + 14;
      const toks = `<div class="abs s-ast-cls" style="left:${TK.x}px;top:${CY - ph / 2}px;width:${CW}px;height:${ph}px">CLS</div>` +
        picks.map((row, r) => row.map(([pc, pr], i) => `<div class="abs s-ast-tok" style="left:${px0 + i * (TK.s + TK.gap)}px;top:${rowY(r)}px">${patch(pc, pr, TK.s)}</div>`).join('') +
          `<div class="abs s-ast-dots" style="left:${px0 + TK.per * (TK.s + TK.gap)}px;top:${rowY(r) - 4}px">…</div>`).join('');
      const tkR = px0 + TK.per * (TK.s + TK.gap) + 24;
      let grid = '';
      for (let i = 1; i < NT / P; i++) grid += `M${i * P * sx},0 V${SP.h} `;
      for (let i = 1; i < NF / P; i++) grid += `M0,${i * P * sy} H${SP.w} `;
      const w = (b, x1, x2) => `<path class="wire" data-build="${b}" d="M${x1},${CY} H${x2}" marker-end="url(#arr-ink)"/>`;
      return `
        <div class="abs" style="left:0;right:0;top:158px">${C.tplStrip({ role: 'spread', kind: 'wave', tok: 'spectrogram patches', pos: 'learned 2D grid', obj: 'class label' })}</div>
        ${stage(0, WV.x, WV.w, 'Waveform', 'three dog barks')}
        ${stage(1, SP.x, SP.w, 'Spectrogram', 'frequency over time')}
        ${stage(2, TK.x - 6, tkR - TK.x + 12, 'Patches', '16×16, as in ViT')}
        ${stage(3, BX - 34, BW + 68, 'Encoder', 'from ImageNet')}
        ${stage(4, WB.x - 20, 3 * WB.bw + 2 * WB.gap + 40, 'Class', 'one score per sound')}
        <div class="abs" style="left:${WV.x}px;top:${CY - WV.h / 2}px">${wave()}</div>
        <div class="abs caption" style="left:${WV.x}px;width:${WV.w}px;top:${CY + WV.h / 2 + 10}px;text-align:center">time ${C.sym('→')}</div>
        <div data-build="1">
          <div class="abs s-ast-spec" style="left:${SP.x}px;top:${CY - SP.h / 2}px;width:${SP.w}px;height:${SP.h}px">
            <img src="${SPEC}" alt="" width="${SP.w}" height="${SP.h}" style="display:block;width:${SP.w}px;height:${SP.h}px">
            <svg class="abs" data-build="2" width="${SP.w}" height="${SP.h}" style="left:0;top:0" aria-hidden="true"><path class="s-ast-grid" d="${grid}"/></svg></div>
          <div class="abs caption" style="left:${SP.x}px;top:${CY - SP.h / 2 - 34}px">frequency ${tex`\uparrow`}</div>
          <div class="abs caption" style="left:${SP.x}px;width:${SP.w}px;top:${CY + SP.h / 2 + 10}px;text-align:right">time ${C.sym('→')}</div>
        </div>
        <div data-build="2">${toks}</div>
        <div data-build="3">
          <div class="abs" style="left:${BX}px;top:${CY - BH / 2}px">${C.tplBlock(BH, 'thumb')}</div>
          <div class="abs s-ast-cat" style="left:${BX + BW / 2 - 28}px;top:${CY - BH / 2 - 96}px">${C.catImg(56)}</div>
          <div class="abs caption" style="left:${BX + BW / 2 + 40}px;top:${CY - BH / 2 - 92}px;width:170px;line-height:1.25">ViT weights,<br>trained on photos</div>
        </div>
        <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">
          ${w(1, WV.x + WV.w + 10, SP.x - 12)}${w(2, SP.x + SP.w + 10, TK.x - 12)}${w(3, tkR + 6, BX - 10)}
          <path class="wire graphite dashed" data-build="3" d="M${BX + BW / 2},${CY - BH / 2 - 32} V${CY - BH / 2 - 6}" marker-end="url(#arr-graphite)"/>
          ${w(4, BX + BW + 8, WB.x - 16)}
          <g data-build="4" class="s-ast-bars">${C.weightBars({ x: WB.x, y: WB.base, labels: D.classes, weights: D.scores, h: WB.h, bw: WB.bw, gap: WB.gap, labelFs: 22, round: false })}</g>
        </svg>
        <div class="abs s-ast-tiles" data-build="5" style="left:112px;width:1696px;top:${CY + 150}px">
          ${D.results.map((t) => tile(t)).join('')}
          ${tile({ v: `${D.imagenet.from} ${C.sym('→')} ${D.imagenet.to}`, unit: 'mAP', label: 'ImageNet start', sub: 'AudioSet, random vs ImageNet init' }, true)}
        </div>
        <div class="abs anchor-line" data-build="5" style="left:0;right:0;top:922px;text-align:center">a model first trained on <b>photos</b> transfers to <b>sound</b></div>`;
    },
  });
})();

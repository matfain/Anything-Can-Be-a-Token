/* S12 ViT: An Image Is Worth 16×16 Words. Compact strip (16×16 patches · learned 1D · class label).
 * The picture becomes a sequence, read bottom-up like the architecture map, with the template's stage
 * names in a column on the right, each appearing with its build:
 * 0 the picture · 1 Tokenize: grid lines, the 16 patches in a row, each flattened and projected to an
 *   embedding vector (purple glyph) · 2 Position: [CLS] prepended (position 0), "+" a learned position
 *   vector per index (warm glyph), numbers 0–16 in raster order · 3 Same Block: talk 1's encoder layer laid
 *   out horizontally (Multi-Head Attention, Add & Norm, Feed Forward, Add & Norm, N×) ·
 * 4 [CLS] attends to every patch (line width = synthetic weight), inside the attention layer + bottom line ·
 * 5 Objective: the [CLS] output → MLP → Softmax → class probabilities (synthetic), one chain left to right, centred over
 *   the encoder block.
 * Vector glyph shades are synthetic. */
(function () {
  const D = DATA.vision.vit, N = D.grid;
  const IMG = { x: 112, size: 190 };
  const X0 = 372, SLOT = 68, TOK = 50;
  const tx = (i) => X0 + i * SLOT; // i = 0: [CLS], 1–16: patches
  const LAST = tx(N * N);
  // rows, bottom-up (y = top of each element)
  const Y = { patch: 818, emb: 762, plus: 738, pos: 708, num: 880 };
  const F = { x1: X0 - 40, x2: LAST + 40, y1: 452, y2: 664 }; // encoder frame
  const L = { an2: [462, 480], ffn: [488, 524], an1: [532, 550], mha: [558, 652] }; // layers [top, bottom]
  // the head reads left to right, centred over the encoder block: [CLS] output → MLP → Softmax → class bars
  const HY = 336, HEAD = { w: 150, h: 44, gap: 66 }, WB = { base: HY + 46, h: 92, bw: 54, gap: 20 };
  const BARW = 4 * WB.bw + 3 * WB.gap, CHAIN = 2 * HEAD.w + 2 * HEAD.gap + BARW, CX = (F.x1 + F.x2) / 2;
  HEAD.mlp = CX - CHAIN / 2; HEAD.soft = HEAD.mlp + HEAD.w + HEAD.gap; WB.x = HEAD.soft + HEAD.w + HEAD.gap;
  const LX = 1546, LW = 1808 - 1546;
  const VW = 12, VC = 4; // vector glyph: 4 cells of 12 px

  const hash = (a, b) => { const x = Math.sin(a * 91.7 + b * 12.3) * 43758.5; return x - Math.floor(x); };
  const vec = (i, kind) => {
    const cells = Array.from({ length: VC }, (_, j) => {
      const v = kind === 'emb' ? hash(i + 1, j + 1) : 0.5 + 0.5 * Math.sin(i * (0.9 / (j + 1)) + j);
      const col = kind === 'emb' ? 'var(--image)' : 'var(--pos-2)';
      return `<span style="width:${VW}px;background:color-mix(in srgb,${col} ${Math.round(15 + 80 * v)}%,var(--paper))"></span>`;
    }).join('');
    return `<span class="s-vit-vec ${kind}">${cells}</span>`;
  };
  const lab = (b, y, title, sub, color) => `<div class="abs s-vit-lab" data-build="${b}" style="left:${LX}px;width:${LW}px;top:${y}px;--c:${color}">
      <div class="s-vit-lab-t">${title}</div><div class="s-vit-lab-s">${C.sym(sub)}</div></div>`;
  const layer = ([t, b], cls, text, extra = '') => `<div class="abs s-vit-layer ${cls}" ${extra} style="left:${F.x1 + 14}px;top:${t}px;width:${F.x2 - F.x1 - 28}px;height:${b - t}px">${text}</div>`;

  Deck.slide({
    id: 's-vit',
    part: 3,
    title: 'ViT: An Image Is Worth 16×16 Words',
    cite: 'ViT, Dosovitskiy et al., 2021',
    builds: 5,
    render() {
      let cols = '', ups = '', lines = '', stub = '';
      for (let i = 0; i <= N * N; i++) {
        const x = tx(i), b1 = i ? 1 : 2;
        cols += i
          ? `<div class="abs s-vit-tok" data-build="1" style="left:${x - TOK / 2}px;top:${Y.patch}px">${C.catPatch(Math.floor((i - 1) / N), (i - 1) % N, N, TOK - 5)}</div>`
          : `<div class="abs s-vit-cls" data-build="2" style="left:${x - TOK / 2}px;top:${Y.patch}px;width:${TOK}px;height:${TOK}px">CLS</div>`;
        cols += `<div class="abs" data-build="${b1}" style="left:${x - (VW * VC) / 2}px;top:${Y.emb}px">${vec(i, 'emb')}</div>`;
        cols += `<div class="abs s-vit-plus" data-build="2" style="left:${x}px;top:${Y.plus + 8}px">+</div>`;
        cols += `<div class="abs" data-build="2" style="left:${x - (VW * VC) / 2}px;top:${Y.pos}px">${vec(i, 'pos')}</div>`;
        cols += `<div class="abs s-vit-num" data-build="2" style="left:${x}px;top:${Y.num}px">${i}</div>`;
        if (i) stub += `<path class="wire" d="M${x},${Y.patch - 4} V${Y.emb + 24}" marker-end="url(#arr-ink)"/>`;
        ups += `<path class="wire" d="M${x},${Y.pos - 4} V${F.y2 + 8}" marker-end="url(#arr-ink)"/>`;
        lines += `<path class="attn indigo" d="${C.curve(tx(0), L.mha[0] + 8, x, L.mha[1] - 4)}" style="${C.attnStyle(D.clsAttn[i] / Math.max(...D.clsAttn))}"/>`;
      }
      return `
        <div class="abs" style="left:0;right:0;top:158px">${C.tplStrip({ role: 'image', kind: 'image', tok: '16×16 patches', pos: 'learned 1D', obj: 'class label' })}</div>
        <div class="abs s-vit-img" style="left:${IMG.x}px;top:${Y.patch + TOK / 2 - IMG.size / 2 - 20}px;width:${IMG.size}px;height:${IMG.size}px">
          ${C.catImg(IMG.size)}<div data-build="1">${C.gridLines(N, IMG.size)}</div></div>
        <div data-build="3">
          <div class="abs s-vit-frame" style="left:${F.x1}px;top:${F.y1}px;width:${F.x2 - F.x1}px;height:${F.y2 - F.y1}px"></div>
          <div class="abs s-vit-nx" style="left:${F.x1 - 12}px;top:${(F.y1 + F.y2) / 2}px">N×</div>
          ${layer(L.an2, 'norm', 'Add &amp; Norm')}${layer(L.ffn, 'ffn', 'Feed Forward')}${layer(L.an1, 'norm', 'Add &amp; Norm')}
          ${layer(L.mha, 'attn', '<span data-build-max="3">Multi-Head Attention</span>')}
        </div>
        <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">
          <path class="wire" data-build="1" data-build-max="1" d="M${IMG.x + IMG.size + 8},${Y.patch + TOK / 2} H${tx(1) - TOK / 2 - 10}" marker-end="url(#arr-ink)"/>
          <g data-build="1">${stub}</g>
          <g data-build="3">${ups}</g>
          <g data-build="4">${lines}</g>
          <g data-build="5">
            <path class="wire" d="M${tx(0)},${F.y1 - 4} V${HY + 14} Q${tx(0)},${HY} ${tx(0) + 14},${HY} H${HEAD.mlp - 10}" marker-end="url(#arr-ink)"/>
            <path class="wire" d="M${HEAD.mlp + HEAD.w + 4},${HY} H${HEAD.soft - 10}" marker-end="url(#arr-ink)"/>
            <path class="wire" d="M${HEAD.soft + HEAD.w + 4},${HY} H${WB.x - 14}" marker-end="url(#arr-ink)"/>
            <g class="s-vit-bars">${C.weightBars({ x: WB.x, y: WB.base, labels: D.classes, weights: D.probs, h: WB.h, bw: WB.bw, gap: WB.gap, labelFs: 26 })}</g>
          </g>
        </svg>
        ${cols}
        <div data-build="5">
          <div class="abs s-vit-hblk" style="left:${HEAD.mlp}px;top:${HY - HEAD.h / 2}px;width:${HEAD.w}px;height:${HEAD.h}px">MLP</div>
          <div class="abs s-vit-hblk" style="left:${HEAD.soft}px;top:${HY - HEAD.h / 2}px;width:${HEAD.w}px;height:${HEAD.h}px">Softmax</div>
          <div class="abs caption" style="left:${tx(0) + 14}px;top:${HY - 40}px">[CLS] output</div>
        </div>
        ${lab(1, Y.emb + 14, 'Tokenize', 'patch → flatten → one vector', 'var(--image-ink)')}
        ${lab(2, Y.pos - 40, 'Position', '+ a learned vector per index', 'var(--pos-3)')}
        ${lab(3, (F.y1 + F.y2) / 2 - 30, 'Same Block', 'encoder layer × N', 'var(--block)')}
        ${lab(5, HY - 30, 'Objective', 'class from [CLS]', 'var(--image-ink)')}
        <div class="abs anchor-line" data-build="4" style="left:0;right:0;top:934px;text-align:center"><b>[CLS]</b> attends to every patch, and its output <b>summarises the image</b></div>`;
    },
  });
})();

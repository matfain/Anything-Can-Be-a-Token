/* S31 DALL·E: Training. Compact strip (subwords + image codes · text 1D, image row + col · next token).
 * The right column names each step with a phase tag (task · tokens · training).
 * 0 TASK: a caption in, an image out ("a tapir made of accordion" → a real Fig. 2a sample).
 * 1 TOKENS, stage 1 (§2.1): an image tokenizer (dVAE) trained on images alone: a photo → encoder → a 32 × 32 grid
 *   of codes (4 × 4 shown, numbers synthetic), each one of 8,192 → decoder → the photo rebuilt; then frozen.
 * 2 TRAINING, stage 2 (§2.2): one (caption, image) pair — the S26 cheetah photo and "a cheetah up close" — becomes
 *   one row: caption tokens, then the image's codes (each image token also gets a row and a column position).
 * 3 TRAINING: a 12B decoder-only Transformer predicts the next token at every position (causal); the targets are
 *   the row shifted by one; the image codes carry the weight (7/8), the text 1/8 (§2.2); 250M pairs + bottom line. */
(function () {
  const D = DATA.frontiers.dalle;
  const arrow = (x1, x2, y) => `<path class="wire" d="M${x1},${y} H${x2 - 12}" marker-end="url(#arr-ink)"/>`;
  const cap = (x, y, t) => `<div class="abs caption s-clip-enc" style="left:${x}px;top:${y}px">${t}</div>`;
  const trap = (x, y, w, h, widen) => {
    const a = widen ? h * 0.22 : 0, b = widen ? 0 : h * 0.22;
    return `<svg class="abs" width="${w}" height="${h}" style="left:${x}px;top:${y}px" aria-hidden="true"><path class="s-da-trap" d="M1,${1 + a} L${w - 1},${1 + b} L${w - 1},${h - 1 - b} L1,${h - 1 - a} Z"/></svg>`;
  };
  const grid = (x, y, c, fs, codes = D.codes) => codes.map((row, r) => row.map((v, k) =>
    `<div class="abs s-da-cell" style="left:${x + k * c}px;top:${y + r * c}px;width:${c - 4}px;height:${c - 4}px;font-size:${fs}px">${v}</div>`).join('')).join('');
  // the training row: 4 caption tokens, 4 image codes, "…" (fixed columns so inputs and targets line up)
  const X0 = 330, CW = 100, ST = 108, ROW = 420, TGT = 680;
  const colX = (k) => X0 + k * ST;
  const IN = [...D.trainCaption.map((t) => [t, 'text']), ...D.codes[0].map((c) => [String(c), 'img']), ['…', 'dots']];
  const OUT = [...D.trainCaption.slice(1).map((t) => [t, 'text']), ...D.codes[0].map((c) => [String(c), 'img']), [String(D.codes[1][0]), 'img'], ['…', 'dots']];
  const cell = (k, [t, kind], y, extra = '') => `<div class="abs s-da-tok ${kind}${extra}" style="left:${colX(k)}px;top:${y - 22}px;width:${CW}px">${t}</div>`;

  Deck.slide({
    id: 's-dalle',
    part: 6,
    title: 'DALL·E: Training',
    cite: 'DALL·E, Ramesh et al., 2021',
    builds: 3,
    render() {
      const TY = 560; // task / tokenizer row centre
      const P = DATA.media[D.trainPhoto];
      return `
        <div class="abs" style="left:0;right:0;top:158px">${C.tplStrip({ role: 'gen', kind: 'pair', tok: 'subwords + image codes', pos: 'text 1D, image row + col', obj: 'next token' })}</div>

        <div data-build-max="0">
          <div class="abs s-mm-seq" style="left:200px;top:${TY - 22}px">${C.mmChips(D.task, 'text')}</div>
          ${cap(400, TY + 34, 'a caption')}
          <div class="abs s-da-q" style="left:690px;top:${TY - 40}px">?</div>
          <img class="abs s-da-out" src="${DATA.media[D.samples[0]]}" alt="" style="left:860px;top:${TY - 120}px;width:240px;height:240px">
          ${cap(980, TY + 130, 'an image')}
          <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">${arrow(634, 690, TY)}${arrow(780, 852, TY)}</svg>
        </div>

        <div data-build="1" data-build-max="1">
          <img class="abs s-clip-photo" src="${P}" alt="" style="left:140px;top:${TY - 90}px;width:180px;height:180px">
          ${cap(230, TY + 100, 'a training image')}
          ${trap(366, TY - 75, 72, 150, false)}
          ${cap(402, TY + 100, 'encoder')}
          ${grid(480, TY - 120, 60, 20)}
          ${cap(598, TY + 128, '32 × 32 codes (4 × 4 shown)')}
          <div class="abs s-da-book" style="left:452px;top:${TY - 236}px;width:292px">${[0, 1, 2, 3, 4, 5, 6].map((i) => C.mmVec('image', 81 + i, { dir: 'v', cell: 12 })).join('')}<span class="s-ast-dots">…</span></div>
          <div class="abs caption s-da-booklab" style="left:398px;width:400px;top:${TY - 276}px">codebook: ${D.vocab} <b>learned</b> vectors</div>
          ${trap(764, TY - 75, 72, 150, true)}
          ${cap(800, TY + 100, 'decoder')}
          <img class="abs s-clip-photo s-da-blur" src="${P}" alt="" style="left:880px;top:${TY - 90}px;width:180px;height:180px">
          ${cap(970, TY + 100, 'rebuilt from the codes')}
          <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">
            ${arrow(328, 366, TY)}${arrow(446, 480, TY)}${arrow(724, 764, TY)}${arrow(844, 880, TY)}
            <path class="s-da-dash" d="M598,${TY - 168} V${TY - 124}"/>
            <path class="s-da-loss" d="M230,${TY + 136} C230,${TY + 236} 970,${TY + 236} 970,${TY + 136}"/>
            <foreignObject x="${600 - 230}" y="${TY + 192}" width="460" height="44"><div xmlns="http://www.w3.org/1999/xhtml" class="pl-pill s-da-losspill">reconstruction loss: rebuilt ≈ original</div></foreignObject></svg>
        </div>

        <div data-build="2">
          <div data-build-max="2">
            <img class="abs s-clip-photo" src="${P}" alt="" style="left:132px;top:${ROW - 75}px;width:150px;height:150px">
            <div class="abs s-da-pair" style="left:102px;width:210px;top:${ROW + 84}px">“a cheetah up close”</div>
            <div class="abs caption" style="left:132px;width:150px;top:${ROW - 112}px;text-align:center">one pair</div>
            <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">${arrow(288, X0 - 2, ROW)}</svg>
          </div>
          ${IN.map((c, k) => cell(k, c, ROW)).join('')}
          <div class="abs caption s-da-brk text" style="left:${colX(0)}px;width:${4 * ST - 8}px;top:${ROW - 74}px">the caption</div>
          <div class="abs caption s-da-brk image" style="left:${colX(4)}px;width:${5 * ST - 8}px;top:${ROW - 74}px">its image codes (${D.imageTokens})</div>
        </div>

        <div data-build="3">
          <div class="abs s-da-band" style="left:${X0 - 12}px;top:${ROW + 50}px;width:${9 * ST + 16}px;height:150px">
            <b>${D.params} decoder</b><span>each position sees only the tokens before it</span></div>
          ${OUT.map((c, k) => cell(k, c, TGT, c[1] === 'text' ? ' faded' : '')).join('')}
          <div class="abs s-da-side" style="left:112px;width:200px;top:${ROW - 18}px">input</div>
          <div class="abs s-da-side" style="left:112px;width:200px;top:${TGT - 18}px">target</div>
          <div class="abs caption s-da-brk2 text" style="left:${colX(0)}px;width:${3 * ST - 8}px;top:${TGT + 34}px">caption</div>
          <div class="abs caption s-da-brk2 image" style="left:${colX(3)}px;width:${6 * ST - 8}px;top:${TGT + 34}px">image codes</div>
          <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">
            ${IN.map((_, k) => `<path class="wire" d="M${colX(k) + CW / 2},${ROW + 24} V${ROW + 48}"/><path class="wire" d="M${colX(k) + CW / 2},${ROW + 202} V${TGT - 26}" marker-end="url(#arr-ink)"/>`).join('')}
          </svg>
        </div>

        ${C.mmRight(0, 0, 'Caption In, Image Out', 'draw what the text says', '', { tag: 'task' })}
        ${C.mmRight(1, 1, 'Step 1: Image Tokenizer', 'an autoencoder with discrete codes',
          C.mmBullets(['image → <b>32 × 32 codes</b>', `a <b>learned</b> codebook of ${D.vocab}`, 'trained to <b>rebuild</b> the image', 'then <b>frozen</b>']), { tag: 'tokens' })}
        ${C.mmRight(2, 2, 'Step 2: One Sequence', 'the caption, then its image',
          C.mmBullets([`<b>${D.pairs}</b> image–caption pairs`, 'codes from the <b>frozen</b> tokenizer', 'image: <b>row + column</b> positions']), { tag: 'training' })}
        ${C.mmRight(3, null, 'Predict the Next Token', 'as GPT, along the whole row',
          C.mmBullets(['the same loss as <b>GPT</b>', 'targets: the <b>image codes</b>', 'the caption is the <b>context</b>']), { tag: 'training' })}
        <div class="abs anchor-line" data-build="3" style="left:0;right:0;top:934px;text-align:center">an image becomes <b>${D.imageTokens} words</b> that follow its caption</div>`;
    },
  });
})();

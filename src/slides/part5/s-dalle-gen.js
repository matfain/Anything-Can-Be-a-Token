/* S32 DALL·E: Drawing From a Caption (inference). Step column with phase tags and anchor bullets.
 * 0 only a caption: the trained decoder and an empty grid of image slots (1,024; 4 × 4 shown) ·
 * 1 the decoder gives a probability for every code (8,192; bars synthetic), one is drawn into slot 1 ·
 * 2 the drawn code joins the context, the next one is drawn into slot 2 · 3 the first row filled ·
 * 4 all 1,024 slots filled · 5 the tokenizer's decoder turns the codes into pixels (a real Fig. 2a sample) ·
 * 6 drawing is random, so every run gives a different image: 512 samples per caption, reranked by CLIP (§2.6;
 *   four real samples, scores synthetic) · 7 RESULT: three more real samples from Fig. 2 + the human evaluation
 *   (Fig. 7, Appendix F): 1,000 MS-COCO captions, one image per model, five people per pair, majority vote;
 *   DALL·E won 90.0 % for realism and 93.3 % for matching the caption vs DF-GAN. */
(function () {
  const D = DATA.frontiers.dalle;
  const RY = 400, DEC = { x: 590, h: 150 }, DW = C.tplBlockW(150), G = { x: 1066, c: 64 }, TR = { w: 160, h: 56 }, IM = { s: 180 };
  const GY = RY - 2 * G.c, GB = GY + 4 * G.c, GC = G.x + 2 * G.c;
  const B = { x: 752, base: RY + 52, h: 110, w: 42, g: 22 };
  const arrow = (x1, x2, y) => `<path class="wire" d="M${x1},${y} H${x2 - 12}" marker-end="url(#arr-ink)"/>`;
  const down = (x, y1, y2) => `<path class="wire" d="M${x},${y1} V${y2 - 12}" marker-end="url(#arr-ink)"/>`;
  const cap = (x, y, t) => `<div class="abs caption s-clip-enc" style="left:${x}px;top:${y}px">${t}</div>`;
  const svg = (inner) => `<svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">${inner}</svg>`;
  const trap = (x, y, w, h) => `<svg class="abs" width="${w}" height="${h}" style="left:${x}px;top:${y}px" aria-hidden="true"><path class="s-da-trap" d="M${w * 0.22},1 H${w - w * 0.22} L${w - 1},${h - 1} H1 Z"/></svg>`;
  const slot = (r, k, v, cls = '') => `<div class="abs s-da-cell${cls}" style="left:${G.x + k * G.c}px;top:${GY + r * G.c}px;width:${G.c - 4}px;height:${G.c - 4}px;font-size:20px">${v}</div>`;
  // next-code probabilities; the drawn code (first bar) goes into slot k of the first row
  const bars = (dist) => {
    const mx = Math.max(...dist.map((d) => d[1]));
    return svg(dist.map(([c, p], i) => { const x = B.x + i * (B.w + B.g), h = (p / mx) * B.h; return `<rect class="s-da-pbar${i ? '' : ' top'}" x="${x}" y="${B.base - h}" width="${B.w}" height="${h}" rx="3"/>` +
        `<text class="s-da-plab" x="${x + B.w / 2}" y="${B.base + 24}">${c}</text>`; }).join('') +
      `<line class="s-zs-base" x1="${B.x - 6}" x2="${B.x + 4 * (B.w + B.g)}" y1="${B.base}" y2="${B.base}"/>` +
      arrow(DEC.x + DW + 8, B.x - 8, RY) + arrow(B.x + 4 * (B.w + B.g) + 4, G.x, RY)) +
      `<div class="abs caption" style="left:${B.x - 20}px;width:${4 * (B.w + B.g) + 30}px;top:${B.base + 36}px;text-align:center">next-code probabilities</div>`;
  };
  // human evaluation: two 100 % bars, DALL·E vs the baseline
  const H = D.human, HB = { x: 400, w: 760, h: 54 };
  const hbar = (y, label, v) => `<div class="abs s-da-hl" style="left:112px;width:270px;top:${y + 12}px">${label}</div>
      <div class="abs s-da-hb" style="left:${HB.x}px;top:${y}px;width:${HB.w}px;height:${HB.h}px">
        <i class="w" style="width:${v}%"><span>DALL·E ${v.toFixed(1)}%</span></i><i class="b" style="width:${100 - v}%"></i></div>
      <div class="abs s-da-hbo" style="left:${HB.x + HB.w + 12}px;top:${y + 12}px">${H.baseline} ${(100 - v).toFixed(1)}%</div>`;

  Deck.slide({
    id: 's-dalle-gen',
    part: 6,
    title: 'DALL·E: Drawing From a Caption',
    cite: 'DALL·E, Ramesh et al., 2021',
    builds: 7,
    render() {
      const empty = D.codes.map((row, r) => row.map((_, k) => slot(r, k, '', ' empty')).join('')).join('');
      const row0 = (n, hl) => D.codes[0].slice(0, n).map((v, k) => slot(0, k, v, k === hl ? ' new' : '')).join('');
      const rest = D.codes.slice(1).map((row, r) => row.map((v, k) => slot(r + 1, k, v)).join('')).join('');
      return `
        <div class="abs" style="left:0;right:0;top:158px">${C.tplStrip({ role: 'gen', kind: 'pair', tok: 'subwords + image codes', pos: 'text 1D, image row + col', obj: 'next token' })}</div>

        <div data-build-max="6">
          <div class="abs s-mm-seq" style="left:112px;top:${RY - 22}px">${C.mmChips(D.task, 'text')}</div>
          <div class="abs" style="left:${DEC.x}px;top:${RY - DEC.h / 2}px">${C.tplBlock(DEC.h, 'thumb')}</div>
          ${cap(DEC.x + DW / 2, RY + DEC.h / 2 + 8, `${D.params} decoder`)}
          ${empty}
          <div data-build-max="4">${cap(GC, GB + 6, `${D.imageTokens} slots`)}</div>
          ${svg(arrow(530, DEC.x, RY))}
          <div data-build-max="0">${svg(arrow(DEC.x + DW + 8, G.x, RY))}</div>
          <div data-build="1" data-build-max="1">${bars(D.nextDist)}${row0(1, 0)}</div>
          <div data-build="2" data-build-max="2">${bars(D.nextDist2)}${row0(2, 1)}</div>
          <div data-build="3" data-build-max="3">${row0(4, -1)}</div>
          <div data-build="3">${svg(arrow(DEC.x + DW + 8, G.x, RY))}</div>
          <div data-build="4">${row0(4, -1)}${rest}</div>
          <div data-build="5">
            ${trap(GC - TR.w / 2, GB + 56, TR.w, TR.h)}
            <div class="abs caption" style="left:${GC - TR.w / 2 - 230}px;width:220px;top:${GB + 70}px;text-align:right">tokenizer’s decoder</div>
            <img class="abs s-da-out" src="${DATA.media[D.samples[0]]}" alt="" style="left:${GC - IM.s / 2}px;top:${GB + 140}px;width:${IM.s}px;height:${IM.s}px">
            ${svg(down(GC, GB + 2, GB + 56) + down(GC, GB + 56 + TR.h + 4, GB + 140))}
          </div>
          <div data-build="6">
            ${D.samples.map((k, i) => { const best = D.clip[i] === Math.max(...D.clip); return `<img class="abs s-da-cand${best ? ' best' : ''}" src="${DATA.media[k]}" alt="" style="left:${190 + i * 200}px;top:640px;width:170px;height:170px">` +
              `<div class="abs s-da-score${best ? ' best' : ''}" style="left:${190 + i * 200}px;width:170px;top:820px">CLIP ${D.clip[i].toFixed(2)}</div>`; }).join('')}
            <div class="abs caption" style="left:112px;width:900px;top:596px;text-align:left">the same caption, ${D.rerankN} runs (4 shown):</div>
          </div>
        </div>

        <div data-build="7">
          ${D.gallery.map((g, i) => `<img class="abs s-da-out" src="${DATA.media[g.img]}" alt="" style="left:${190 + i * 360}px;top:300px;width:220px;height:220px">` +
            `<div class="abs s-da-gcap" style="left:${150 + i * 360}px;width:300px;top:530px">${g.caption}</div>`).join('')}
          ${hbar(700, 'more realistic', H.realistic)}${hbar(790, 'matches the caption', H.match)}
        </div>

        ${C.mmRight(0, 0, 'Only the Caption', 'the image slots start empty',
          C.mmBullets(['the caption is the <b>only</b> input', `<b>${D.imageTokens}</b> empty image slots`]), { tag: 'use' })}
        ${C.mmRight(1, 1, 'Code 1', 'draw from the probabilities',
          C.mmBullets([`probabilities over <b>${D.vocab}</b> codes`, '<b>draw</b> one at random', 'write it into slot 1']), { tag: 'use' })}
        ${C.mmRight(2, 2, 'Code 2', 'the first code joins the context',
          C.mmBullets(['new probabilities', 'given the caption <b>and code 1</b>', 'draw, write into slot 2']), { tag: 'use' })}
        ${C.mmRight(3, 3, 'Row by Row', 'one slot at a time',
          C.mmBullets(['each code sees <b>all before it</b>']), { tag: 'use' })}
        ${C.mmRight(4, 4, 'All 1,024 Slots', 'the image, written as codes', '', { tag: 'use' })}
        ${C.mmRight(5, 5, 'Codes → Pixels', 'the tokenizer’s decoder',
          C.mmBullets(['the decoder from <b>step 1</b>', 'draws the <b>pixels</b>']), { tag: 'use' })}
        ${C.mmRight(6, 6, 'Pick With CLIP', 'many runs, keep the best',
          C.mmBullets(['<b>random</b> draws: each run differs', `<b>${D.rerankN}</b> runs per caption`, '<b>CLIP</b> scores each run']), { tag: 'use' })}
        ${C.mmRight(7, null, 'Human Judges', `vs ${H.baseline}, ${H.captions} captions`,
          C.mmBullets(['one image <b>from each model</b>', `<b>${H.voters} people</b> vote on each pair`, 'bar: how often DALL·E <b>won</b>']), { tag: 'result' })}`;
    },
  });
})();

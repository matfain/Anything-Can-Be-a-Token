/* S26 CLIP: Two Encoders, One Space. Compact strip (patches + subwords · per encoder · match image ↔ caption).
 * A redraw of CLIP's Figure 1 as two lanes that meet at the matrix: captions → text encoder → T₁…T₄ above the
 * columns, photos → image encoder → I₁…I₄ beside the rows. The right column names each step:
 * 0 a batch of 4 photo–caption pairs (real photos: ImageNet images from MAE Figure 2; captions synthetic) ·
 * 1 two encoders, one vector per input · 2 the 4 × 4 cosine similarities (synthetic, realistic CLIP range) ·
 * 3 the objective: each photo picks its own caption (the diagonal, green, is the right answer) ·
 * 4 row by row: the cells turn into softmax probabilities over each row (scale 100), ℓ = −log of the true pair,
 *   worked for row 1 · 5 column by column: the same over each column, worked for column 3, loss = the average of
 *   the 8 (Fig. 3, symmetric cross-entropy) · 6 bottom line: 400M pairs (§2.2). The cosines are a synthetic batch
 *   during training (close wrong pairs), so the probabilities are not all 1 and 0. */
(function () {
  const D = DATA.multimodal.clip, N = 4;
  const MX = 910, MY = 496, CELL = 96, G = 8;
  const rowC = (i) => MY + CELL / 2 + i * CELL, colC = (j) => MX + CELL / 2 + j * CELL;
  const MM = MY + 2 * CELL; // matrix middle (y)
  const TY = 372, LH = 40; // text lane centre, caption line height
  const IN_R = 444, P = 88, BUS = 466; // inputs' right edge, photo size, input bus x
  const EC = 600, TBH = 130, TBW = C.tplBlockW(TBH), IBH = 220, IBW = C.tplBlockW(IBH);
  const VB = 738, VX = 784; // image-vector bus x, image vectors x
  const RX = 1340, RW = 1808 - 1340;
  const capY = (i) => TY + (i - (N - 1) / 2) * LH;
  // softmax over each row (photo picks caption) and each column (caption picks photo), logits = scale · cos;
  // shown rounded so each row / column sums to exactly 1.00; losses use the shown values
  const softmax = (a) => { const m = Math.max(...a), e = a.map((x) => Math.exp(D.scale * (x - m))), s = e.reduce((p, q) => p + q, 0); return C.roundDist(e.map((x) => x / s)); };
  const ROWP = D.sim.map(softmax);
  const colT = D.sim[0].map((_, j) => softmax(D.sim.map((r) => r[j])));
  const COLP = D.sim.map((_, i) => D.sim[0].map((_, j) => colT[j][i]));
  const RI = D.rowEx, CJ = D.colEx;
  const LOSS = (ROWP.reduce((a, r, i) => a - Math.log(r[i]), 0) + COLP.reduce((a, r, i) => a - Math.log(r[i]), 0)) / (2 * N);
  const lossFmt = (v) => v.toFixed(2);
  const vlab = (s, i) => `<span class="mm-vl">${s}<sub>${i + 1}</sub></span>`;
  const right = (b, bmax, title, sub, extra = '') => `<div data-build="${b}"${bmax !== null ? ` data-build-max="${bmax}"` : ''}>
      <div class="abs stage-title" style="left:${RX}px;width:${RW}px;top:340px">${title}</div>
      <div class="abs stage-sub" style="left:${RX - 20}px;width:${RW + 40}px;top:406px">${sub}</div>
      <div class="abs s-clip-x" style="left:${RX}px;width:${RW}px;top:480px">${extra}</div></div>`;

  Deck.slide({
    id: 's-clip',
    part: 5,
    title: 'CLIP: Two Encoders, One Space',
    cite: 'CLIP, Radford et al., 2021',
    builds: 6,
    render() {
      const caps = D.captions.map((c, i) => `<div class="abs s-clip-cap" style="left:${IN_R - 420}px;width:420px;top:${capY(i) - LH / 2}px">${c}</div>`).join('');
      const photos = D.photos.map((k, i) => `<img class="abs s-clip-photo" src="${DATA.media[k]}" alt="" style="left:${IN_R - P}px;top:${rowC(i) - P / 2}px;width:${P}px;height:${P}px">`).join('');
      const ivecs = D.photos.map((_, i) => `<div class="abs" style="left:${VX}px;top:${rowC(i) - 10}px">${C.mmVec('image', 11 + i)}</div>` +
        `<div class="abs s-clip-lab image" style="left:${VX + 76}px;top:${rowC(i) - 18}px">${vlab('I', i)}</div>`).join('');
      const tvecs = D.captions.map((_, j) => `<div class="abs" style="left:${colC(j) - 20}px;top:${TY + 44}px">${C.mmVec('text', 31 + j, { dir: 'v' })}</div>` +
        `<div class="abs s-clip-lab text" style="left:${colC(j) + 4}px;top:${TY + 58}px">${vlab('T', j)}</div>`).join('');
      // one layer of 4 × 4 cells; w(v) = shade in [0, 1]; diag = the true pairs in green
      const layer = (M, w, diag) => M.map((r, i) => r.map((v, j) => {
        const g = diag && i === j, sh = Math.min(1, w(v)) * 0.85;
        return `<div class="abs s-clip-cell${g ? ' diag' : sh > 0.5 ? ' dark' : ''}" style="left:${MX + j * CELL + G / 2}px;top:${MY + i * CELL + G / 2}px;width:${CELL - G}px;height:${CELL - G}px${g ? '' : `;background:${C.rampInk(sh)}`}">${v.toFixed(2)}</div>`;
      }).join('')).join('');
      const flat = D.sim.flat(), lo = Math.min(...flat) - 0.03, hi = Math.max(...flat);
      const cosW = (v) => (v - lo) / (hi - lo), pW = (v) => v; // cosines: shade over the batch's range
      const bl = (b, bmax, html) => `<div data-build="${b}"${bmax !== null ? ` data-build-max="${bmax}"` : ''}>${html}</div>`;
      const cells = bl(2, 2, layer(D.sim, cosW, false)) + bl(3, 3, layer(D.sim, cosW, true)) +
        bl(4, 4, layer(ROWP, pW, true)) + bl(5, null, layer(COLP, pW, true));
      const arr = (d, b) => `<path class="wire" data-build="${b}" d="${d}" marker-end="url(#arr-ink)"/>`;
      const bus = (x, ys, cls = 'wire') => `<path class="${cls}" d="${ys.map((y) => `M${IN_R + 8},${y} H${x}`).join(' ')} M${x},${ys[0]} V${ys[ys.length - 1]}"/>`;
      const legend = (items) => `<div class="s-clip-leg">${items.map(([ic, t]) => `<span>${ic}<span>${t}</span></span>`).join('')}</div>`;
      return `
        <div class="abs" style="left:0;right:0;top:158px">${C.tplStrip({ role: 'joint', kind: 'pair', tok: 'patches + subwords', pos: 'per encoder', obj: 'match image ↔ caption' })}</div>
        ${caps}${photos}
        <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">
          <g data-build="1">
            ${bus(BUS, D.captions.map((_, i) => capY(i)))}
            ${bus(BUS, D.photos.map((_, i) => rowC(i)))}
            <path class="wire" d="M${BUS},${TY} H${EC - TBW / 2 - 12}" marker-end="url(#arr-ink)"/>
            <path class="wire" d="M${BUS},${MM} H${EC - IBW / 2 - 12}" marker-end="url(#arr-ink)"/>
            <path class="wire" d="M${EC + TBW / 2 + 8},${TY} H${colC(N - 1) - 10}"/>
            ${D.captions.map((_, j) => `<path class="wire" d="M${colC(j) - 10},${TY} V${TY + 38}" marker-end="url(#arr-ink)"/>`).join('')}
            <path class="wire" d="M${EC + IBW / 2 + 8},${MM} H${VB} M${VB},${rowC(0)} V${rowC(N - 1)}"/>
            ${D.photos.map((_, i) => `<path class="wire" d="M${VB},${rowC(i)} H${VX - 12}" marker-end="url(#arr-ink)"/>`).join('')}
          </g>
        </svg>
        <div data-build="1">
          <div class="abs" style="left:${EC - TBW / 2}px;top:${TY - TBH / 2}px">${C.tplBlock(TBH, 'thumb')}</div>
          <div class="abs caption s-clip-enc" style="left:${EC}px;top:${TY - TBH / 2 - 38}px">text encoder</div>
          <div class="abs" style="left:${EC - IBW / 2}px;top:${MM - IBH / 2}px">${C.tplBlock(IBH, 'thumb')}</div>
          <div class="abs caption s-clip-enc" style="left:${EC}px;top:${MM + IBH / 2 + 10}px">image encoder</div>
          ${ivecs}${tvecs}
        </div>
        ${cells}
        <div class="abs s-clip-rowbox" data-build="4" data-build-max="4" style="left:${MX - 2}px;top:${MY + RI * CELL - 2}px;width:${N * CELL + 4}px;height:${CELL + 4}px"></div>
        <div class="abs s-clip-colbox" data-build="5" style="left:${MX + CJ * CELL - 2}px;top:${MY - 2}px;width:${CELL + 4}px;height:${N * CELL + 4}px"></div>
        ${right(0, 0, 'A Batch of Pairs', 'photos with their captions')}
        ${right(1, 1, 'Two Encoders', 'one <b>vector</b> per input', legend([
          [C.mmVec('image', 11), 'photo → <b class="image">ViT</b>'],
          [C.mmVec('text', 31), 'caption → <b class="text">Transformer</b>']]))}
        ${right(2, 2, 'Similarity', 'every photo × every caption',
          `<div class="s-clip-eq">${tex`\cos(I_i,\, T_j)`}</div><div class="caption s-clip-n">N = 4 here, ${D.batch} in training</div>`)}
        ${right(3, 3, 'Objective', 'each photo picks <b class="joint">its own caption</b>', legend([
          ['<i class="s-clip-sq true"></i>', 'true pair: the <b class="joint">right answer</b>'],
          ['<i class="s-clip-sq"></i>', 'wrong pairs: the other choices']]))}
        ${right(4, 4, 'Row by Row', 'photo <i>i</i> picks its caption',
          `<div class="s-clip-eq sm">${tex`\ell_i = -\log \dfrac{e^{\,100\,\cos(I_i,\,T_i)}}{\sum_j e^{\,100\,\cos(I_i,\,T_j)}}`}</div>` + legend([
          ['<i class="s-clip-ic row"></i>', 'softmax: each row sums to 1']]) +
          `<div class="s-clip-ex">row ${RI + 1}: ${tex`\ell = -\log`} ${ROWP[RI][RI].toFixed(2)} = <b>${lossFmt(-Math.log(ROWP[RI][RI]))}</b></div>`)}
        ${right(5, null, 'Column by Column', 'caption <i>j</i> picks its photo',
          `<div class="s-clip-eq sm">${tex`\ell_j = -\log \dfrac{e^{\,100\,\cos(I_j,\,T_j)}}{\sum_i e^{\,100\,\cos(I_i,\,T_j)}}`}</div>` + legend([
          ['<i class="s-clip-ic col"></i>', 'softmax: each column sums to 1']]) +
          `<div class="s-clip-ex">column ${CJ + 1}: ${tex`\ell = -\log`} ${COLP[CJ][CJ].toFixed(2)} = <b>${lossFmt(-Math.log(COLP[CJ][CJ]))}</b></div>` +
          `<div class="s-clip-ex">loss = average of all 8 = <b>${lossFmt(LOSS)}</b></div>`)}
        <div class="abs anchor-line" data-build="6" style="left:0;right:0;top:934px;text-align:center"><b>${D.pairs}</b> pairs from the web ${C.sym('→')} photos and text in <b>one shared space</b></div>`;
    },
  });
})();

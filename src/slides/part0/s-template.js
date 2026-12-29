/* S4 Reminder #3: The General Recipe. The full template diagram
 * (docs/design.md, Recurring visuals), filled in for the 2017 translation model, left to right.
 * Build 0 = the raw text · 1 Tokenize (token chips, answer) · 2 Embedding + Position (each token's embedding vector,
 * blue, + a position vector in its location's colour, answer) · 3 Same Block (talk 1's encoder layer) · 4 Objective
 * (next-token probabilities, answer) · 5 the bottom line. */
(function () {
  const D = DATA.opening.template;
  const MID = 570, YS = [470, 570, 670];
  const ST = { tok: [112, 470], pos: [610, 330], blk: [970, 330], obj: [1330, 478] }; // stage x, width
  const BH = 330, BW = C.tplBlockW(BH), BX = ST.blk[0] + (ST.blk[1] - BW) / 2;
  const CHIP_X = 430, EMB_X = ST.pos[0] + ST.pos[1] / 2 - 98, ROW_END = EMB_X + 212; // token chip, embedding vector (row centred in the column), end of the row
  // chart centred on the pipeline line: the middle of the tallest bar sits on MID
  const WB = { bw: 66, gap: 26, h: 220, base: MID + Math.round((Math.max(...D.probs) * 220) / 2) }, WB_X = ST.obj[0] + ST.obj[1] / 2 - (4 * 66 + 3 * 26) / 2;

  const stage = (k, [x, w], title, sub, color = '--ink') =>
    `<div class="abs stage-title" data-build="${k}" style="left:${x}px;width:${w}px;top:200px;color:var(${color})">${title}</div>` +
    `<div class="abs stage-sub" data-build="${k}" style="left:${x}px;width:${w}px;top:266px">${sub}</div>`;
  const answer = (k, [x, w], text, role) => `<div class="abs" data-build="${k}" style="left:${x}px;width:${w}px;top:790px;text-align:center">${C.tplAnswer(text, role)}</div>`;
  const chip = (t) => `<span style="display:inline-flex;align-items:center;height:46px;padding:0 12px;border-radius:9px;border:2px solid var(--text);background:var(--text-tint);font-family:var(--font-mono);font-size:26px">${C.esc(t)}</span>`;
  const emb = (vals) => `<span style="display:inline-flex;border:2px solid var(--text);border-radius:3px">${vals.map((v) =>
    `<span style="width:16px;height:24px;background:color-mix(in srgb,var(--text) ${Math.round(15 + 75 * v)}%,var(--paper))"></span>`).join('')}</span>`;
  const pe = (vals, i) => `<span style="display:inline-flex;border:2px solid var(--pos-${i + 1});border-radius:3px">${vals.map((v) =>
    `<span style="width:16px;height:24px;background:color-mix(in srgb,var(--pos-${i + 1}) ${Math.round(15 + 85 * v)}%,var(--paper))"></span>`).join('')}</span>`;

  Deck.slide({
    id: 's-template',
    part: 1,
    title: 'Reminder #3: The General Recipe',
    cite: 'Transformer, Vaswani et al., 2017',
    builds: 5,
    render() {
      const wire = (d, arrow = true) => `<path class="wire" d="${d}" ${arrow ? 'marker-end="url(#arr-ink)"' : ''}/>`;
      const raw = `<div class="abs" style="left:112px;top:${MID - 36}px;height:72px;padding:0 20px;display:flex;align-items:center;border:2px solid var(--rule);border-radius:12px;background:var(--panel);font-family:var(--font-mono);font-size:27px">${D.words.join(' ')}</div>`;
      const b1 = D.words.map((w, i) => `<div class="abs" style="left:${CHIP_X}px;top:${YS[i] - 23}px">${chip(w)}</div>`).join('');
      const b2 = YS.map((y, i) => `<div class="abs" style="left:${EMB_X}px;top:${y - 16}px;display:flex;align-items:center;gap:10px;font-size:28px">${emb(D.emb[i])} + ${pe(D.pe[i], i)}
        <b style="font-size:24px;color:var(--pos-${i + 1})">${i + 1}</b></div>`).join('');
      return `
        ${stage(1, ST.tok, 'Tokenize', 'how is the data cut into pieces?')}
        ${stage(2, ST.pos, 'Embedding + Position', 'a vector + where it is')}
        ${stage(3, ST.blk, 'Same Block', 'in every field', '--block')}
        ${stage(4, ST.obj, 'Objective', 'what does it learn to predict?')}
        ${raw}
        <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">
          <g data-build="1">${YS.map((y) => wire(`M318,${MID} C374,${MID} 374,${y} ${CHIP_X - 8},${y}`)).join('')}</g>
          <g data-build="2">${YS.map((y) => wire(`M${CHIP_X + 76},${y} H${EMB_X - 12}`)).join('')}</g>
          <g data-build="3">${YS.map((y) => wire(`M${ROW_END},${y} C${BX - 70},${y} ${BX - 70},${MID} ${BX - 30},${MID}`, false)).join('')}
            ${wire(`M${BX - 30},${MID} H${BX - 8}`)}</g>
          <g data-build="4">${wire(`M${BX + BW + 8},${MID} H${WB_X - 22}`)}
            ${C.weightBars({ x: WB_X, y: WB.base, labels: D.vocab, weights: D.probs, h: WB.h, bw: WB.bw, gap: WB.gap, labelFs: 26 })}</g>
        </svg>
        <div data-build="1">${b1}</div>
        <div data-build="2">${b2}
          <div class="abs caption" style="left:${EMB_X - 20}px;width:110px;top:${YS[0] - 52}px;text-align:center;color:var(--text-ink)">embedding</div>
          <div class="abs caption" style="left:${EMB_X + 82}px;width:110px;top:${YS[0] - 52}px;text-align:center;color:var(--pos-2)">position</div></div>
        <div data-build="3">
          <div class="abs" style="left:${BX}px;top:${MID - BH / 2}px">${C.tplBlock(BH)}</div>
          <div class="abs s-title-nx" style="left:${BX}px;width:${BW}px;top:${MID + BH / 2 + 6}px">× N</div>
        </div>
        ${answer(1, ST.tok, D.answers.tok, 'text')}
        ${answer(2, ST.pos, D.answers.pos, 'text')}
        ${answer(4, ST.obj, D.answers.obj, 'text')}
        <div class="abs anchor-line" data-build="5" style="left:0;right:0;top:890px;text-align:center">later fields keep the block and <b>change the three answers</b></div>`;
    },
  });
})();

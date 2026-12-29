/* S2 Reminder #1: Self-Attention. One token's update, left to right (talk 1's slides 2.1a and 2.4, condensed),
 * on "the cat sat" with synthetic vectors; the token followed is "sat" (DATA.opening.attention). q, k, v keep talk 1's
 * colours (purple, teal, green) so the refresher looks like talk 1.
 * Build 0 = the framing line and the three tokens with their vectors x_j ·
 * 1 Project: every token gives a query, a key and a value (one-line intuitions under the columns) ·
 * 2 Score → Softmax: q_sat · k_j for every token → the weights α_j (bars, sum 1) ·
 * 3 Update: each v_j scaled by its α_j → Σ (centred on the rows) → + x_sat through the residual → x'_sat ·
 * 4 One Block: attention + feed-forward, each with a residual, stacked × N (talk 1's encoder layer, the block S4
 *   and the paper slides reuse) + the formula as the bottom line. Encoder/decoder are left to S7. */
(function () {
  const A = DATA.opening.attention, F = A.focus;
  const YS = [450, 560, 670], MID = YS[1], VW = 76;            // rows; vector glyph width (4 × 18 + borders)
  const XV = 206, COL = { q: 336, k: 426, v: 516 };             // x_j and the q / k / v columns (left edges)
  const SCX = 700, BX = 760, BL = 200, WV = 990;                 // score values, α bars, weighted values
  const SIG = [1170, MID], OP = [1268, MID], XP = 1330, RY = 856;
  const AN = BX + BL * 0.6 + 14; // the α values, one column after the longest bar
  const ST = { proj: [300, 330], score: [656, 280], upd: [950, 420], blk: [1420, 388] }; // stage x, width
  const BH = 360, BW = C.tplBlockW(BH), BKX = ST.blk[0] + (ST.blk[1] - BW) / 2;
  const top = A.alpha.indexOf(Math.max(...A.alpha));

  const vec = (role, seed, x, y, op = 1) => `<div class="abs" style="left:${x}px;top:${y - 12}px;opacity:${op}">${C.mmVec(role, seed, { cell: 18 })}</div>`;
  const ov = (x, y, html, cls = '') => `<div class="abs s-sa-l ${cls}" style="left:${x}px;top:${y}px">${html}</div>`;
  const wire = (d, arrow = true, cls = '') => `<path class="wire ${cls}" d="${d}"${arrow ? ' marker-end="url(#arr-ink)"' : ''}/>`;
  const stage = (k, [x, w], title, sub, color = 'var(--ink)') =>
    `<div class="abs stage-title" data-build="${k}" style="left:${x}px;width:${w}px;top:226px;color:${color}">${title}</div>` +
    `<div class="abs stage-sub" data-build="${k}" style="left:${x}px;width:${w}px;top:292px">${sub}</div>`;
  const HY = 372; // column headers

  Deck.slide({
    id: 's-recap',
    part: 1,
    title: 'Reminder #1: Self-Attention',
    cite: 'Transformer, Vaswani et al., 2017',
    builds: 4,
    render() {
      const toks = A.words.map((w, j) => `<div class="abs s-sa-tok${j === F ? ' f' : ''}" style="left:112px;top:${YS[j] - 23}px">${w}</div>` + vec('text', 11 + j, XV, YS[j])).join('');
      const proj = A.words.map((_, j) => vec('image', 31 + j, COL.q, YS[j]) + vec('spread', 21 + j, COL.k, YS[j]) + vec('joint', 41 + j, COL.v, YS[j])).join('');
      const score = A.scores.map((s, j) => `<div class="abs s-sa-num${j === top ? ' top' : ''}" style="left:${SCX}px;top:${YS[j] - 16}px">${s.toFixed(1)}</div>`).join('');
      const bars = A.alpha.map((a, j) => `<div class="abs s-sa-bar${j === top ? ' top' : ''}" style="left:${BX}px;top:${YS[j] - 14}px;width:${a * BL}px"></div>` +
        `<div class="abs s-sa-num l${j === top ? ' top' : ''}" style="left:${AN}px;top:${YS[j] - 16}px">${a.toFixed(2)}</div>`).join('');
      const weighted = A.alpha.map((a, j) => vec('joint', 41 + j, WV, YS[j], 0.25 + 0.75 * a / A.alpha[top])).join('');
      return `
        <div class="abs anchor-line" style="left:0;right:0;top:146px;text-align:center">each token is updated from <b>every token</b> in the sentence</div>
        ${stage(1, ST.proj, 'Project', 'three roles per token')}
        ${stage(2, ST.score, 'Score → Softmax', 'weights sum to 1')}
        ${stage(3, ST.upd, 'Update', 'weighted sum + <b>residual</b>')}
        ${stage(4, ST.blk, 'One Block', '+ feed-forward, × N', 'var(--block)')}
        ${ov(XV + VW / 2, HY, tex`x_j`, 'x')}
        ${toks}
        <div data-build="1">
          ${ov(COL.q + VW / 2, HY, tex`q_j`, 'q')}${ov(COL.k + VW / 2, HY, tex`k_j`, 'k')}${ov(COL.v + VW / 2, HY, tex`v_j`, 'v')}
          ${proj}
          <div class="abs s-sa-ring" style="left:${COL.q - 6}px;top:${YS[F] - 18}px;width:${VW + 12}px;height:36px" data-build="2"></div>
          <div class="abs s-sa-intu" style="left:${ST.proj[0]}px;width:${ST.proj[1]}px;top:728px">
            <div><b class="q">query</b> what am I looking for?</div><div><b class="k">key</b> what do I offer?</div><div><b class="v">value</b> what do I pass on?</div></div>
        </div>
        <div data-build="2">${ov(SCX, HY, tex`q_{\text{sat}}\cdot k_j`)}${ov(BX + 70, HY, tex`\alpha_j`, 'a')}${score}${bars}</div>
        <div data-build="3">
          ${ov(WV + VW / 2, HY, tex`\alpha_j\, v_j`, 'v')}${weighted}
          <div class="abs s-sa-op sig" style="left:${SIG[0] - 30}px;top:${SIG[1] - 30}px">${tex`\Sigma`}</div>
          <div class="abs s-sa-op sm" style="left:${OP[0] - 20}px;top:${OP[1] - 20}px">+</div>
          ${vec('text', 61, XP, MID)}${ov(XP + VW / 2, MID - 66, tex`x'_{\text{sat}}`, 'x')}
          <div class="abs caption" style="left:${OP[0] - 236}px;width:220px;top:${RY - 40}px;text-align:right">residual</div>
        </div>
        <div data-build="4">
          <div class="abs" style="left:${BKX}px;top:${MID - BH / 2}px">${C.tplBlock(BH)}</div>
          <div class="abs s-title-nx" style="left:${BKX}px;width:${BW}px;top:${MID + BH / 2 + 6}px">× N</div>
          <div class="abs anchor-line" style="left:0;right:0;top:914px;text-align:center">${tex`\mathrm{Attention}(Q, K, V) = \mathrm{softmax}\big(QK^{\top} / \sqrt{d_k}\big)\, V`}</div>
        </div>
        <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">
          <g data-build="1">${YS.map((y) => wire(`M${XV + VW + 6},${y} H${COL.q - 6}`)).join('')}</g>
          <g data-build="3">
            ${YS.map((y) => wire(`M${AN + 60},${y} H${WV - 8}`)).join('')}
            ${YS.map((y) => wire(`M${WV + VW + 6},${y} C${SIG[0] - 50},${y} ${SIG[0] - 70},${MID} ${SIG[0] - 34},${MID}`)).join('')}
            ${wire(`M${SIG[0] + 30},${MID} H${OP[0] - 24}`)}${wire(`M${OP[0] + 20},${MID} H${XP - 8}`)}
            ${wire(`M${XV + VW / 2},${YS[F] + 14} V${RY} H${OP[0]} V${OP[1] + 24}`, true, 'res')}
          </g>
          <g data-build="4">${wire(`M${XP + VW + 6},${MID} H${BKX - 10}`)}</g>
        </svg>`;
    },
  });
})();

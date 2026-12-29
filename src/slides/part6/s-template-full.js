/* S36 The Template, Filled. S20's grid for every paper slide: one compact row per paper (glyph + name, then the
 * Tokenize · Position · Objective answers copied from that slide's strip), one shared block in the middle across all
 * rows, each section on a tinted band in its tree colour. Build 0 = the stage titles, the block and the 2017
 * Transformer row · 1 Language · 2 Vision · 3 Spread · 4 Multimodal · 5 Frontiers. Data: DATA.summary.template. */
(function () {
  const S = DATA.summary.template;
  const PITCH = 37, GAP = 16, Y0 = 274, SH = 31;
  const COL = { name: [112, 222], tok: [368, 292], pos: [694, 292] };
  const ys = []; let y = Y0;
  S.forEach((g, gi) => { if (gi) y += GAP; g.rows.forEach(() => { ys.push(y); y += PITCH; }); });
  const top = ys[0] - SH / 2 - 6, bot = ys[ys.length - 1] + SH / 2 + 6;
  const BH = bot - top, BW = C.tplBlockW(BH), BX = COL.pos[0] + COL.pos[1] + 34;
  COL.obj = [BX + BW + 34, 292];
  const R = COL.obj[0] + COL.obj[1];

  const stage = ([x, w], title, color = 'var(--ink)') =>
    `<div class="abs stage-title" style="left:${x - 10}px;width:${w + 20}px;top:186px;color:${color}">${title}</div>`;
  const slot = ([x, w], yc, v, sec) => `<div class="abs s-tf-slot" style="left:${x}px;top:${yc - SH / 2}px;width:${w}px;height:${SH}px;--c:var(--${sec});--c-tint:var(--${sec}-tint)">${v}</div>`;
  const wire = (x1, x2, yc) => `<path class="wire" d="M${x1},${yc} H${x2}" marker-end="url(#arr-ink)"/>`;

  Deck.slide({
    id: 's-template-full',
    part: 7,
    title: 'The Template, Filled',
    cite: 'full references at the end',
    builds: S.length - 1,
    render() {
      let k = 0;
      const groups = S.map((g, gi) => {
        const gy = g.rows.map(() => ys[k++]), b = gi ? `data-build="${gi}"` : '';
        const band = `<div class="abs s-tf-band" style="left:100px;width:${R + 12 - 100}px;top:${gy[0] - PITCH / 2 + 1}px;height:${(gy.length - 1) * PITCH + PITCH - 2}px;--c:var(--${g.sec})"></div>`;
        const rows = g.rows.map((r, i) => `
          <div class="abs s-tf-name" style="left:${COL.name[0]}px;top:${gy[i] - 20}px;width:${COL.name[1]}px">${C.dataGlyph(r.kind, g.sec, 0.72)}<span style="color:var(--${g.sec}-ink)">${r.name}</span></div>
          ${slot(COL.tok, gy[i], r.tok, g.sec)}${slot(COL.pos, gy[i], r.pos, g.sec)}${slot(COL.obj, gy[i], r.obj, g.sec)}`).join('');
        const wires = g.rows.map((_, i) => wire(COL.tok[0] + COL.tok[1] + 4, COL.pos[0] - 8, gy[i]) + wire(COL.pos[0] + COL.pos[1] + 4, BX - 8, gy[i]) +
          wire(BX + BW + 6, COL.obj[0] - 8, gy[i])).join('');
        return `<div ${b}>${band}<svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">${wires}</svg>${rows}</div>`;
      }).join('');
      return `
        ${stage(COL.tok, 'Tokenize')}${stage(COL.pos, 'Position')}${stage([BX, BW], 'Same Block', 'var(--block)')}${stage(COL.obj, 'Objective')}
        ${groups}
        <div class="abs" style="left:${BX}px;top:${top}px">${C.tplBlock(BH)}</div>`;
    },
  });
})();

/* S20 One Template, Three Kinds of Data. S4's four stages as a grid: one row per kind of data, one shared block.
 * Build 0 = the stage titles, the faded text (S4) and image (ViT, S12) rows, filled, and the shared block · 1 audio · 2 time series ·
 * 3 table, each with "?" in its three slots (S21–S23 fill them; S36 shows the filled grid). */
(function () {
  const D = DATA.spread.template;
  const COL = { data: [112, 290], tok: [440, 270], pos: [748, 270], blk: [1056, 0], obj: [1520, 270] };
  const YS = [376, 488, 600, 712, 824];
  const BH = 500, BW = C.tplBlockW(BH);
  COL.blk = [1062, BW];
  const BY = (YS[0] + YS[4]) / 2 - BH / 2;
  const SH = 70;

  const stage = ([x, w], title, sub, color = 'var(--ink)') =>
    `<div class="abs stage-title" style="left:${x - 10}px;width:${w + 20}px;top:200px;color:${color}">${title}</div>` +
    `<div class="abs stage-sub s-ts-sub" style="left:${x - 30}px;width:${w + 60}px;top:266px">${sub}</div>`;
  const slot = ([x, w], y, v, role) => `<div class="abs tpl-slot s-ts-slot" style="left:${x}px;top:${y - SH / 2}px;width:${w}px;height:${SH}px;--c:var(--${role});--c-ink:var(--${role}-ink);--c-tint:var(--${role}-tint)">
      <span class="tpl-slot-val${v ? '' : ' q'}">${v || '?'}</span></div>`;

  Deck.slide({
    id: 's-template-spread',
    part: 4,
    title: 'One Template, Three Kinds of Data',
    cite: 'Transformer, Vaswani et al., 2017',
    builds: 3,
    render() {
      const rows = D.rows.map((r, i) => {
        const y = YS[i], ref = i < 2, b = ref ? '' : `data-build="${i - 1}"`;
        const wire = (x1, x2) => `<path class="wire" d="M${x1},${y} H${x2}" marker-end="url(#arr-ink)"/>`;
        return `<div class="s-ts-row${ref ? ' ref' : ''}" ${b}>
          <div class="abs s-ts-data" style="left:${COL.data[0]}px;top:${y}px;width:${COL.data[1]}px">
            ${C.dataGlyph(r.kind, r.role, 1.15)}<div><div class="s-ts-lab" style="color:var(--${r.role}-ink)">${r.label}</div><div class="s-ts-ex">${r.ex}</div></div></div>
          ${slot(COL.tok, y, r.tok, r.role)}${slot(COL.pos, y, r.pos, r.role)}${slot(COL.obj, y, r.obj, r.role)}
          <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">
            ${wire(COL.data[0] + COL.data[1] + 4, COL.tok[0] - 10)}${wire(COL.tok[0] + COL.tok[1] + 6, COL.pos[0] - 10)}
            ${wire(COL.pos[0] + COL.pos[1] + 6, COL.blk[0] - 10)}${wire(COL.blk[0] + BW + 8, COL.obj[0] - 10)}</svg>
        </div>`;
      }).join('');
      return `
        ${stage(COL.tok, 'Tokenize', 'what is a token?')}
        ${stage(COL.pos, 'Position', 'where is each token?')}
        ${stage([COL.blk[0], BW], 'Same Block', 'in every field', 'var(--block)')}
        ${stage(COL.obj, 'Objective', 'what is predicted?')}
        <div class="abs" style="left:${COL.blk[0]}px;top:${BY}px">${C.tplBlock(BH)}</div>
        ${rows}`;
    },
  });
})();

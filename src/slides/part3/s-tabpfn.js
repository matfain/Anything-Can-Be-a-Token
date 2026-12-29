/* S23 TabPFN: A Table Is a Set. Compact strip (one token per cell · no positions · test labels in context).
 * A small synthetic patient table: 6 labelled training rows and 2 test rows ("?"). The right column names each step:
 * 0 the table · 1 one token per cell (a vector glyph under each value) · 2 row attention: a cell attends to the
 * other features of its row · 3 column attention: the same feature in every training row; the other test row is
 * blocked (test rows attend only to training rows, TabPFN Methods) · 4 the predicted labels fill the "?" cells ·
 * 5 the rows are shuffled: the same predictions (no positions are added; callback to S3) + the bottom line. */
(function () {
  const D = DATA.spread.tabpfn;
  const CW = [130, 200, 140, 210], TX = 230, HY = 352, HH = 50, RH = 60, RY0 = HY + HH + 8;
  const CX = CW.map((_, i) => TX + CW.slice(0, i).reduce((a, b) => a + b, 0) + (i >= 2 ? 64 : 0)); // gutter for the column arcs
  const ROWS = [...D.train.map((r) => ({ cells: r, test: false })), ...D.test.map((r, i) => ({ cells: [...r, null], test: true, p: D.pred[i] }))];
  const NR = ROWS.length, FR = 6, FC = 1; // focus cell: first test row, blood pressure
  const ry = (k) => RY0 + k * RH + (k >= 6 ? 14 : 0); // a small gap before the test rows
  const RX = 1060, RW = 1808 - 1060;
  const hash = (a, b) => { const x = Math.sin(a * 91.7 + b * 12.3) * 43758.5; return x - Math.floor(x); };
  const glyph = (r, c) => `<span class="s-tp-vec">${[0, 1, 2, 3].map((j) => `<i style="background:color-mix(in srgb,var(--spread) ${Math.round(18 + 70 * hash(r * 4 + c + 1, j + 1))}%,var(--paper))"></i>`).join('')}</span>`;
  const STAGES = [
    ['A Small Table', '6 patients with labels, 2 to predict'],
    ['One Token per Cell', 'each value becomes <b>a vector</b>'],
    ['Across the Row', 'a cell looks at the <b>other features</b> of its patient'],
    ['Down the Column', 'and at the <b>same feature</b> in every training row'],
    ['Predict', 'the test labels, in <b>one forward pass</b>'],
    ['Shuffle the Rows', '<b>the same predictions</b>: rows have no order'],
  ];

  Deck.slide({
    id: 's-tabpfn',
    part: 4,
    title: 'TabPFN: A Table Is a Set',
    cite: 'TabPFN, Hollmann et al., 2025',
    builds: 5,
    render() {
      const head = D.cols.map((h, c) => `<div class="abs s-tp-head${c === 3 ? ' lab' : ''}" style="left:${CX[c]}px;top:${HY}px;width:${CW[c]}px;height:${HH}px">${h}</div>`).join('');
      const rows = ROWS.map((row, k) => `<div class="s-tp-row" data-k="${k}">${row.cells.map((v, c) => {
        const isLab = c === 3, unknown = row.test && isLab;
        const inner = unknown
          ? `<span class="s-tp-q" data-build-max="3">?</span><span class="s-tp-pred" data-build="4"><b>${row.p >= 0.5 ? 'yes' : 'no'}</b> ${C.fmt(Math.max(row.p, 1 - row.p), 2)}</span>`
          : `<span class="s-tp-v">${v}</span>${isLab ? '' : `<span data-build="1">${glyph(k, c)}</span>`}`;
        return `<div class="abs s-tp-cell${row.test ? ' test' : ''}${isLab ? ' lab' : ''}${k === FR && c === FC ? ' focus' : ''}" data-r="${k}" data-c="${c}" style="left:${CX[c]}px;top:${ry(k)}px;width:${CW[c]}px;height:${RH - 4}px">${inner}</div>`;
      }).join('')}</div>`).join('');
      // row attention arcs (build 2) and column attention (build 3) from the focus cell
      const fx = CX[FC] + CW[FC] / 2, fy = ry(FR);
      const rowArcs = [0, 2].map((c) => {
        const x = CX[c] + CW[c] / 2;
        return `<path class="attn indigo" d="M${fx},${fy + 2} C${fx},${fy - 34} ${x},${fy - 34} ${x},${fy + 2}" style="${C.attnStyle(0.6)}"/>`;
      }).join('');
      const colX = CX[FC] + CW[FC] + 2;
      const colArcs = [0, 1, 2, 3, 4, 5].map((k) => {
        const y = ry(k) + RH / 2 - 2, bend = 26 + (FR - k) * 5;
        return `<path class="attn indigo" d="M${colX},${fy + RH / 2 - 2} C${colX + bend},${fy + RH / 2 - 2} ${colX + bend},${y} ${colX},${y}" style="${C.attnStyle(0.45)}"/>`;
      }).join('') + `<path class="s-tp-block" d="M${colX},${fy + RH / 2 - 2} C${colX + 34},${fy + RH / 2 - 2} ${colX + 34},${ry(7) + RH / 2 - 2} ${colX},${ry(7) + RH / 2 - 2}"/>` +
        `<circle class="s-tp-xbg" cx="${colX + 26}" cy="${(ry(6) + ry(7)) / 2 + RH / 2 - 2}" r="13"/><text class="s-tp-x" x="${colX + 26}" y="${(ry(6) + ry(7)) / 2 + RH / 2 - 2}">✕</text>`;
      // build 4: the test row's label cell is read out by an MLP
      const lc = { x: CX[3], y: ry(FR), w: CW[3] };
      const net = (() => {
        const A = [0, 1, 2, 3].map((i) => [8, 8 + i * 16]), B = [0, 1].map((i) => [112, 20 + i * 24]);
        return `<svg width="120" height="64" aria-hidden="true"><path class="s-mae-edge" d="${A.map(([x1, y1]) => B.map(([x2, y2]) => `M${x1},${y1} L${x2},${y2}`).join(' ')).join(' ')}"/>
          ${A.map(([x, y]) => `<circle class="s-mae-node" cx="${x}" cy="${y}" r="5"/>`).join('')}${B.map(([x, y]) => `<circle class="s-mae-node s-ast-out" cx="${x}" cy="${y}" r="5.5"/>`).join('')}</svg>`;
      })();
      const readout = `<div data-build="4" data-build-max="4">
          <div class="abs s-tp-ring" style="left:${lc.x - 4}px;top:${lc.y - 2}px;width:${lc.w + 8}px;height:${RH + 4}px"></div>
          <div class="abs s-tp-ro" style="left:${RX}px;width:${RW}px;top:540px;transform:scale(1.4);transform-origin:50% 0">
            <span class="s-tp-vec big">${[0.7, 0.3, 0.9, 0.5, 0.2, 0.8].map((v) => `<i style="background:color-mix(in srgb,var(--spread) ${Math.round(15 + 75 * v)}%,var(--paper))"></i>`).join('')}</span>
            <span class="s-tp-ro-arr">${C.sym('→')}</span>${net}<span class="s-tp-ro-arr">${C.sym('→')}</span>
            <span class="s-tp-ro-p"><b>yes</b> ${C.fmt(D.pred[0], 2)}<br>no ${C.fmt(1 - D.pred[0], 2)}</span>
            <span class="caption">label cell</span><span></span><span class="caption">MLP</span><span></span><span class="caption">probabilities</span>
          </div>
        </div>`;
      return `
        <div class="abs" style="left:0;right:0;top:158px">${C.tplStrip({ role: 'spread', kind: 'table', tok: 'one token per cell', pos: 'none: rows are a set', obj: 'test labels in context' })}</div>
        ${head}
        <div class="abs s-tp-side" data-build-max="4" style="left:${TX - 120}px;top:${ry(0)}px;height:${6 * RH - 4}px">training</div>
        <div class="abs s-tp-side test" data-build-max="4" style="left:${TX - 120}px;top:${ry(6)}px;height:${2 * RH - 4}px">test</div>
        ${rows}
        <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">
          <g data-build="2" data-build-max="2">${rowArcs}</g>
          <g data-build="3" data-build-max="3">${colArcs}</g>
        </svg>
        ${STAGES.map(([t, s], b) => `<div ${b ? `data-build="${b}"` : ''} data-build-max="${b}">
          <div class="abs stage-title" style="left:${RX}px;width:${RW}px;top:380px;color:var(--spread-ink)">${t}</div>
          <div class="abs stage-sub" style="left:${RX}px;width:${RW}px;top:446px">${s}</div></div>`).join('')}
        <div class="abs s-tp-legend" data-build="3" data-build-max="3" style="left:${RX}px;width:${RW}px;top:540px">
          <span><i class="ok"></i>attends to</span><span><i class="no"></i>blocked: test rows never see each other</span></div>
        <div class="abs label" data-build="2" data-build-max="3" style="left:${RX}px;width:${RW}px;top:620px;text-align:center;color:var(--graphite)">two kinds of attention, repeated in every layer</div>
        <div class="abs anchor-line" data-build="5" style="left:${RX}px;width:${RW}px;top:560px;text-align:center">a table is a <b>set</b>: attention's<br>blindness to order is <b>exactly right</b> here</div>
        ${readout}`;
    },
    mount(el) {
      const rows = [...el.querySelectorAll('.s-tp-row')];
      return {
        update(b) {
          // build 5: move every row to its shuffled place (transform only, so the DOM is the same both ways)
          rows.forEach((r) => {
            const k = +r.dataset.k, to = D.shuffle.indexOf(k);
            const dy = b >= 5 ? (RY0 + to * RH) - ry(k) : 0;
            r.querySelectorAll('.s-tp-cell').forEach((c) => {
              const col = +c.dataset.c; // full cssText (not one property) so both directions give the same DOM
              c.style.cssText = `left:${CX[col]}px;top:${ry(k)}px;width:${CW[col]}px;height:${RH - 4}px;transform:translateY(${dy}px)`;
            });
          });
        },
      };
    },
  });
})();

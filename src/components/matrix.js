/* Matrix (values, rowLabels, colLabels, mode: numbers|heatmap|both).
 * Options: roundRows (display rows as distributions summing to 1.00), masked (bool[][]),
 * highlightRow, dimOtherRows, frame (q|k|v|ink), shape (html under the grid),
 * clickableRows (row labels get data-row and are interactive),
 * maskText (what a masked cell shows: −∞ for scores, 0 for weights). */
(function (C) {
  const NEG_INF = tex`-\infty`;

  C.matrix = ({
    values, rows = null, cols = null, mode = 'numbers', cell = 72, dp = 2,
    rowRole = 'src', colRole = 'src', roundRows = false, masked = null,
    highlightRow = null, dimOtherRows = false, frame = null, shape = null,
    clickableRows = false, cls = '', id = '', cellFs = null, maskText = NEG_INF,
  }) => {
    const shown = roundRows ? values.map((r) => C.roundDist(r, dp)) : values;
    const nc = values[0].length;
    const tpl = (rows ? 'auto ' : '') + `repeat(${nc}, ${cell}px)`;
    let html = '';
    if (cols) {
      if (rows) html += '<div></div>';
      html += cols.map((c) => `<div class="clab">${C.chipHTML(c, colRole, 'sm')}</div>`).join('');
    }
    values.forEach((r, i) => {
      if (rows) {
        html += `<div class="rlab ${clickableRows ? 'clickable' : ''}" ${clickableRows ? `data-row="${i}" data-interactive` : ''}>${C.chipHTML(rows[i], rowRole, 'sm' + (highlightRow === i ? ' highlight' : ''))}</div>`;
      }
      r.forEach((v, j) => {
        const isMasked = masked && masked[i][j];
        const heat = mode !== 'numbers' && !isMasked;
        const classes = ['cell'];
        if (isMasked) classes.push('masked');
        if (heat && v > 0.5) classes.push('dark');
        if (highlightRow === i) classes.push('rowhl');
        if (dimOtherRows && highlightRow !== null && highlightRow !== i) classes.push('dimmed');
        const bg = heat ? `background:${C.ramp(v)};` : '';
        const fs = cellFs ? `font-size:${cellFs}px;` : '';
        const txt = isMasked ? maskText : mode === 'heatmap' ? '' : C.fmt(shown[i][j], dp);
        html += `<div class="${classes.join(' ')}" data-r="${i}" data-c="${j}" style="${bg}${fs}">${txt}</div>`;
      });
    });
    const grid = `<div class="mtx" style="grid-template-columns:${tpl};--cell:${cell}px">${html}</div>`;
    return `<div class="mtx-frame ${cls}" ${id ? `id="${id}"` : ''}>` +
      (frame ? `<div class="mtx-framed ${frame}">${grid}</div>` : grid) +
      (shape ? `<div class="shape">${shape}</div>` : '') + `</div>`;
  };
})(window.C);

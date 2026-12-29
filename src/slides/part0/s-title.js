/* S1 Title.
 * Background: talk 1's motif, two faint rows of mixed tokens joined by drifting attention lines,
 * faded out behind the title and the diagram.
 * Foreground: title stack top-left; on the right, five kinds of data (text, image, sound, time series,
 * table) each become their own tokens, curves carry them into one shared block (talk 1's encoder
 * layer), and the block feeds three downstream heads (next token, class label, forecast).
 * Small dots travel along the curves. All motion stops under reduced motion. No builds. */
(function () {
  const T = DATA.opening.title;
  // diagram centred on the slide under the title stack
  const YS = [490, 595, 700, 805, 910], CY = 700;
  const GX = 380, TX = 504, BH = 380, BX = 944, BW = C.tplBlockW(BH);
  const HX = 1306, HW = 250, HY = [595, 700, 805];
  const MARK = 54;

  const tokens = (r) => {
    if (r.kind === 'text') return r.tokens.map((t) => `<span class="s-title-chip">${C.esc(t)}</span>`).join('');
    return (r.patches || r.bins || r.cells).map((w) => C.tokenMark(r.kind, r.role, w, MARK)).join('');
  };
  const rowW = (r) => (r.kind === 'text' ? 262 : (r.patches || r.bins || r.cells).length * (MARK + 10) - 10);

  // background motif: one token mark per slot (text and action tokens as small chips)
  const motifMark = ([kind, v], cx, cy) => {
    if (kind === 'text' || kind === 'gen') {
      const w = C.chipW(v, 22, 10);
      return `<g transform="translate(${cx - w / 2},${cy - 20})"><rect width="${w}" height="40" rx="8" fill="var(--${kind}-tint)" stroke="var(--${kind})" stroke-width="2"/>` +
        `<text x="${w / 2}" y="21" style="font-family:var(--font-mono);font-size:22px;text-anchor:middle;dominant-baseline:central;fill:var(--ink)">${C.esc(v)}</text></g>`;
    }
    const role = kind === 'image' ? 'image' : 'spread';
    return `<g transform="translate(${cx - 20},${cy - 20})">${C.tokenMark(kind, role, v, 40).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g>`;
  };

  // downstream heads: a small glyph per task
  const headGlyph = (role) => ({
    text: `<path d="M6 30 V20 M14 30 V8 M22 30 V16 M30 30 V24" stroke="var(--text)" stroke-width="5" stroke-linecap="round"/>`,
    image: `<path d="M4 8 H20 L32 18 L20 28 H4 Z" fill="var(--image-tint)" stroke="var(--image)" stroke-width="2.5" stroke-linejoin="round"/><circle cx="10" cy="18" r="2.5" fill="var(--image)"/>`,
    spread: `<path d="M3 28 L11 20 L17 24 L22 14" fill="none" stroke="var(--spread)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 14 L27 9 L34 12" fill="none" stroke="var(--spread)" stroke-width="3.5" stroke-dasharray="3 4" stroke-linecap="round"/>`,
  })[role];

  Deck.slide({
    id: 's-title',
    part: 1,
    title: '',
    noFooter: true,
    cls: 's-title',
    render() {
      const M = T.motif, xs = M.top.map((_, i) => 150 + i * 231);
      let lines = '';
      xs.forEach((x1, i) => xs.forEach((x2, j) => {
        lines += `<path class="attn" data-i="${i}" data-j="${j}" d="${C.curve(x1, 92, x2, 988)}" style="${C.attnStyle(0)}"/>`;
      }));
      const marks = M.top.map((m, i) => motifMark(m, xs[i], 70)).join('') + M.bottom.map((m, i) => motifMark(m, xs[i], 1010)).join('');

      const ends = YS.map((y) => CY + (y - CY) * 0.42);
      const inPaths = T.rows.map((r, i) => `M${TX + rowW(r) + 12},${YS[i]} C${BX - 110},${YS[i]} ${BX - 100},${ends[i]} ${BX - 10},${ends[i]}`);
      const outPaths = HY.map((y) => `M${BX + BW + 8},${CY} C${BX + BW + 50},${CY} ${HX - 50},${y} ${HX - 10},${y}`);
      const rows = T.rows.map((r, i) => `
        <div class="abs" style="left:${GX}px;top:${YS[i] - 28}px">${C.dataGlyph(r.kind, r.role, 1.2)}</div>
        <svg class="abs" width="40" height="24" style="left:${GX + 80}px;top:${YS[i] - 12}px" aria-hidden="true"><path class="wire" d="M2,12 H26" marker-end="url(#arr-ink)"/></svg>
        <div class="abs s-title-row" style="left:${TX}px;top:${YS[i] - (r.kind === 'text' ? 25 : MARK / 2)}px">${tokens(r)}</div>`).join('');
      const heads = T.heads.map((h, i) => `<div class="abs s-title-head" style="left:${HX}px;top:${HY[i] - 34}px;width:${HW}px;--c:var(--${h.role});--c-tint:var(--${h.role}-tint)">
          <svg width="38" height="36" viewBox="0 0 38 36" aria-hidden="true">${headGlyph(h.role)}</svg><span>${h.label}</span></div>`).join('');
      const dot = (d, role, delay, dur) => `<span class="s-title-dot" style="offset-path:path('${d}');background:var(--${role});animation-delay:${delay}s;animation-duration:${dur}s"></span>`;
      const dots = Deck.reduced ? '' :
        T.rows.map((r, i) => [0, 1].map((k) => dot(inPaths[i], r.role, -(i * 1.1 + k * 2.75).toFixed(2), 5.5)).join('')).join('') +
        T.heads.map((h, i) => dot(outPaths[i], h.role, -(i * 0.9).toFixed(2), 2.8)).join('');
      return `
        <svg class="abs s-title-motif" width="1920" height="1080" style="left:0;top:0" aria-hidden="true">
          <g class="motif-lines">${lines}</g><g>${marks}</g>
        </svg>
        <div class="abs" style="left:112px;top:128px;width:1500px">
          <h1 class="t-title">Anything Can Be a Token</h1>
          <p class="t-sub">The Impact of the Transformer</p>
          <p class="t-seminar" style="margin-top:26px">Statistics &amp; Data Science M.Sc Seminar · Tel Aviv University</p>
          <p class="t-presenter">${DATA.deck.presenter} <span class="muted">·</span> <span class="muted">${DATA.deck.email}</span></p>
        </div>
        ${rows}
        <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">
          ${inPaths.concat(outPaths).map((d) => `<path class="wire" d="${d}" marker-end="url(#arr-ink)"/>`).join('')}
        </svg>
        <div class="abs" style="left:0;top:0;width:1920px;height:1080px;pointer-events:none">${dots}</div>
        <div class="abs" style="left:${BX}px;top:${CY - BH / 2}px">${C.tplBlock(BH)}</div>
        <div class="abs s-title-nx" style="left:${BX}px;width:${BW}px;top:${CY + BH / 2 + 8}px">× N</div>
        ${heads}`;
    },
    mount(el) {
      // talk 1's motif: each top token holds a softmax over the bottom tokens whose logits drift slowly
      const paths = [...el.querySelectorAll('.motif-lines path')];
      const n = Math.round(Math.sqrt(paths.length));
      const phase = paths.map((_, k) => (k * 2.399) % (2 * Math.PI));
      const speed = paths.map((_, k) => 0.12 + ((k * 37) % 11) / 60);
      const draw = (t) => {
        for (let i = 0; i < n; i++) {
          const logits = [];
          for (let j = 0; j < n; j++) logits.push(2.4 * Math.sin(phase[i * n + j] + t * speed[i * n + j]));
          const m = Math.max(...logits), e = logits.map((l) => Math.exp(l - m)), s = e.reduce((a, b) => a + b, 0);
          for (let j = 0; j < n; j++) C.setAttn(paths[i * n + j], e[j] / s);
        }
      };
      draw(4);
      if (Deck.reduced) return {};
      let raf, t0 = performance.now(), last = 0;
      const loop = (now) => {
        if (now - last > 50) { draw(4 + (now - t0) / 1000); last = now; }
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      return { leave() { cancelAnimationFrame(raf); } };
    },
  });
})();

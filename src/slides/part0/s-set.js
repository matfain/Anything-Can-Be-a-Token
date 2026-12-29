/* S3 Reminder #2: Attention Sees a Set. A shorter version of talk 1's "dog bites man" slide.
 * Build 0 = the equivariance line + "dog bites man" · 1 "man bites dog": "dog" gets the same output
 * vector (≡ link) · 2 a position vector is added to each token, one colour per location (--pos-1..3):
 * the outputs now differ (≠ link), with the bottom line. Shading values: DATA.opening.set (synthetic). */
(function () {
  const D = DATA.opening.set;
  const SENT = [['dog', 'bites', 'man'], ['man', 'bites', 'dog']];
  const Z = { dog: tex`z_{\text{dog}}`, bites: tex`z_{\text{bites}}`, man: tex`z_{\text{man}}` };
  const PX = [112, 1010], PW = 798, WX = [150, 400, 650], CELL = 34;
  const CY = 40, PEY = 96, BAND = [146, 222], OY = 284, PT = 330, PH = 380;

  const panel = (sent, k) => {
    let s = `<rect class="s-set-box" x="40" y="${BAND[0]}" width="${PW - 80}" height="${BAND[1] - BAND[0]}" rx="14"/>`;
    sent.forEach((w, i) => {
      const x = WX[i];
      s += C.chip({ cx: x, cy: CY, text: w, role: 'src', state: w === 'dog' ? 'highlight' : '' });
      s += `<path class="wire" d="M${x},${CY + 28} V${BAND[0] - 8}" marker-end="url(#arr-ink)"/>`;
      s += `<path class="wire" d="M${x},${BAND[1] + 4} V${OY - 10}" marker-end="url(#arr-ink)"/>`;
      // position vector of location i+1, in that location's colour
      const pc = `var(--pos-${i + 1})`;
      s += `<g data-build="2"><text x="${x + 22}" y="${PEY + 1}" style="font-size:28px;dominant-baseline:central">+</text>` +
        D.pe[i].map((v, r) => `<rect x="${x + 42 + r * 20}" y="${PEY - 10}" width="20" height="20" style="fill:${pc};fill-opacity:${(0.15 + 0.85 * v).toFixed(3)}"/>`).join('') +
        `<rect x="${x + 42}" y="${PEY - 10}" width="80" height="20" rx="3" style="fill:none;stroke:${pc};stroke-width:2"/>` +
        `<text class="s-set-posnum" x="${x + 132}" y="${PEY + 1}" style="fill:${pc};dominant-baseline:central">${i + 1}</text></g>`;
      s += C.vbar({ x: x - 2 * CELL, y: OY, values: D.noPos[w], role: 'src', cell: CELL, cls: w === 'dog' ? 's-set-dog' : '', attrs: `data-k="${k}" data-w="${w}"` });
    });
    const mid = (BAND[0] + BAND[1]) / 2;
    const ov = `<div data-build-max="1">${C.ov(PW / 2, mid, 'self-attention <span class="muted">(no positions)</span>', 'c', 's-set-lab')}</div>` +
      `<div data-build="2">${C.ov(PW / 2, mid, 'self-attention <span class="muted">(+ positions)</span>', 'c', 's-set-lab')}</div>` +
      sent.map((w, i) => C.ov(WX[i], OY + CELL + 26, Z[w], 'c', 'label' + (w === 'dog' ? ' s-set-dog-lab' : ' muted'))).join('');
    return `<div class="abs stage-title" ${k ? 'data-build="1"' : ''} style="left:${PX[k] + 40}px;width:${PW - 80}px;top:${PT - 86}px">“${sent.join(' ')}”</div>
      <div class="abs s-set" ${k ? 'data-build="1"' : ''} style="left:${PX[k]}px;top:${PT}px;width:${PW}px;height:${PH}px">
        <svg class="abs" width="${PW}" height="${PH}" style="left:0;top:0">${s}</svg>${ov}</div>`;
  };

  Deck.slide({
    id: 's-set',
    part: 1,
    title: 'Reminder #2: Attention Sees a Set',
    cite: 'Transformer, Vaswani et al., 2017',
    builds: 2,
    render() {
      // link between the two "dog" outputs (first word in A, last word in B)
      const ax = PX[0] + WX[0], bx = PX[1] + WX[2], y = PT + OY + CELL + 50;
      const lab = (html, extra) => `<div class="abs label" ${extra} style="left:${(ax + bx) / 2}px;top:${y + 62}px;transform:translateX(-50%);background:var(--paper);padding:0 12px">${html}</div>`;
      return `
        <div class="abs anchor-line" style="left:0;right:0;top:170px;text-align:center">${tex`\mathrm{SelfAttn}(PX) = P\,\mathrm{SelfAttn}(X)`} for any permutation ${tex`P`}</div>
        ${panel(SENT[0], 0)}${panel(SENT[1], 1)}
        <svg class="abs" data-build="1" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">
          <path class="wire graphite dashed" d="M${ax},${y} C${ax},${y + 80} ${bx},${y + 80} ${bx},${y + 6}" marker-end="url(#arr-graphite)"/></svg>
        ${lab(`<span class="s-set-rel">${tex`\equiv`}</span> same vector`, 'data-build="1" data-build-max="1"')}
        ${lab(`<span class="s-set-rel">${tex`\neq`}</span> different vectors`, 'data-build="2"')}
        <div class="abs anchor-line" data-build="2" style="left:0;right:0;top:880px;text-align:center">order comes <b>only from the added positions</b></div>`;
    },
    mount(el) {
      const bars = [...el.querySelectorAll('.vbar[data-w]')];
      return {
        update(b) {
          bars.forEach((g) => {
            const k = +g.dataset.k, w = g.dataset.w;
            const vals = b >= 2 ? D.withPos[k][w] : D.noPos[w];
            // full cssText (not a single property) so forward and backward give identical DOM
            g.querySelectorAll('.vcell').forEach((r, i) => { r.style.cssText = `fill:var(--src);fill-opacity:${(0.1 + 0.9 * vals[i]).toFixed(3)}`; });
          });
        },
      };
    },
  });
})();

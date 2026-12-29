/* S38 Questions? Talk 1's layout: eight tiles, four on each side, each with a small drawing and a label; a tile
 * jumps to its slide in the final build (or the build it names: Chronos and RT-2 open on the mechanism) ("← back to Questions" and Esc return). Centre: the talk's picture, every
 * kind of data from the talk (glyphs, one per section colour) going into the one shared block. Presenter + email
 * under the title. Tiles: DATA.summary.tiles. Footer part: Summary (a footer-only Questions part pushed long citations off the footer). */
(function () {
  const T = DATA.summary.tiles;
  const BH = 470, BW = C.tplBlockW(BH), BX = 960 - BW / 2, BY = 196;
  const KINDS = [['text', 'text'], ['image', 'image'], ['wave', 'spread'], ['series', 'spread'], ['table', 'spread'], ['pair', 'joint'], ['speech', 'joint'], ['robot', 'gen'], ['protein', 'gen']];
  const GS = 1.1, GW = 56 * GS, GG = 22, GX0 = 960 - (KINDS.length * GW + (KINDS.length - 1) * GG) / 2, GY = 790;

  // mini drawings, 150 × 100 viewBox
  const chip = (x, y, w, role, txt = '') => `<rect x="${x}" y="${y}" width="${w}" height="22" rx="5" fill="var(--${role}-tint)" stroke="var(--${role})" stroke-width="2"/>` +
    (txt ? `<text x="${x + w / 2}" y="${y + 16}" class="s-qa-mt" style="fill:var(--${role}-ink)">${txt}</text>` : '');
  const MINI = {
    recipe: () => `<path d="M8 30 H34 M8 42 H30 M8 54 H22" stroke="var(--text)" stroke-width="4" stroke-linecap="round"/>` +
      [0, 1, 2].map((i) => chip(44, 22 + i * 16, 26, 'text')).join('') +
      `<rect x="82" y="16" width="30" height="68" rx="5" fill="var(--paper-deep)" stroke="var(--block)" stroke-width="2.5"/>` +
      [0, 1, 2, 3].map((i) => `<rect x="${120 + i * 7}" y="${80 - [44, 18, 10, 6][i]}" width="5" height="${[44, 18, 10, 6][i]}" fill="${i ? 'var(--graphite)' : 'var(--ink)'}"/>`).join(''),
    mask: () => chip(4, 39, 32, 'text') + chip(40, 39, 32, 'text') + chip(76, 39, 36, 'mask') + chip(116, 39, 30, 'text') +
      `<path d="M94 34 V14" stroke="var(--mask)" stroke-width="2.5"/><text x="94" y="10" class="s-qa-mt" style="fill:var(--mask-ink)">?</text>`,
    patches: () => [0, 1, 2].map((r) => [0, 1, 2].map((c) => `<rect x="${8 + c * 19}" y="${22 + r * 19}" width="17" height="17" rx="2" fill="color-mix(in srgb,var(--image) ${[25, 60, 40, 80, 35, 65, 45, 20, 70][r * 3 + c]}%,var(--paper))"/>`).join('')).join('') +
      `<path class="wire" d="M72 50 H86" marker-end="url(#arr-ink)"/>` +
      [0, 1, 2, 3, 4].map((i) => `<rect x="${96 + (i % 3) * 17}" y="${i < 3 ? 32 : 52}" width="15" height="15" rx="2" fill="color-mix(in srgb,var(--image) ${[25, 60, 40, 80, 35][i]}%,var(--paper))" stroke="var(--image)" stroke-width="1.2"/>`).join(''),
    dial: () => `<circle cx="75" cy="52" r="40" fill="var(--panel)" stroke="var(--rule)" stroke-width="2.5"/>` +
      `<path d="M75,52 L111,34" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/><path d="M75,52 L96,17" stroke="var(--graphite)" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M101,39 A30,30 0 0,0 90,26" fill="none" stroke="var(--pos-2)" stroke-width="3"/><circle cx="75" cy="52" r="4" fill="var(--ink)"/>`,
    bins: () => [24, 42, 60, 78].map((y) => `<path d="M8 ${y} H142" stroke="var(--rule)" stroke-width="1.5"/>`).join('') +
      `<path d="M10 70 L28 50 L44 60 L62 32 L80 44 L98 26 L116 52 L138 36" fill="none" stroke="var(--spread)" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>` +
      [[10, 70], [28, 50], [44, 60], [62, 32], [80, 44], [98, 26], [116, 52], [138, 36]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="var(--spread-ink)"/>`).join(''),
    matrix: () => [0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => `<rect x="${39 + c * 19}" y="${12 + r * 19}" width="17" height="17" rx="2" fill="${r === c ? 'var(--joint)' : `color-mix(in srgb,var(--graphite) ${[18, 10, 24, 14][(r + c) % 4]}%,var(--paper))`}"/>`).join('')).join(''),
    codes: () => [0, 1, 2].map((i) => chip(4 + i * 24, 39, 20, 'text')).join('') + [0, 1, 2, 3].map((i) => chip(78 + i * 18, 39, 15, 'gen')).join(''),
    actions: () => `<g transform="translate(4,26) scale(.9)">${C.dataGlyph('robot', 'gen').replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g>` +
      [0, 1, 2, 3].map((i) => chip(62 + i * 21, 39, 18, 'gen')).join(''),
  };

  const tile = (t, i) => {
    const col = i < 4 ? 0 : 1, row = i % 4;
    const x = col === 0 ? 112 : 1920 - 112 - 360, y = 180 + row * 196;
    return `<button type="button" class="abs qa-tile" data-target="${t.target}"${t.build !== undefined ? ` data-b="${t.build}"` : ''} style="left:${x}px;top:${y}px">
      <svg width="150" height="100" viewBox="0 0 150 100" aria-hidden="true">${MINI[t.mini]()}</svg><span>${t.label}</span></button>`;
  };

  Deck.slide({
    id: 's-questions',
    part: 7,
    title: 'Questions?',
    render() {
      const glyphs = KINDS.map(([k, r], i) => `<div class="abs" style="left:${GX0 + i * (GW + GG)}px;top:${GY}px">${C.dataGlyph(k, r, GS)}</div>`).join('');
      const ends = KINDS.map((_, i) => BX + BW * (0.18 + 0.64 * i / (KINDS.length - 1)));
      const wires = KINDS.map((_, i) => { const x = GX0 + i * (GW + GG) + GW / 2; return `<path class="wire" d="M${x},${GY - 8} C${x},${GY - 56} ${ends[i]},${BY + BH + 90} ${ends[i]},${BY + BH + 44} V${BY + BH + 12}" marker-end="url(#arr-ink)"/>`; }).join('');
      return `
        <div class="abs qa-who" style="left:0;right:0;top:136px;text-align:center">${C.esc(DATA.deck.presenter)} · ${C.esc(DATA.deck.email)}</div>
        <div class="abs" style="left:${BX}px;top:${BY}px">${C.tplBlock(BH)}</div>
        <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">${wires}</svg>
        ${glyphs}
        ${T.map(tile).join('')}`;
    },
    mount(el) {
      el.querySelectorAll('.qa-tile').forEach((b) => b.addEventListener('click', () => Deck.jump(b.dataset.target, b.dataset.b === undefined ? undefined : +b.dataset.b)));
      return {};
    },
  });
})();

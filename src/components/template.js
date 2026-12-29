/* Template diagram pieces (docs/design.md, Recurring visuals): the shared block (talk 1's encoder
 * layer cropped from the architecture map), small data glyphs, token marks per kind of data, the
 * compact strip used on paper slides, and the answer chip.
 * Roles are talk-2 colour roles: text · image · spread · joint · gen (tokens.css). */
(function (C) {
  const col = (role, suf = '') => `var(--${role}${suf})`;
  const roleVars = (role) => `--c:${col(role)};--c-ink:${col(role, '-ink')};--c-tint:${col(role, '-tint')}`;

  // ---- the shared block ------------------------------------------------------------
  const CROP = [88, 372, 284, 400]; // map units: the encoder stack (frame 95–365 × 385–765)
  C.tplBlockW = (h) => Math.round((h * CROP[2]) / CROP[3]);
  // h ≥ ~330 keeps the block's text ≥ 20 px in 'full' mode; 'thumb' hides the text
  C.tplBlock = (h, mode = 'full', cls = '') => {
    const w = C.tplBlockW(h);
    const svg = C.archMap({ mode, width: w, height: h })
      .replace('viewBox="0 0 780 1010"', `viewBox="${CROP.join(' ')}" style="overflow:hidden"`)
      .replace('aria-label="Transformer architecture, adapted from Vaswani et al., 2017"', 'aria-label="Transformer block"');
    return `<span class="tpl-block ${cls}" style="width:${w}px;height:${h}px">${svg}</span>`;
  };

  // ---- data glyphs (56 × 46 viewBox) -------------------------------------------------
  const GLYPH = {
    text: (r) => `<path d="M6 10 H50 M6 22 H44 M6 34 H30" stroke="${col(r)}" stroke-width="4" stroke-linecap="round"/>`,
    image: (r) => [0, 1, 2].map((y) => [0, 1, 2].map((x) => `<rect x="${6 + x * 15}" y="${2 + y * 15}" width="13" height="13" rx="2" fill="color-mix(in srgb,${col(r)} ${[25, 60, 40, 80, 35, 65, 45, 20, 70][y * 3 + x]}%,var(--paper))"/>`).join('')).join(''),
    wave: (r) => [8, 18, 30, 14, 36, 22, 10, 26].map((h, i) => `<path d="M${6 + i * 6.3} ${23 - h / 2} V${23 + h / 2}" stroke="${col(r)}" stroke-width="3.5" stroke-linecap="round"/>`).join(''),
    series: (r) => `<path d="M4 38 L14 26 L22 31 L32 12 L41 20 L52 8" fill="none" stroke="${col(r)}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`,
    // an image next to its caption (multimodal): patches in --image, lines in --text (the role argument is unused)
    pair: () => [0, 1].map((y) => [0, 1].map((x) => `<rect x="${2 + x * 12}" y="${10 + y * 12}" width="10" height="10" rx="2" fill="color-mix(in srgb,var(--image) ${[35, 75, 60, 25][y * 2 + x]}%,var(--paper))"/>`).join('')).join('') +
      `<path d="M32 14 H53 M32 23 H50 M32 32 H44" stroke="var(--text)" stroke-width="3.5" stroke-linecap="round"/>`,
    // speech next to its transcript (Whisper): wave bars in --spread, lines in --text
    speech: () => [8, 18, 30, 14, 24, 10].map((h, i) => `<path d="M${5 + i * 4.6} ${23 - h / 2} V${23 + h / 2}" stroke="var(--spread)" stroke-width="3" stroke-linecap="round"/>`).join('') +
      `<path d="M36 14 H53 M36 23 H50 M36 32 H45" stroke="var(--text)" stroke-width="3.5" stroke-linecap="round"/>`,
    // a robot gripper (actions) and a protein chain (beads), in the role colour
    robot: (r) => `<path d="M8 40 V30 H22 V18 L34 8 M22 18 L40 22" fill="none" stroke="var(--ink)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M34 8 L46 4 M34 8 L44 14" stroke="${col(r)}" stroke-width="3.5" stroke-linecap="round"/><path d="M40 22 L52 18 M40 22 L50 28" stroke="${col(r)}" stroke-width="3.5" stroke-linecap="round"/>`,
    protein: (r) => `<path d="M6 34 C12 10 22 10 26 24 S40 40 48 12" fill="none" stroke="${col(r)}" stroke-width="2.5"/>` + [[6, 34], [14, 17], [24, 18], [30, 31], [40, 33], [48, 12]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.6" fill="${col(r)}"/>`).join(''),
    table: (r) => `<rect x="4" y="4" width="48" height="38" rx="3" fill="${col(r, '-tint')}" stroke="${col(r)}" stroke-width="2.5"/><path d="M4 17 H52 M4 29 H52 M20 4 V42 M36 4 V42" stroke="${col(r)}" stroke-width="1.6"/>`,
  };
  C.dataGlyph = (kind, role, s = 1) => `<svg class="tpl-glyph" width="${56 * s}" height="${46 * s}" viewBox="0 0 56 46" aria-hidden="true">${GLYPH[kind](role)}</svg>`;

  // ---- token marks: one small square per token, drawn by kind (w = shade in [0, 1]) ----
  C.tokenMark = (kind, role, w, size = 40) => {
    const fill = `color-mix(in srgb,${col(role)} ${Math.round(18 + 62 * w)}%,var(--paper))`;
    const inner = {
      image: '',
      wave: [0.25, 0.5, 0.75].map((f, i) => `<path d="M${size * f} ${size * (0.5 - 0.3 * ((w * 7 + i) % 1))} V${size * (0.5 + 0.3 * ((w * 5 + i) % 1))}" stroke="${col(role, '-ink')}" stroke-width="2.5" stroke-linecap="round"/>`).join(''),
      series: `<path d="M${size * 0.2} ${size * (0.85 - 0.7 * w)} H${size * 0.8}" stroke="${col(role, '-ink')}" stroke-width="3.5" stroke-linecap="round"/>`,
      table: `<path d="M${size * 0.5} 4 V${size - 4} M4 ${size * 0.5} H${size - 4}" stroke="${col(role)}" stroke-width="1.4" opacity=".6"/>`,
    }[kind] || '';
    return `<svg class="tpl-mark" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
      <rect x="1.25" y="1.25" width="${size - 2.5}" height="${size - 2.5}" rx="5" fill="${kind === 'series' || kind === 'table' ? col(role, '-tint') : fill}" stroke="${col(role)}" stroke-width="2.5"/>${inner}</svg>`;
  };

  // ---- answer chip (full template) and compact strip (paper slides) ----------
  C.tplAnswer = (text, role) => `<span class="tpl-answer" style="${roleVars(role)}">${text}</span>`;
  const arrow = (w = 36) => `<svg width="${w}" height="24" aria-hidden="true" style="flex:none"><path class="wire" d="M2,12 H${w - 8}" marker-end="url(#arr-ink)"/></svg>`;
  C.tplStrip = ({ role, kind, tok, pos, obj, unknown = false }) => {
    const slot = (lab, v) => `<div class="tpl-slot"><span class="tpl-slot-lab">${lab}</span><span class="tpl-slot-val${unknown ? ' q' : ''}">${unknown ? '?' : v}</span></div>`;
    return `<div class="tpl-strip" style="${roleVars(role)}">${C.dataGlyph(kind, role)}${arrow()}${slot('Tokenize', tok)}${slot('Position', pos)}${arrow()}` +
      `${C.tplBlock(92, 'thumb')}${arrow()}${slot('Objective', obj)}</div>`;
  };
})(window.C);

/* Section 4 helpers: embedding-vector glyphs (image vectors purple, text vectors blue), the lock icon
 * (frozen weights, as on S10/S24) and a hash for synthetic shades. */
(function (C) {
  const hash = (a, b) => { const x = Math.sin(a * 91.7 + b * 12.3) * 43758.5; return x - Math.floor(x); };
  // a vector of n cells; dir 'h' (a row) or 'v' (a column); role = image | text | ...
  C.mmVec = (role, seed, { n = 4, cell = 16, dir = 'h', cls = '' } = {}) => {
    const cells = Array.from({ length: n }, (_, j) =>
      `<i style="width:${cell}px;height:${cell}px;background:color-mix(in srgb,var(--${role}) ${Math.round(14 + 76 * hash(seed + 1, j + 1))}%,var(--paper))"></i>`).join('');
    return `<span class="mm-vec ${dir} ${cls}" style="border-color:var(--${role})">${cells}</span>`;
  };
  // padlock centred at (x, y), as an svg group
  C.mmLock = (x, y) => `<g transform="translate(${x - 15},${y - 18})"><path d="M7 14 V9 A8 8 0 0 1 23 9 V14" fill="none" stroke="var(--ink)" stroke-width="3"/>` +
    `<rect x="3" y="14" width="24" height="20" rx="4" fill="var(--ink)"/><circle cx="15" cy="23" r="2.6" fill="var(--paper)"/></g>`;
})(window.C);
/* A synthetic speech clip (S29 Whisper): syllables with a falling pitch, harmonics shaped by two moving formants.
 * C.mmSpeech() → { spec: PNG data URL of the log-Mel spectrogram (NT × NF cells, teal ramp as on S21), env(t): loudness }. */
(function (C) {
  const NT = 150, NF = 64;
  const hash = (a, b) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };
  const SYL = [[8, 30, 190], [38, 62, 178], [74, 100, 168], [110, 140, 150]]; // [start, end, f0 in Hz]
  const mel = (f) => 2595 * Math.log10(1 + f / 700), M8 = mel(8000), binOf = (f) => (mel(f) / M8) * NF;
  const env = (t) => SYL.reduce((m, [a, b]) => (t < a || t > b ? m : Math.max(m, Math.sin(Math.PI * Math.min(1, ((t - a) / (b - a)) * 1.3)) ** 0.6)), 0);
  const energy = (t, f) => {
    let e = 0.13 + 0.1 * hash(t, f);
    SYL.forEach(([a, b, f0], s) => {
      if (t < a || t > b) return;
      const u = (t - a) / (b - a), en = Math.sin(Math.PI * Math.min(1, u * 1.3)) ** 0.6;
      const F1 = 600 + 250 * Math.sin(s * 1.7 + u * 2), F2 = 1500 + 600 * Math.cos(s * 2.3 + u * 1.5);
      for (let k = 1; k <= 26; k++) {
        const fk = k * (f0 - 20 * u), w = 0.35 + Math.exp(-((fk - F1) ** 2) / (2 * 220 ** 2)) + 0.8 * Math.exp(-((fk - F2) ** 2) / (2 * 350 ** 2));
        e += en * 0.5 * w * Math.exp(-((f - binOf(fk)) ** 2) / 1.6) * Math.exp(-fk / 5000);
      }
    });
    return Math.min(1, e);
  };
  const RAMP = ['#0D3340', '#0E5A70', '#159AC0', '#86D6E8', '#F2FBFD'].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
  const ramp = (w) => {
    w = Math.max(0, Math.min(1, w)) * (RAMP.length - 1);
    const i = Math.min(RAMP.length - 2, Math.floor(w)), u = w - i;
    return RAMP[i].map((a, j) => Math.round(a + (RAMP[i + 1][j] - a) * u));
  };
  let cache = null;
  C.mmSpeech = () => {
    if (cache) return cache;
    const cv = document.createElement('canvas'); cv.width = NT; cv.height = NF;
    const ctx = cv.getContext('2d'), img = ctx.createImageData(NT, NF);
    for (let t = 0; t < NT; t++) for (let f = 0; f < NF; f++) img.data.set([...ramp(Math.pow(energy(t, f), 0.75)), 255], ((NF - 1 - f) * NT + t) * 4);
    ctx.putImageData(img, 0, 0);
    cache = { spec: cv.toDataURL('image/png'), env, NT, NF };
    return cache;
  };
})(window.C);
/* The right-hand column that names each build (S26–S35): one stage title + sub + extra per build, replaced at the next. */
(function (C) {
  // tag (optional): a phase label above the title, e.g. 'task', 'tokens', 'training', 'use', 'result'
  C.mmRight = (b, bmax, title, sub, extra = '', { x = 1400, w = 408, top = 340, tag = null } = {}) => `<div data-build="${b}"${bmax !== null ? ` data-build-max="${bmax}"` : ''}>
      ${tag ? `<div class="abs mm-tag ${tag}" style="left:${x}px;width:${w}px;top:${top - 50}px"><span>${tag}</span></div>` : ''}
      <div class="abs stage-title" style="left:${x}px;width:${w}px;top:${top}px">${title}</div>
      <div class="abs stage-sub" style="left:${x - 30}px;width:${w + 60}px;top:${top + 66}px">${sub}</div>
      <div class="abs s-clip-x" style="left:${x - 20}px;width:${w + 40}px;top:${top + 140}px">${extra}</div></div>`;
  C.mmLegend = (items) => `<div class="s-clip-leg">${items.map(([ic, t]) => `<span>${ic}<span>${t}</span></span>`).join('')}</div>`;
  C.mmChips = (words, cls) => words.map((w) => `<span class="s-mm-chip ${cls}">${C.esc(w)}</span>`).join('');
})(window.C);
/* Short anchor bullets for the step column (section 5): items are HTML strings, bold the anchor words. */
(function (C) {
  C.mmBullets = (items) => `<ul class="mm-bul">${items.map((t) => `<li>${t}</li>`).join('')}</ul>`;
})(window.C);

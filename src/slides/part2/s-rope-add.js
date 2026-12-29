/* S15 Adding Positions: three problems with the 2017 way (add a position vector to the input), each with its own visual,
 * so that S16 (RoPE) can answer them one by one. Content blue, position warm (--pos-2). Builds:
 * 0 top band, the token: "cat" at position m → x_m + p_m (content vector + position vector) ·
 * 1 top band, query and key: a projection is linear, q_m = W_Q x_m + W_Q p_m and k_n = W_K x_n + W_K p_n (content part +
 *   position part) ·
 * 2 problem 1, mixed: q_m · k_n as a 2 × 2 grid of products; the two mixed cells (one token's content with the other's
 *   position) are highlighted ·
 * 3 problem 2, where, not how far: the same two words "the cat" at positions 2, 3 and at 7, 8 get different scores
 *   (computed with a small synthetic model: d = 8, sinusoidal positions, fixed random W_Q, W_K; DATA.vision.ropeAdd) ·
 * 4 problem 3, added once: a stack of N layers, the position enters only at the bottom and fades upward ·
 * 5 the bottom line, leading into S16. Spoken: for sinusoids p_m · p_n alone depends only on m − n; W in between and the
 *   mixed terms break it. */
(function () {
  const S = DATA.vision.ropeAdd;
  const P = [[112, 549], [685, 549], [1258, 550]], PT = 372;          // problem panels: x, width; top
  const vec = (role, seed) => C.mmVec(role, seed, { cell: 22 });
  const part = (role, seed, lab) => `<span class="s-ra-part">${vec(role, seed)}<i class="${role === 'text' ? 'c' : 'p'}">${lab}</i></span>`;
  const cell = (cls, math) => `<div class="s-ra-cell ${cls}"><div class="m">${math}</div></div>`;
  const panel = (k, i, title, line, body) => `<div class="abs s-ra-pan" data-build="${k}" style="left:${P[i][0]}px;width:${P[i][1]}px;top:${PT}px">
      <div class="s-ra-pt"><span class="s-ro-no">${i + 1}</span>${title}</div><div class="s-ra-pl">${line}</div>${body}</div>`;

  // problem 2: a position track with the two words placed, and the score as a bar
  const MAXS = Math.max(...S.shift.map((r) => r.score));
  const SL = 44, SG = 4; // slot width, gap
  const track = (r) => {
    const slots = Array.from({ length: S.track }, (_, i) => `<span class="s-ra-slot${i === r.at || i === r.at + 1 ? ' on' : ''}">${i}</span>`).join('');
    return `<div class="s-ra-shift"><div class="s-ra-words" style="margin-left:${r.at * (SL + SG)}px;width:${2 * SL + SG}px">${S.words.join(' ')}</div>
      <div class="s-ra-track">${slots}</div>
      <div class="s-ra-sc"><span class="lab">score</span><span class="bar" style="width:${(r.score / MAXS) * 260}px"></span><span class="v">${r.score.toFixed(2)}</span></div></div>`;
  };
  // problem 3: a stack of layers, the position enters at the bottom only
  const stack = `<div class="s-ra-stack">
      ${['layer N', '⋮', 'layer 2', 'layer 1'].map((t, i) => `<div class="s-ra-layer${t === '⋮' ? ' dots' : ''}" style="--f:${[0.06, 0, 0.2, 0.42][i]}">${t}</div>`).join('')}
      <div class="s-ra-up">${C.sym('↑')}</div><div class="s-ra-in">${tex`x_m + \textcolor{#C0582E}{p_m}`}</div></div>`;

  Deck.slide({
    id: 's-rope-add',
    part: 3,
    title: 'Adding Positions',
    cite: 'Transformer, Vaswani et al., 2017',
    builds: 5,
    render() {
      return `
        <div class="abs s-ra-band" style="left:112px;width:1696px;top:160px">
          <div class="s-ra-tok"><span class="s-sa-tok">cat</span><span class="caption">at position ${tex`m`}</span></div>
          <div class="s-ra-sum">${part('text', 13, tex`x_m`)}<b>+</b>${part('pos-2', 7, tex`p_m`)}</div>
          <span class="s-ra-arr" data-build="1">${C.sym('→')}</span>
          <div class="s-ra-qk" data-build="1"><div class="s-ra-eq">${tex`q_m = \textcolor{#1F43A3}{W_Q x_m} + \textcolor{#C0582E}{W_Q p_m}`}</div>
            <div class="s-ra-sum">${part('text', 23, `content ${tex`q^c`}`)}<b>+</b>${part('pos-2', 17, `position ${tex`q^p`}`)}</div></div>
          <div class="s-ra-qk" data-build="1"><div class="s-ra-eq">${tex`k_n = \textcolor{#1F43A3}{W_K x_n} + \textcolor{#C0582E}{W_K p_n}`}</div>
            <div class="s-ra-sum">${part('text', 33, `content ${tex`k^c`}`)}<b>+</b>${part('pos-2', 27, `position ${tex`k^p`}`)}</div></div>
        </div>

        ${panel(2, 0, 'Mixed', `${tex`q \cdot k`} = <b>4 terms</b>, 2 of them mixed`, `<div class="s-ra-grid">
            <span></span><span class="h c">${tex`k^c`}</span><span class="h p">${tex`k^p`}</span>
            <span class="r c">${tex`q^c`}</span>
            ${cell('cc ok', tex`\textcolor{#1F43A3}{q^c} \cdot \textcolor{#1F43A3}{k^c}`)}
            ${cell('mx', tex`\textcolor{#1F43A3}{q^c} \cdot \textcolor{#C0582E}{k^p}`)}
            <span class="r p">${tex`q^p`}</span>
            ${cell('mx', tex`\textcolor{#C0582E}{q^p} \cdot \textcolor{#1F43A3}{k^c}`)}
            ${cell('pp ok', tex`\textcolor{#C0582E}{q^p} \cdot \textcolor{#C0582E}{k^p}`)}
          </div><div class="s-ra-foot">one token's <b>content</b> × the other's <b>position</b></div>`)}

        ${panel(3, 1, 'Where, Not How Far', 'same words, <b>same distance</b>', `${S.shift.map(track).join('')}
          <div class="s-ra-foot"><b>different score</b>: it sees ${tex`m, n`}, not ${tex`m - n`}</div>`)}

        ${panel(4, 2, 'Added Once', 'only at the input', `${stack}
          <div class="s-ra-foot">deeper layers carry it <b>mixed into content</b></div>`)}

        <div class="abs anchor-line" data-build="5" style="left:0;right:0;top:930px;text-align:center">next, RoPE: position enters the score <b>only through</b> ${tex`m - n`}, <b>in every layer</b></div>`;
    },
  });
})();

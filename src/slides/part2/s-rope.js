/* S16 RoPE: Rotate Instead of Add (RoFormer), in 1D, after S15 showed what adding does.
 * Top, all the time: q and k written as pairs, q = ([q₁,q₂] [q₃,q₄] ⋯ [q_{d−1},q_d]) and the same for k; pair 1 of q and pair 1
 * of k are highlighted: they are the two arrows on the dial (pair i of q only ever meets pair i of k in the dot product).
 * Left: the dial (pair 1) and, from build 1, the token track (clickable: the row above sets m, the row below sets n).
 * Right: the derivation, one step per build, every step stays (the newest is marked):
 * Content angles: q 80°, k 20° (α = 60°, θ = 30°), so the readout α + (m − n)θ is the angle on the dial; the faint dashed arrows keep the
 *   original (unrotated) q and k in builds 1–3.
 * 0 a dot product of one pair: q·k = |q||k| cos α, α = the angle between them from the content alone ·
 * 1 rotate the query by its position: q → R(mθ) q (dial: dashed = before, arc mθ) ·
 * 2 rotate the key by its position: k → R(nθ) k ·
 * 3 the angle between is α + (m − n)θ, so q_m·k_n = |q||k| cos(α + (m − n)θ) ·
 * 4 shift both by 3: (m + 3) − (n + 3) = m − n, same score (dial: dashed = before the shift) ·
 * 6 answers to S15's three problems: the derivation steps step aside (the final score formula stays as a header) and three
 *   cards stack on the right, numbered like S15's panels, each with a small icon mirroring S15's panel, now fixed: No Mixed
 *   Terms (the 2 × 2 grid, off-diagonal crossed out) · Only the Offset (the shift test, equal bars) · Every Layer (a
 *   stack, a rotation in each layer). No bottom line.
 * 5 every pair i, the same rule with its own speed θᵢ (the same θᵢ for q and k): score = Σᵢ …; the pair boxes at the top
 *   get their θᵢ + the bottom line. All angles are synthetic (DATA.vision.rope). */
(function () {
  const D = DATA.vision.rope, P1 = D.pair;
  const DIAL = { cx: 470, cy: 476, r: 140 };
  const TS = 62, TX = 470 - 4.5 * TS, TY = 784;
  const LX = 880, LW = 928, LY = [318, 410, 502, 594, 704, 806];      // derivation steps (top of each)
  const ang = (m, n) => ({ q: P1.q + m * P1.theta, k: P1.k + n * P1.theta });
  const alpha = P1.q - P1.k;
  const STEPS = [
    ['one pair: a dot product', `${tex`q\cdot k = |q|\,|k|\cos\alpha`}<span class="s-ro-h">${tex`\alpha`}: the angle between them, from the content</span>`],
    [`turn the query by its position ${tex`m`}`, `${tex`q \;\to\; R(m\theta)\, q`}<span class="s-ro-h">length unchanged: only the <b>angle</b> moves</span>`],
    [`turn the key by its position ${tex`n`}`, tex`k \;\to\; R(n\theta)\, k`],
    ['the angle between changes by the offset', `${tex`q_m\cdot k_n = |q|\,|k|\cos\big(\alpha + (m-n)\,\theta\big)`}<span class="s-ro-h">offset 0: the plain content score</span>`],
    ['shift both by 3: the offset stays', `${tex`(m+3)-(n+3) = m-n`}<span class="s-ro-h">same angle, <b>same score</b></span>`],
    [`every pair ${tex`i`}: the same rule, its own speed ${tex`\theta_i`}`, `${tex`\text{score} = \textstyle\sum_i |q_i|\,|k_i|\cos\big(\alpha_i + (m-n)\,\theta_i\big)`}<span class="s-ro-h">${tex`v`} is not rotated</span>`],
  ];
  const pair = (sym, i, th) => `<span class="s-ro-pair${i === 1 ? ' one' : ''}">${sym}<i class="lab" data-build-max="4">${i === 1 ? 'pair 1' : ''}</i><i class="th" data-build="5">${th}</i></span>`;
  const row = (v) => `<div class="s-ro-row ${v}">${v === 'q' ? tex`q = \Big(` : tex`k = \Big(`}` +
    (v === 'q' ? pair(tex`q_1, q_2`, 1, tex`\theta_1`) + pair(tex`q_3, q_4`, 2, tex`\theta_2`) + `<span class="s-ro-dots">${tex`\cdots`}</span>` + pair(tex`q_{d-1}, q_d`, 3, tex`\theta_{d/2}`)
      : pair(tex`k_1, k_2`, 1, tex`\theta_1`) + pair(tex`k_3, k_4`, 2, tex`\theta_2`) + `<span class="s-ro-dots">${tex`\cdots`}</span>` + pair(tex`k_{d-1}, k_d`, 3, tex`\theta_{d/2}`)) + `${tex`\Big)`}</div>`;

  // build 6: S15's three problems answered, each with a small icon that mirrors S15's panel, now fixed
  const cellR = (x, y, cls) => `<rect class="s-ro-ic ${cls}" x="${x}" y="${y}" width="40" height="34" rx="5"/>`;
  const ICON_MIX = cellR(42, 10, 'ok') + cellR(88, 10, 'bad') + cellR(42, 52, 'bad') + cellR(88, 52, 'ok') +
    [[88, 10], [42, 52]].map(([x, y]) => `<path class="s-ro-icx" d="M${x + 6},${y + 6} L${x + 34},${y + 28} M${x + 34},${y + 6} L${x + 6},${y + 28}"/>`).join('');
  const track = (y, at) => Array.from({ length: 10 }, (_, i) => `<rect class="s-ro-ic ${i === at || i === at + 1 ? 'on' : 'slot'}" x="${4 + i * 11}" y="${y}" width="9" height="14" rx="2"/>`).join('') +
    `<rect class="s-ro-ic bar" x="118" y="${y + 1}" width="44" height="12" rx="2"/>`;
  const ICON_OFF = track(22, 2) + track(66, 7) + '<text class="s-ro-ict" x="140" y="54">=</text>';
  const ICON_LAY = [0, 1, 2].map((i) => `<rect class="s-ro-ic lay" x="20" y="${8 + i * 34}" width="96" height="26" rx="5"/>` +
    `<text class="s-ro-icrt" x="142" y="${22 + i * 34}">↻</text>`).join('');
  const ANS = [
    ['No Mixed Terms', 'position only <b>turns the angle</b>', ICON_MIX],
    ['Only the Offset', 'same words, same distance: <b>same score</b>', ICON_OFF],
    ['Every Layer', `applied to ${tex`q`} and ${tex`k`} <b>inside each block</b>`, ICON_LAY],
  ];

  Deck.slide({
    id: 's-rope',
    part: 3,
    title: 'RoPE: Rotate Instead of Add',
    cite: 'RoFormer, Su et al., 2021',
    builds: 6,
    render() {
      const slots = Array.from({ length: D.max + 1 }, (_, i) => `<div class="abs s-rope-slot" style="left:${TX + i * TS - 28}px;top:${TY - 24}px">${i}</div>` +
        `<button type="button" class="abs s-rp-hit" data-k="m" data-i="${i}" style="left:${TX + i * TS - 28}px;top:${TY - 84}px" aria-label="query position ${i}"></button>` +
        `<button type="button" class="abs s-rp-hit" data-k="n" data-i="${i}" style="left:${TX + i * TS - 28}px;top:${TY + 32}px" aria-label="key position ${i}"></button>`).join('');
      const steps = STEPS.map(([t, f], i) => `<div class="abs s-ro-step" data-i="${i}" ${i ? `data-build="${i}"` : ''} style="left:${LX}px;width:${LW}px;top:${LY[i]}px">
          <span class="s-ro-no">${i + 1}</span><div><div class="s-ro-t">${t}</div><div class="s-ro-f">${f}</div></div></div>`).join('');
      return `
        <div class="abs s-ro-rows" style="left:0;right:0;top:150px">${row('q')}${row('k')}</div>
        <svg class="abs s-rp-dials" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true"></svg>
        <div class="abs caption" style="left:${DIAL.cx - 200}px;width:400px;top:${DIAL.cy - DIAL.r - 58}px;text-align:center">pair 1 of ${tex`q`} and pair 1 of ${tex`k`}</div>
        <div class="abs s-ro-read" data-build="3" style="left:${DIAL.cx - 250}px;width:500px;top:${DIAL.cy + DIAL.r + 46}px"></div>
        <div class="abs s-ro-div" style="left:${LX - 44}px;top:310px;height:600px"></div>
        ${steps}
        <div data-build="1" data-interactive>
          ${slots}
          <div class="abs s-rope-mark q">q</div><div class="abs s-rope-mark k" data-build="2">k</div>
          <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true"><path class="s-rope-brace"/></svg>
        </div>
        <div class="abs anchor-line" data-build="5" data-build-max="5" style="left:0;right:0;top:930px;text-align:center">rotate ${tex`q`} and ${tex`k`} in every layer: the score sees the content and <b>only the offset</b> ${tex`m - n`}</div>
        <div data-build="6">
          <div class="abs s-ro-ah" style="left:${LX}px;width:${LW}px;top:316px">${tex`\text{score} = \textstyle\sum_i |q_i|\,|k_i|\cos\big(\alpha_i + (m-n)\,\theta_i\big)`}</div>
          ${ANS.map(([t, l, ic], i) => `<div class="abs s-ro-card" style="left:${LX}px;width:${LW}px;top:${392 + i * 182}px">
            <span class="s-ro-no p">${i + 1}</span><span class="ok">✓</span>
            <div class="tx"><div class="t">${t}</div><div class="l">${l}</div></div>
            <svg class="ic" width="230" height="140" viewBox="0 0 170 110" aria-hidden="true">${ic}</svg></div>`).join('')}
        </div>`;
    },
    mount(el) {
      const dials = el.querySelector('.s-rp-dials'), read = el.querySelector('.s-ro-read');
      const mq = el.querySelector('.s-rope-mark.q'), mk = el.querySelector('.s-rope-mark.k'), brace = el.querySelector('.s-rope-brace');
      const steps = [...el.querySelectorAll('.s-ro-step')];
      let b = 0, m = 0, n = 0, free = false;
      const draw = () => {
        const nn = b >= 2 || free ? n : 0, a = ang(m, nn), o = { ...DIAL, q: a.q, k: a.k };
        if (b === 0) Object.assign(o, { arc: true, arcLabel: 'α' });
        else if (b === 1 && !free) Object.assign(o, { ghost: { q: P1.q }, rot: [P1.q, a.q], rotLab: [[P1.q + 0.75 * (a.q - P1.q), 0.74, 'mθ']] });
        else if (b === 2 && !free) Object.assign(o, { ghost: { q: P1.q, k: P1.k }, rotK: [P1.k, a.k], rotLab: [[(P1.k + a.k) / 2, 0.58, 'nθ', 'k']] });
        else if (b === 4 && !free) { const g = ang(...D.presets[3]); Object.assign(o, { arc: true, ghost: { q: g.q, k: g.k } }); }
        else if (b === 3 && !free) Object.assign(o, { arc: true, ghost: { q: P1.q, k: P1.k } });
        else if (b >= 3 || free) o.arc = true;
        dials.innerHTML = C.ropeDial(o);
        read.innerHTML = `${tex`\alpha + (m-n)\,\theta`} = ${alpha}° ${m - n < 0 ? '−' : '+'} ${Math.abs(m - n)}·${P1.theta}° = <b>${alpha + (m - n) * P1.theta}°</b>`;
        mq.style.cssText = `left:${TX + m * TS - 20}px;top:${TY - 80}px`;
        mk.style.cssText = `left:${TX + n * TS - 20}px;top:${TY + 36}px`;
        const x0 = TX + Math.min(m, n) * TS, x1 = TX + Math.max(m, n) * TS;
        brace.setAttribute('d', (b >= 3 || free) && m !== n ? `M${x0},${TY - 34} V${TY - 44} H${x1} V${TY - 34}` : '');
        steps.forEach((s, i) => { s.className = `abs s-ro-step${i === b ? ' cur' : ''}${i > b || b >= 6 ? ' build-off' : ''}`; });
      };
      el.querySelectorAll('.s-rp-hit').forEach((h) => h.addEventListener('click', () => {
        if (h.dataset.k === 'm') m = +h.dataset.i; else if (b >= 2) n = +h.dataset.i; else return;
        free = true; draw();
      }));
      return { update(bb) { b = bb; [m, n] = D.presets[b]; free = false; draw(); } };
    },
  });
})();

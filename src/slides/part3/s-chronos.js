/* S22 Chronos: Time Series as Language. Compact strip (binned values · order in time · next token).
 * Phase 1, one chart changed in place (value axis already scaled by the mean of |x|), step names on the right:
 * 0 daily sales, one value per day (dots, a tick per day on the time axis), 4 weeks of context with a weekly pattern · 1–3 bins: 4, 8, 32 uniform bins, each value snaps to
 *   its bin and the series becomes a sentence of token ids (chips); the slider stays live and the step title follows it · 4 next token: T5's
 *   encoder–decoder architecture (trained from scratch on time series) gives a probability for every bin at the
 *   next day, drawn sideways on the value axis · 5 sampling repeatedly: many futures, the median and a 10–90 % band.
 * Phase 2, what it was trained on (the shared generator → samples → model loop, as on S24): 6 28 public datasets,
 *   mixed (TSMixup: random weighted sums of a few series), 10M series · 7 synthetic series (KernelSynth: linear, RBF
 *   and periodic kernels combined with + or ×, sampled from a Gaussian process), 1M series.
 * Phase 3, 8 results on 27 datasets it never saw (Chronos Figure 5, aggregated relative WQL; an arrow under the bars
 *   points to lower error: "lower is better")
 *   + the bottom line. The series, probabilities and samples are synthetic. */
(function () {
  const D = DATA.spread.chronos, X = D.context, Cn = X.length, H = D.horizon, TR = D.train;
  const MEAN = X.reduce((s, v) => s + Math.abs(v), 0) / Cn;
  const S = X.map((v) => v / MEAN);
  const CH = { x: 180, w: 1040, top: 322, bot: 700 }, Y0 = 0.62, Y1 = 1.58;
  const xOf = (t) => CH.x + 22 + (t * (CH.w - 44)) / (Cn + H - 1);
  const yOf = (s) => CH.bot - ((s - Y0) / (Y1 - Y0)) * (CH.bot - CH.top);
  const [LO, HI] = D.range;
  const RX = 1290, RW = 1808 - 1290;
  // token row (builds 1–3): one chip per day for the first NT days, each joined to its day on the time axis
  const NT = 18, TP = 36, TX0 = CH.x + 22 - TP / 2 + 2, TY = CH.bot + 64; // chips: count, pitch, first left edge, top
  const binOf = (s, B) => Math.max(0, Math.min(B - 1, Math.floor(((s - LO) / (HI - LO)) * B)));
  const centre = (j, B) => LO + ((j + 0.5) * (HI - LO)) / B;
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const gauss = (r) => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r());
  const SAMPLES = Array.from({ length: D.samples }, (_, k) => {
    const r = rng(D.seed * 1000 + k);
    let drift = 0;
    return Array.from({ length: H }, (__, h) => { drift += 0.022 * gauss(r); return S[Cn - 7 + (h % 7)] * 1.03 + drift + 0.03 * gauss(r); });
  });
  const MU = SAMPLES.reduce((a, p) => a + p[0], 0) / SAMPLES.length;
  // next-token probabilities over every bin: a smooth bump around the expected value, never exactly zero
  const probs = (B) => { const w = Array.from({ length: B }, (_, j) => 0.015 + Math.exp(-((centre(j, B) - MU) ** 2) / (2 * 0.075 ** 2))); const z = w.reduce((a, b) => a + b, 0); return w.map((v) => v / z); };
  const STAGES = [
    ['A Series', 'daily sales, <b>one value per day</b>'],
    ['4 Bins', 'each bin is <b>one word</b>: very coarse'],
    ['8 Bins', 'more words, a closer copy'],
    ['32 Bins', '<b>fine</b>: almost the real curve'],
    ['Next Token', `T5's <b>encoder–decoder</b>, trained from scratch on time series`],
    ['Sample', 'repeat: <b>many futures</b> → a forecast band'],
  ];

  // phase 2
  const smooth = (f, n = 40) => Array.from({ length: n }, (_, i) => f(i / (n - 1)));
  const MIX = [smooth((u) => 0.5 + 0.4 * Math.sin(u * 14)), smooth((u) => 0.15 + 0.7 * u), smooth((u) => 0.5 + 0.35 * Math.sin(u * 5 + 1) * (u > 0.5 ? 1 : 0.3))];
  const W = [0.5, 0.3, 0.2], MIXED = MIX[0].map((_, i) => MIX.reduce((s, m, k) => s + W[k] * m[i], 0));
  const GP = [smooth((u) => 0.45 + 0.35 * Math.sin(u * 16) * (0.4 + 0.6 * u) + 0.1 * u), smooth((u) => 0.3 + 0.5 * u + 0.12 * Math.sin(u * 20)), smooth((u) => 0.55 + 0.3 * Math.sin(u * 7) * Math.exp(-u))];
  const ROW = [512, 772], GX = 270, GW = 560, SX = 880, MX = 1380, MH = 300;
  // phase 3
  const RS = { lx: 560, x: 870, w: 560, top: 372, row: 50 };
  const KIND = { zero: 'zero-shot', trained: 'trained on these datasets', local: 'fitted per series', base: 'baseline' };

  Deck.slide({
    id: 's-chronos',
    part: 4,
    title: 'Chronos: Time Series as Language',
    cite: 'Chronos, Ansari et al., 2024',
    builds: 8,
    render() {
      const ticks = [0.8, 1.0, 1.2, 1.4].map((v) => `<line class="s-ch-grid" x1="${CH.x}" x2="${CH.x + CH.w}" y1="${yOf(v)}" y2="${yOf(v)}"/><text class="s-ch-tick" x="${CH.x - 12}" y="${yOf(v)}">${v.toFixed(1)}</text>`).join('');
      const stack = (series) => C.sampleStack(series.map((s) => C.spark(s, 150, 60)), 160, 70);
      const mapC = MX + (MH * C.archMapVB.w) / C.archMapVB.h / 2, mapY = (ROW[0] + ROW[1]) / 2;
      const rowGen = (k, title, sub, gen, samples, count) => `<div data-build="${6 + k}">
          <div class="abs s-ch-rowt" style="left:${GX}px;top:${ROW[k] - 134}px;width:${GW + 400}px">${title}<span>${sub}</span></div>
          <div class="abs pl-gen" style="left:${GX}px;top:${ROW[k] - 58}px;width:${GW}px">${gen}</div>
          <div class="abs" style="left:${SX}px;top:${ROW[k] - 50}px">${samples}</div>
          <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">
            <path class="wire" d="M${GX + GW + 8},${ROW[k]} H${SX - 10}" marker-end="url(#arr-ink)"/>
            <path class="wire" d="M${SX + 210},${ROW[k]} H${MX - 56} V${mapY + 110}"/>${k ? '' : `<path class="wire" d="M${MX - 56},${mapY + 110} H${MX - 12}" marker-end="url(#arr-ink)"/>`}
            ${C.repeatLoop(GX + GW / 2, SX + 90, ROW[k] + 62, 46, `repeat: <b>${count}</b> series`)}
          </svg></div>`;
      const mixGen = `${MIX.map((m, i) => `<span class="pl-term">${W[i]} ${tex`\times`} ${C.spark(m, 84, 44)}</span>`).join('<span class="pl-op">+</span>')}`;
      const gpGen = `<span class="pl-k">linear</span><span class="pl-op">${tex`\times`}</span><span class="pl-k">periodic</span><span class="pl-op">+</span><span class="pl-k">RBF</span>
        <span class="pl-op">${C.sym('→')}</span><span class="pl-k gp">GP</span>`;
      const xr = (v) => RS.x + (v / 1.1) * RS.w;
      const results = D.results.map((r, i) => {
        const y = RS.top + 60 + i * RS.row;
        return `<div class="abs s-ch-rn ${r.kind}" style="left:${RS.lx}px;width:${RS.x - RS.lx - 16}px;top:${y}px">${r.name}</div>
          <div class="abs s-ch-rb ${r.kind}" style="left:${RS.x}px;top:${y - 17}px;width:${xr(r.v) - RS.x}px"></div>
          <div class="abs s-ch-rv ${r.kind}" style="left:${xr(r.v) + 10}px;top:${y}px">${r.v.toFixed(3)}</div>`;
      }).join('');
      const legend = ['zero', 'trained', 'local'].map((k) => `<span><i class="${k}"></i>${KIND[k]}</span>`).join('');
      return `
        <div class="abs" style="left:0;right:0;top:158px">${C.tplStrip({ role: 'spread', kind: 'series', tok: 'binned values', pos: 'order in time', obj: 'next token' })}</div>
        <div data-build-max="5">
          <svg class="abs" width="1920" height="1080" style="left:0;top:0" aria-hidden="true">
            <g class="s-ch-bins"></g>${ticks}
            <line class="s-ch-axis" x1="${CH.x}" x2="${CH.x + CH.w}" y1="${CH.bot}" y2="${CH.bot}"/>
            <line class="s-ch-now" x1="${xOf(Cn - 0.5)}" x2="${xOf(Cn - 0.5)}" y1="${CH.top - 10}" y2="${CH.bot}"/>
            ${Array.from({ length: Cn + H }, (_, t) => `<line class="s-ch-dtick" x1="${xOf(t)}" x2="${xOf(t)}" y1="${CH.bot}" y2="${CH.bot + 7}"/>`).join('')}
            <g class="s-ch-fut"></g><path class="s-ch-line"/><g class="s-ch-dots"></g><path class="s-ch-q"/><g class="s-ch-dist"></g><g class="s-ch-lead"></g>
          </svg>
          <div class="abs caption" style="left:${CH.x - 60}px;top:${CH.top - 46}px">value (scaled)</div>
          <div class="abs caption" data-build-max="0" style="left:${xOf(0)}px;top:${CH.bot + 10}px">4 weeks of context, one step per day</div>
          <div class="abs s-ch-key" data-build="1" data-build-max="3" style="left:${RX + 30}px;width:${RW - 60}px;top:620px">
            <div><b>value</b> ${C.sym('→')} bins = <b>which token</b></div><div><b>time</b> ${C.sym('→')} days = <b>where it sits</b></div></div>
          <div class="abs caption" style="left:${xOf(Cn)}px;top:${CH.bot + 10}px">forecast</div>
          <div class="abs s-ch-toks" data-build="1" data-build-max="3" style="left:0;top:0;width:1920px;height:1080px"></div>
          ${STAGES.map(([t, s], b) => `<div ${b ? `data-build="${b}"` : ''} data-build-max="${b}">
            <div class="abs stage-title${b >= 1 && b <= 3 ? ' s-ch-bt' : ''}" style="left:${RX}px;width:${RW}px;top:322px;color:var(--spread-ink)">${t}</div>
            <div class="abs s-ch-sub${b >= 1 && b <= 3 ? ' s-ch-bs' : ''}" style="left:${RX}px;width:${RW}px;top:386px">${s}</div></div>`).join('')}
          <div class="abs s-ch-ctl" data-build="1" data-interactive style="left:${RX + 30}px;top:476px;width:${RW - 60}px">
            <label><span>bins</span><input type="range" min="${D.binsMin}" max="${D.binsMax}" step="1" aria-label="number of bins"><b class="v"></b></label>
            <div class="caption" style="display:flex;justify-content:space-between"><span>coarse</span><span>fine</span></div>
          </div>
          <div data-build="4">
            <div class="abs" style="left:${RX + RW / 2 - (330 * C.archMapVB.w) / C.archMapVB.h / 2}px;top:570px">${C.archMap({ mode: 'thumb', height: 330 })}</div>
            <div class="abs caption" style="left:${RX}px;width:${RW}px;top:910px;text-align:center">same architecture as T5, new vocabulary</div>
          </div>
        </div>
        <div data-build="6" data-build-max="7">
          <div class="abs stage-title" style="left:360px;width:1200px;top:296px">What It Was Trained On</div>
          <div class="abs" style="left:${MX}px;top:${mapY - MH / 2}px">${C.archMap({ mode: 'thumb', height: MH })}</div>
          <div class="abs caption" style="left:${mapC - 100}px;width:200px;top:${mapY + MH / 2 + 10}px;text-align:center">Chronos</div>
        </div>
        <div data-build-max="7">
          ${rowGen(0, 'Real Series, Mixed', `${TR.datasets} public datasets, a random weighted sum of a few series`, mixGen, stack([MIXED, MIX[1], MIX[0]]), TR.mixups)}
          ${rowGen(1, 'Synthetic Series', 'random kernels combined, then a Gaussian-process sample', gpGen, stack(GP), TR.synthetic)}
        </div>
        <div data-build="8">
          <div class="abs stage-title" style="left:360px;width:1200px;top:290px">${D.zeroShot} Datasets It Never Saw</div>
          <div class="abs s-ch-legend" style="left:360px;width:1200px;top:358px">${legend}</div>
          ${results}
          <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">
            <path class="s-ch-better" d="M${RS.x + 130},${RS.top + 62 + D.results.length * RS.row} H${RS.x + 6}" marker-end="url(#arr-graphite)"/></svg>
          <div class="abs s-ch-betterlab" style="left:${RS.x + 142}px;top:${RS.top + 46 + D.results.length * RS.row}px">lower is <b>better</b></div>
          <div class="abs caption" style="left:${RS.x}px;width:${RS.w}px;top:${RS.top + 76 + D.results.length * RS.row}px;text-align:center">forecast error, relative to seasonal naive (= 1)</div>
          <div class="abs anchor-line" style="left:0;right:0;top:922px;text-align:center"><b>zero-shot</b>, it is close to the best models <b>trained on these datasets</b></div>
        </div>`;
    },
    mount(el) {
      const bins = el.querySelector('.s-ch-bins'), line = el.querySelector('.s-ch-line'), q = el.querySelector('.s-ch-q');
      const dist = el.querySelector('.s-ch-dist'), fut = el.querySelector('.s-ch-fut'), toks = el.querySelector('.s-ch-toks');
      const dots = el.querySelector('.s-ch-dots'), lead = el.querySelector('.s-ch-lead');
      const range = el.querySelector('input[type=range]'), val = el.querySelector('.s-ch-ctl .v');
      // the bin steps' title and subtitle follow the slider (presets 4, 8, 32 give the three stage texts)
      const binTitles = [...el.querySelectorAll('.s-ch-bt')], binSubs = [...el.querySelectorAll('.s-ch-bs')];
      const binSub = (B) => STAGES[B < D.bins[1] ? 1 : B < D.bins[2] ? 2 : 3][1];
      let b = 0;
      const path = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
      const step = (vals, t0) => vals.map((s, i) => [[xOf(t0 + i - 0.5), yOf(s)], [xOf(t0 + i + 0.5), yOf(s)]]).flat();
      const draw = () => {
        const B = +range.value;
        val.textContent = B;
        binTitles.forEach((t) => { t.textContent = `${B} Bins`; });
        binSubs.forEach((t) => { t.innerHTML = binSub(B); });
        line.setAttribute('d', path(S.map((s, t) => [xOf(t), yOf(s)])));
        line.style.cssText = b >= 1 ? 'opacity:.3' : '';
        let s = '';
        if (b >= 1) for (let j = 0; j < B; j++) {
          const y1 = yOf(LO + ((j + 1) * (HI - LO)) / B), y0 = yOf(LO + (j * (HI - LO)) / B);
          s += `<rect class="s-ch-band${j % 2 ? ' odd' : ''}" x="${CH.x}" y="${y1}" width="${CH.w}" height="${y0 - y1}"/>`;
        }
        bins.innerHTML = s;
        q.setAttribute('d', b >= 1 ? path(step(S.map((v) => centre(binOf(v, B), B)), 0)) : '');
        dots.innerHTML = b === 0 ? S.map((v, t) => `<circle class="s-ch-dot" cx="${xOf(t).toFixed(1)}" cy="${yOf(v).toFixed(1)}" r="5"/>`).join('') : '';
        // one token per day: chip k sits under day k, a thin leader joins them; the day number is the token's position
        const tok = b >= 1 && b <= 3;
        lead.innerHTML = tok ? S.slice(0, NT).map((_, k) => `<path class="s-ch-leader" d="M${xOf(k).toFixed(1)},${CH.bot + 9} L${TX0 + k * TP + TP / 2 - 2},${TY - 4}"/>`).join('') : '';
        toks.innerHTML = tok ? `<span class="abs s-ch-tl" style="left:${CH.x - 86}px;top:${TY + 4}px">token</span>` +
          S.slice(0, NT).map((v, k) => `<span class="abs s-ch-tok" style="left:${TX0 + k * TP}px;top:${TY}px;width:${TP - 4}px">${binOf(v, B) + 1}</span>` +
            `<span class="abs s-ch-pos" style="left:${TX0 + k * TP}px;top:${TY + 42}px;width:${TP - 4}px">${k + 1}</span>`).join('') +
          `<span class="abs s-ch-tl" style="left:${TX0 + NT * TP + 4}px;top:${TY + 4}px">…</span>` +
          `<span class="abs s-ch-tl" style="left:${CH.x - 86}px;top:${TY + 44}px">day</span>` : '';
        if (b === 4) {
          const p = probs(B), top = p.indexOf(Math.max(...p)), x0 = xOf(Cn - 0.5) + 6;
          dist.innerHTML = `<line class="s-ch-pax" x1="${x0}" x2="${x0}" y1="${yOf(HI)}" y2="${yOf(LO)}"/>` + p.map((v, j) => {
            const y1 = yOf(LO + ((j + 1) * (HI - LO)) / B), y0 = yOf(LO + (j * (HI - LO)) / B);
            return `<rect class="s-ch-pbar${j === top ? ' top' : ''}" x="${x0}" y="${y1 + 0.5}" width="${Math.max(3, (v / p[top]) * 230)}" height="${Math.max(1, y0 - y1 - 1)}"/>`;
          }).join('') + `<text class="s-ch-plab" x="${x0 + 238}" y="${(yOf(LO + ((top + 1) * (HI - LO)) / B) + yOf(LO + (top * (HI - LO)) / B)) / 2}">p = ${C.fmt(p[top], 2)}</text>`;
        } else dist.innerHTML = '';
        if (b >= 5) {
          const deq = SAMPLES.map((pth) => pth.map((v) => centre(binOf(v, B), B)));
          const qt = (h, qq) => { const a = deq.map((pth) => pth[h]).sort((u, v) => u - v); return a[Math.round(qq * (a.length - 1))]; };
          const lo = Array.from({ length: H }, (_, h) => qt(h, 0.1)), hi = Array.from({ length: H }, (_, h) => qt(h, 0.9)), med = Array.from({ length: H }, (_, h) => qt(h, 0.5));
          const band = `M${lo.map((v, h) => `${xOf(Cn + h).toFixed(1)},${yOf(v).toFixed(1)}`).join(' L')} L${hi.map((v, h) => `${xOf(Cn + h).toFixed(1)},${yOf(v).toFixed(1)}`).reverse().join(' L')} Z`;
          fut.innerHTML = `<path class="s-ch-band80" d="${band}"/>` + deq.map((pth) => `<path class="s-ch-sample" d="${path(pth.map((v, h) => [xOf(Cn + h), yOf(v)]))}"/>`).join('') +
            `<path class="s-ch-med" d="${path(med.map((v, h) => [xOf(Cn + h), yOf(v)]))}"/>`;
        } else fut.innerHTML = '';
      };
      range.addEventListener('input', draw);
      return {
        update(bb) {
          b = bb;
          range.value = D.bins[Math.min(Math.max(b, 1), 3) - 1];
          draw();
        },
      };
    },
  });
})();

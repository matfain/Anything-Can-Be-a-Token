/* S10 In-Context Learning. GPT-3's Figure 2.1, redrawn as two halves.
 * Left, Fine-tuning: examples go into the model, with a gradient update after each (the weights change).
 * Right, In-Context: one prompt window that grows, fed to GPT-3 with its weights fixed (lock), output "fromage".
 * Build 0 = Fine-tuning · 1 Zero-shot (task description + "cheese =>") · 2 One-shot (+ one example) ·
 * 3 Few-shot (+ two more) · 4 the halves give way to the TriviaQA chart (Table H.1):
 * accuracy against the 8 model sizes for zero-, one- and few-shot, the fine-tuned state of the art dashed.
 * Prompt lines are shown or removed with el.hidden in update(b); the window is centred on the arrow's line. */
(function () {
  const D = DATA.language.icl, T = D.triviaqa;
  const MID = 572; // the pipeline line of both halves
  // left half (x 112–860)
  const EX_X = 124, EX_W = 446, EX_Y = [492, 572, 652];
  const LBH = 230, LBW = C.tplBlockW(LBH), LBX = 676;
  // right half (x 940–1808)
  const WIN = { x: 940, w: 492 }; // centred on MID, grows up and down
  const RBH = 130, RBW = C.tplBlockW(RBH), RBX = 1486, OUT_X = 1630;
  // prompt lines: [kind, text, first build it appears in]
  const LINES = [['task', D.task, 1], ['ex', D.examples[0], 2], ['ex', D.examples[1], 3], ['ex', D.examples[2], 3], ['prompt', D.prompt, 1]];
  const MODES = ['Zero-shot', 'One-shot', 'Few-shot'];

  // chart: x = the 8 sizes (evenly spaced), y = accuracy 0–80
  const CH = { x: 420, w: 1060, top: 340, bot: 820 }, YMAX = 80;
  const xOf = (i) => CH.x + 40 + i * ((CH.w - 80) / (T.sizes.length - 1));
  const yOf = (v) => CH.bot - (v / YMAX) * (CH.bot - CH.top);
  const SERIES = [['zero', 'zero-shot', 0, 16], ['one', 'one-shot', 1, 2], ['few', 'few-shot', 2, -14]]; // key, label, style, label nudge

  const lock = (x, y) => `<g transform="translate(${x - 15},${y - 18})"><path d="M7 14 V9 A8 8 0 0 1 23 9 V14" fill="none" stroke="var(--ink)" stroke-width="3"/>` +
    `<rect x="3" y="14" width="24" height="20" rx="4" fill="var(--ink)"/><circle cx="15" cy="23" r="2.6" fill="var(--paper)"/></g>`;

  const chart = () => {
    let ch = [0, 20, 40, 60, 80].map((v) => `<line class="s-icl-grid" x1="${CH.x}" x2="${CH.x + CH.w}" y1="${yOf(v)}" y2="${yOf(v)}"/>` +
      `<text class="s-icl-tick" x="${CH.x - 14}" y="${yOf(v)}">${v}</text>`).join('');
    ch += `<line class="s-icl-axis" x1="${CH.x}" x2="${CH.x + CH.w}" y1="${CH.bot}" y2="${CH.bot}"/>`;
    ch += T.sizes.map((s, i) => `<text class="s-icl-xl" x="${xOf(i)}" y="${CH.bot + 34}">${s}</text>`).join('');
    ch += `<line class="s-icl-sota" x1="${CH.x}" x2="${CH.x + CH.w}" y1="${yOf(T.sota)}" y2="${yOf(T.sota)}"/>`;
    let labs = '';
    SERIES.forEach(([key, label, st, nudge]) => {
      const pts = T[key].map((v, i) => [xOf(i), yOf(v)]);
      ch += `<path class="s-icl-ser s${st}" d="M${pts.map((p) => p.join(',')).join(' L')}"/>`;
      ch += pts.map(([x, y], i) => `<circle class="s-icl-pt s${st}${key === 'few' && i === pts.length - 1 ? ' hl' : ''}" cx="${x}" cy="${y}" r="${key === 'few' && i === pts.length - 1 ? 11 : 7}"/>`).join('');
      const [lx, ly] = pts[pts.length - 1];
      labs += `<div class="abs s-icl-slab s${st}${key === 'few' ? ' top' : ''}" style="left:${lx + 40}px;top:${ly + nudge}px">${T[key][T[key].length - 1].toFixed(1)}</div>`; // values only: the legend names the lines
    });
    // legend: a sample of each line style (upper left, where the curves are low)
    const LG = { x: CH.x + 40, y: yOf(T.sota) + 56, dy: 46 };
    const LEG = [['few', 'few-shot: a few examples', 2], ['one', 'one-shot: one example', 1], ['zero', 'zero-shot: no examples', 0]];
    ch += `<rect class="s-icl-legbox" x="${LG.x - 22}" y="${LG.y - 30}" width="400" height="${LEG.length * LG.dy + 14}" rx="10"/>`;
    LEG.forEach(([, , st], i) => { const y = LG.y + i * LG.dy; ch += `<line class="s-icl-ser s${st}" x1="${LG.x}" x2="${LG.x + 70}" y1="${y}" y2="${y}"/><circle class="s-icl-pt s${st}" cx="${LG.x + 35}" cy="${y}" r="7"/>`; });
    labs += LEG.map(([, t], i) => `<div class="abs s-icl-leg" style="left:${LG.x + 90}px;top:${LG.y + i * LG.dy}px">${t}</div>`).join('');
    return `
      <div class="abs stage-title" style="left:560px;width:800px;top:170px">It Grows With Scale</div>
      <div class="abs stage-sub" style="left:410px;width:1100px;top:236px">TriviaQA, the same 8 models, no fine-tuning</div>
      <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">${ch}</svg>
      ${labs}
      <div class="abs caption" style="left:${CH.x + 14}px;top:${yOf(T.sota) - 40}px">fine-tuned state of the art <b class="s-icl-num">${T.sota.toFixed(1)}</b></div>
      <div class="abs caption" style="left:${CH.x - 70}px;top:${CH.top - 58}px">accuracy (%) ${tex`\uparrow`}</div>
      <div class="abs caption" style="left:${CH.x}px;width:${CH.w}px;top:${CH.bot + 62}px;text-align:center">parameters</div>`;
  };

  Deck.slide({
    id: 's-icl',
    part: 2,
    title: 'In-Context Learning',
    cite: 'GPT-3, Brown et al., 2020',
    builds: 4,
    render() {
      const stage = (x, w, title, sub, color) =>
        `<div class="abs stage-title" style="left:${x}px;width:${w}px;top:200px;color:${color}">${title}</div>` +
        `<div class="abs stage-sub" style="left:${x}px;width:${w}px;top:266px">${sub}</div>`;
      const wire = (d) => `<path class="wire" d="${d}" marker-end="url(#arr-ink)"/>`;
      // left: examples → model, with a gradient update looping back into it
      const lTop = MID - LBH / 2, lx1 = LBX + LBW * 0.72, lx2 = LBX + LBW * 0.28;
      const left = `
        ${D.examples.map((e, i) => `<div class="abs s-icl-line ex" style="left:${EX_X}px;width:${EX_W}px;top:${EX_Y[i] - 22}px">${C.esc(e)}</div>`).join('')}
        <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">
          ${EX_Y.map((y) => wire(`M${EX_X + EX_W + 8},${y} C${LBX - 50},${y} ${LBX - 60},${MID} ${LBX - 10},${MID}`)).join('')}
          <path class="s-icl-loop" d="M${lx1},${lTop - 6} C${lx1 + 10},${lTop - 96} ${lx2 - 10},${lTop - 96} ${lx2},${lTop - 10}" marker-end="url(#arr-ink)"/>
        </svg>
        <div class="abs" style="left:${LBX}px;top:${lTop}px">${C.tplBlock(LBH, 'thumb')}</div>
        <div class="abs s-icl-pill" style="left:${LBX + LBW / 2}px;top:${lTop - 78}px;transform:translate(-50%,-50%)">gradient update</div>
        <div class="abs caption" style="left:${LBX + LBW / 2}px;top:${lTop + LBH + 16}px;transform:translateX(-50%);white-space:nowrap">after every example</div>`;
      // right: the growing prompt window → GPT-3 (weights fixed) → output
      const right = `
        <div class="abs s-icl-modes" style="left:${WIN.x}px;width:${WIN.w}px;top:342px">${MODES.map((m, i) => `<span class="s-icl-mode" data-i="${i}">${m}</span>`).join('')}</div>
        <div class="abs s-icl-win" style="left:${WIN.x}px;width:${WIN.w}px;top:${MID}px;transform:translateY(-50%)">
          ${LINES.map(([k, t, b]) => `<div class="s-icl-row" data-b="${b}"><span class="s-icl-ln"></span><span class="s-icl-line ${k}">${C.esc(t)}</span></div>`).join('')}
        </div>
        <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">
          ${wire(`M${WIN.x + WIN.w + 8},${MID} H${RBX - 10}`)}
          ${wire(`M${RBX + RBW + 8},${MID} H${OUT_X - 10}`)}
          ${lock(RBX + RBW / 2, MID - RBH / 2 - 26)}
          ${C.chip({ cx: OUT_X + C.chipW(D.output) / 2, cy: MID, text: D.output, role: 'src', cls: 's-icl-out' })}
        </svg>
        <div class="abs" style="left:${RBX}px;top:${MID - RBH / 2}px">${C.tplBlock(RBH, 'thumb')}</div>
        <div class="abs caption" style="left:${RBX + RBW / 2}px;top:${MID + RBH / 2 + 14}px;transform:translateX(-50%);white-space:nowrap">GPT-3, weights fixed</div>`;
      return `
        <div data-build-max="3">
          ${stage(112, 748, 'Fine-tuning', 'the examples <b>change the weights</b>', 'var(--ink)')}
          ${left}
          <svg class="abs" data-build="1" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true"><line class="s-icl-div" x1="900" x2="900" y1="200" y2="790"/></svg>
          <div data-build="1">
            ${stage(940, 868, 'In-Context', 'the examples <b>go in the prompt</b>', 'var(--text-ink)')}
            ${right}
          </div>
        </div>
        <div data-build="4">${chart()}</div>`;
    },
    mount(el) {
      const rows = [...el.querySelectorAll('.s-icl-row')], modes = [...el.querySelectorAll('.s-icl-mode')];
      return {
        update(b) {
          const k = Math.min(Math.max(b, 1), 3); // at build 0 the right half is hidden; it opens on the zero-shot prompt
          let n = 0;
          rows.forEach((r) => {
            r.hidden = +r.dataset.b > k;
            r.querySelector('.s-icl-ln').textContent = r.hidden ? '' : ++n;
          });
          modes.forEach((m, i) => { m.className = 's-icl-mode' + (i === k - 1 ? ' on' : ''); });
        },
      };
    },
  });
})();

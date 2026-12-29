/* S33 RT-2: Robot Actions as Tokens. Compact strip (image + words + actions · as in the VLM · next token (action)).
 * Step column with phase tags. Robot-camera frames: RT-1 Fig. 1 (task "pick apple from top drawer and place on
 * counter"); the web example photo: RT-2 Fig. 2.
 * 0 TASK: a vision-language-action model (VLA, RT-2 §3): the robot's camera image + a task → a VLM → an action.
 * 1 INPUT: the camera image and a fixed question; only the task changes (§3.2: "Q: what action should the robot
 *   take to [task]? A:").
 * 2 OUTPUT: 8 numbers: done?, the hand's move Δx Δy Δz, its turn Δroll Δpitch Δyaw, the gripper's opening; each
 *   continuous value cut into 256 bins → 0–255 (§3.2; numbers synthetic).
 * 3 TRAINING: people steered the robots with VR remotes (RT-1 Appendix); each recorded frame with its action
 *   becomes one question–answer example, mixed with web data (co-fine-tuning, §3.2); 130k demonstrations, 700+
 *   tasks, 13 robots, 17 months (RT-1; RT-2 §4.1).
 * 4 USE: a closed loop at 1–3 Hz; decoding is restricted to action tokens (§3.2–3.3).
 * 5 RESULT: Tables 4–5, RT-1 vs RT-2-PaLI-X-55B + the paper's phrase. */
(function () {
  const D = DATA.frontiers.rt2;
  const arrow = (x1, x2, y) => `<path class="wire" d="M${x1},${y} H${x2 - 12}" marker-end="url(#arr-ink)"/>`;
  const cap = (x, y, t) => `<div class="abs caption s-clip-enc" style="left:${x}px;top:${y}px">${t}</div>`;
  const svg = (inner) => `<svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">${inner}</svg>`;
  const chips = (vals, cls = 'gen') => vals.map((v) => `<span class="s-mm-chip ${cls}">${v}</span>`).join('');
  // spine geometry (builds 0–2)
  const V = { x: 112, y: 300, w: 300, h: 240 }, SY = V.y + V.h / 2;
  const M = { x: 480, h: 220 }, MW = C.tplBlockW(220), OX = M.x + MW + 60;
  const QY = 700;
  // a person with two remotes (teleoperation)
  const person = `<svg width="130" height="170" viewBox="0 0 130 170" aria-hidden="true"><circle cx="65" cy="30" r="20" class="s-rt-p"/>
    <path d="M30 160 V96 Q30 62 65 62 Q100 62 100 96 V160 Z" class="s-rt-p"/><path d="M38 98 L18 120 M92 98 L112 120" class="s-rt-pl"/>
    <rect x="6" y="116" width="22" height="30" rx="6" class="s-rt-rem"/><rect x="102" y="116" width="22" height="30" rx="6" class="s-rt-rem"/></svg>`;
  // a ruler: one action value cut into bins, one bin lit
  const ruler = () => {
    const W = 380, n = 32, hi = 17;
    let s = '';
    for (let i = 0; i <= n; i++) s += `<line class="s-rt-tick" x1="${10 + (i * W) / n}" x2="${10 + (i * W) / n}" y1="${i % 8 ? 22 : 14}" y2="34"/>`;
    return `<svg width="${W + 20}" height="70" aria-hidden="true"><line class="s-rt-axis" x1="10" x2="${W + 10}" y1="34" y2="34"/>${s}` +
      `<rect class="s-rt-bin" x="${10 + (hi * W) / n}" y="10" width="${W / n}" height="28"/>` +
      `<text class="s-rt-lab" x="10" y="62">0</text><text class="s-rt-lab" x="${W + 10}" y="62">255</text></svg>`;
  };
  const CH = { x: 330, base: 790, h: 400, bw: 110, gap: 16, gg: 120 }, yv = (v) => CH.base - (v / 100) * CH.h;

  Deck.slide({
    id: 's-rt2',
    part: 6,
    title: 'RT-2: Robot Actions as Tokens',
    cite: 'RT-2, Brohan et al., 2023 · RT-1, Brohan et al., 2022',
    builds: 5,
    render() {
      // output chips with group brackets (build 2)
      const CX = OX, CWD = 68;
      // symbols above the chips, underbraces + group names below
      const GL = ['stop?', 'Δ position', 'Δ rotation', 'gripper'], yb = SY + 28;
      const brace = (x1, x2) => { const xm = (x1 + x2) / 2, r = Math.min(10, (x2 - x1) / 4); return `<path class="s-rt-brace" d="M${x1},${yb} Q${x1},${yb + 10} ${x1 + r},${yb + 10} H${xm - r} Q${xm},${yb + 10} ${xm},${yb + 20} Q${xm},${yb + 10} ${xm + r},${yb + 10} H${x2 - r} Q${x2},${yb + 10} ${x2},${yb}"/>`; };
      const syms = D.action.map((a, i) => `<div class="abs s-rt-sym" style="left:${CX + i * CWD - 6}px;width:${CWD + 4}px;top:${SY - 58}px">${a.l === 'done?' ? 'stop' : a.l}</div>`).join('');
      const groups = svg(D.groups.map((g) => brace(CX + g.from * CWD + 2, CX + (g.to + 1) * CWD - 10)).join('')) +
        D.groups.map((g, i) => { const xm = CX + ((g.from + g.to + 1) * CWD) / 2 - 4; return `<div class="abs s-rt-grp" style="left:${xm - 90}px;width:180px;top:${yb + 26}px">${GL[i]}</div>`; }).join('');
      // results chart (build 5)
      let bars = '', labs = '';
      D.results.forEach((g, gi) => {
        const gx = CH.x + gi * (2 * CH.bw + CH.gap + CH.gg);
        [['rt1', 'RT-1', 'b'], ['rt2', 'RT-2', 'w']].forEach(([k, n, c], i) => {
          const x = gx + i * (CH.bw + CH.gap), v = g[k];
          bars += `<rect class="s-rt-bar ${c}" x="${x}" y="${yv(v)}" width="${CH.bw}" height="${CH.base - yv(v)}" rx="4"/>`;
          labs += `<div class="abs s-rt-v ${c}" style="left:${x}px;width:${CH.bw}px;top:${yv(v) - 40}px">${v}%</div>` +
            `<div class="abs s-rt-n ${c}" style="left:${x - 10}px;width:${CH.bw + 20}px;top:${CH.base + 8}px">${n}</div>`;
        });
        labs += `<div class="abs s-tb-rg" style="left:${gx - 30}px;width:${2 * CH.bw + CH.gap + 60}px;top:${CH.base + 44}px">${g.label}</div>`;
      });
      // loop geometry (build 4)
      const L = { cam: [330, 600], mod: [720, 390], act: [1080, 600], arm: [720, 790] };
      return `
        <div class="abs" style="left:0;right:0;top:158px">${C.tplStrip({ role: 'gen', kind: 'robot', tok: 'image + words + actions', pos: 'as in the VLM', obj: 'next token (action)' })}</div>

        <div data-build-max="2">
          <img class="abs s-rt-view" src="${DATA.media[D.views[0]]}" alt="" style="left:${V.x}px;top:${V.y}px;width:${V.w}px;height:${V.h}px">
          ${cap(V.x + V.w / 2, V.y + V.h + 8, 'the robot’s camera')}
          <div class="abs" style="left:${M.x}px;top:${SY - M.h / 2}px">${C.tplBlock(M.h, 'thumb')}</div>
          ${cap(M.x + MW / 2, SY + M.h / 2 + 8, 'vision-language model')}
          <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">${arrow(V.x + V.w + 8, M.x, SY)}${arrow(M.x + MW + 8, OX, SY)}</svg>
          <div class="abs s-rt-out" data-build-max="1" style="left:${OX}px;top:${SY - 36}px">an action</div>
          <div data-build="1">
            <div class="abs s-rt-q2" style="left:${V.x}px;top:${QY - 30}px">Q: what action should the robot take to <span class="s-rt-slot">${D.task}</span>? A:</div>
            <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true"><path class="wire" d="M${M.x + MW / 2},${QY - 40} V${SY + M.h / 2 + 40}" marker-end="url(#arr-ink)"/></svg>
          </div>
          <div data-build="2">
            <div class="abs s-rt-act" style="left:${CX}px;top:${SY - 24}px">${D.action.map((a) => `<span class="s-mm-chip gen">${a.v}</span>`).join('')}</div>
            ${syms}${groups}
          </div>
        </div>

        <div data-build="3" data-build-max="3">
          <div class="abs" style="left:112px;top:330px">${person}</div>
          <div class="abs caption" style="left:92px;width:170px;top:510px;text-align:center;line-height:1.25">a person steers<br>with VR remotes</div>
          ${D.views.map((k, i) => `<img class="abs s-rt-view sm" src="${DATA.media[k]}" alt="" style="left:${300 + i * 210}px;top:350px;width:190px;height:152px">` +
            `<div class="abs s-mm-seq s-rt-ep" style="left:${300 + i * 210}px;top:512px">${chips(D.episodeActions[i])}</div>`).join('')}
          <div class="abs caption" style="left:300px;width:820px;top:310px;text-align:center">one recorded episode: “${D.task}”</div>
          <div class="abs s-rt-cl" style="left:112px;width:100px;top:680px">robot</div>
          <div class="abs s-rt-card" style="left:226px;top:640px;height:112px;width:706px"><img src="${DATA.media[D.views[1]]}" alt="" style="width:110px;height:88px">
            <div class="s-rt-cq">Q: what action should the robot take to pick apple…? A: ${chips(D.episodeActions[1])}</div></div>
          <div class="abs s-rt-cl" style="left:112px;width:100px;top:806px">web</div>
          <div class="abs s-rt-card" style="left:226px;top:780px;height:84px;width:706px"><img src="${DATA.media[D.web.photo]}" alt="" style="width:110px;height:62px">
            <div class="s-rt-cq">Q: ${D.web.q} A: ${chips([D.web.a])}</div></div>
          <div class="abs" style="left:1130px;top:${761 - 100}px">${C.tplBlock(200, 'thumb')}</div>
          ${cap(1130 + C.tplBlockW(200) / 2, 869, 'one model, one loss')}
          <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">
            ${arrow(250, 300, 426)}
            <path class="s-rt-brk" d="M300,${556} V${566} H${300 + 4 * 210 - 20} V${556}"/>
            <path class="wire" d="M${300 + (4 * 210 - 20) / 2},${566} V${640 - 6}" marker-end="url(#arr-ink)"/>
            <path class="wire" d="M${112 + 820},${696} H${972} V${822} H${112 + 820} M${972},${761} H${1130 - 2}" marker-end="url(#arr-ink)"/>
          </svg>
          <div class="abs caption" style="left:${300 + (4 * 210 - 20) / 2 + 14}px;top:${582}px">each frame → one example</div>
        </div>

        <div data-build="4" data-build-max="4">
          <img class="abs s-rt-view" src="${DATA.media[D.views[1]]}" alt="" style="left:${L.cam[0] - 110}px;top:${L.cam[1] - 88}px;width:220px;height:176px">
          ${cap(L.cam[0], L.cam[1] + 96, 'camera image')}
          <div class="abs" style="left:${L.mod[0] - C.tplBlockW(150) / 2}px;top:${L.mod[1] - 75}px">${C.tplBlock(150, 'thumb')}</div>
          ${cap(L.mod[0], L.mod[1] + 82, 'RT-2')}
          <div class="abs s-mm-seq" style="left:${L.act[0] - 130}px;top:${L.act[1] - 22}px">${chips(D.action.slice(0, 4).map((a) => a.v))}<span class="s-ast-dots">…</span></div>
          ${cap(L.act[0], L.act[1] + 30, '8 action tokens')}
          <img class="abs s-rt-view" src="${DATA.media[D.views[2]]}" alt="" style="left:${L.arm[0] - 100}px;top:${L.arm[1] - 70}px;width:200px;height:160px">
          ${cap(L.arm[0], L.arm[1] + 96, 'the arm moves')}
          <div class="abs s-rt-rate" style="left:${L.mod[0] - 150}px;width:300px;top:${(L.mod[1] + L.arm[1]) / 2 - 10}px">${D.rate} times a second</div>
          <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">
            <path class="wire" d="M${L.cam[0]},${L.cam[1] - 96} C${L.cam[0]},${L.mod[1]} ${L.mod[0] - 140},${L.mod[1]} ${L.mod[0] - 70},${L.mod[1]}" marker-end="url(#arr-ink)"/>
            <path class="wire" d="M${L.mod[0] + 70},${L.mod[1]} C${L.act[0] - 40},${L.mod[1]} ${L.act[0]},${L.mod[1] + 60} ${L.act[0]},${L.act[1] - 36}" marker-end="url(#arr-ink)"/>
            <path class="wire" d="M${L.act[0]},${L.act[1] + 60} C${L.act[0]},${L.arm[1]} ${L.arm[0] + 160},${L.arm[1]} ${L.arm[0] + 112},${L.arm[1]}" marker-end="url(#arr-ink)"/>
            <path class="wire" d="M${L.arm[0] - 112},${L.arm[1]} C${L.cam[0] + 170},${L.arm[1]} ${L.cam[0] + 190},${L.cam[1] + 40} ${L.cam[0] + 124},${L.cam[1] + 40}" marker-end="url(#arr-ink)"/>
          </svg>
        </div>

        <div data-build="5">
          <div class="abs caption" style="left:${CH.x - 80}px;top:${CH.base - CH.h - 50}px">success rate ${tex`\uparrow`}</div>
          <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">
            ${[0, 25, 50, 75, 100].map((v) => `<line class="s-tb-grid" x1="${CH.x - 20}" x2="${CH.x + 6 * CH.bw + 3 * CH.gap + 2 * CH.gg + 20}" y1="${yv(v)}" y2="${yv(v)}"/><text class="s-tb-tick" x="${CH.x - 30}" y="${yv(v)}">${v}</text>`).join('')}
            ${bars}</svg>
          ${labs}
        </div>

        ${C.mmRight(0, 0, 'Vision-Language-Action', 'a VLM whose answers are actions',
          C.mmBullets(['VLA: <b>vision-language-action</b>', 'a VLM that <b>outputs actions</b>']), { tag: 'task' })}
        ${C.mmRight(1, 1, 'The Input', 'its camera image + a fixed question',
          C.mmBullets(['the <b>robot’s camera</b> image', 'a <b>fixed</b> question', 'only the <b>task</b> changes']), { tag: 'input' })}
        ${C.mmRight(2, 2, 'The Output: 8 Numbers', 'one small move of the hand',
          ruler() + C.mmBullets(['<b>Δ</b>: change from current pose', `each value → one of <b>${D.bins} bins</b>`, 'gripper: how <b>open</b> (absolute)']), { tag: 'output' })}
        ${C.mmRight(3, 3, 'Learned From People', 'recorded demonstrations',
          C.mmBullets(['people <b>steer</b> via VR remotes', 'frame + action → <b>one example</b>', `<b>${D.data.demos}</b> recordings, ${D.data.tasks} tasks`, 'mixed with <b>web</b> Q&amp;A']), { tag: 'training' })}
        ${C.mmRight(4, 4, 'Using It: A Loop', 'see, write an action, move, repeat',
          C.mmBullets([`<b>${D.rate}</b> actions per second`, 'only <b>action tokens</b> allowed', 'stops when it writes <b>done</b>']), { tag: 'use' })}
        ${C.mmRight(5, null, 'Results', 'success rate in real trials',
          `<div class="s-ch-legend s-wh-leg"><span><i class="b"></i>RT-1 (robot data only)</span></div><div class="s-ch-legend s-wh-leg"><span><i class="s-rt-li"></i>RT-2 (55B)</span></div>` + C.mmBullets(['web knowledge <b>transfers</b>']), { tag: 'result' })}
        <div class="abs anchor-line" data-build="5" style="left:0;right:0;top:934px;text-align:center">“robot actions as <b>another language</b>”</div>`;
    },
  });
})();

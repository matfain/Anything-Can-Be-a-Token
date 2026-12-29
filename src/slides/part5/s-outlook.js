/* S35 Where It's Going. Five tiles, one per build: a visual, current examples, what the tokens are, one line.
 * 0 Physical AI (π0, Gemini Robotics, NVIDIA GR00T; photo: RT-2 Fig. 2) · 1 Agents (coding and computer-use agents;
 *   drawn terminal) · 2 World models (Genie 3, NVIDIA Cosmos; frames from Genie Fig. 1, 2024: 11B, 30,000 hours) ·
 * 3 Video and music (Veo 3, Sora 2 · Suno, Lyria; mostly diffusion over space-time patches; drawn) ·
 * 4 Reasoning, food for thought (OpenAI o1, DeepSeek-R1; drawn) + the bottom line.
 * Examples are named only (no numbers) except Genie's, which come from its paper. */
(function () {
  const W = 320, H = 420, G = 24, TOP = 320;
  const POS = [0, 1, 2, 3, 4].map((i) => [112 + i * (W + G), TOP]);
  const chip = (t, c) => `<span class="s-mm-chip ${c}">${t}</span>`;
  const tile = (i, vis, title, ex, toks, line) => `<div class="abs s-ol2" data-build="${i}" style="left:${POS[i][0]}px;top:${POS[i][1]}px;width:${W}px;height:${H}px">
      <div class="s-ol2-v">${vis}</div>
      <div class="s-ol2-x"><div class="s-ol2-t">${title}</div><div class="s-ol2-e">${ex}</div>
        <div class="s-ol2-k">${toks}</div><div class="s-ol2-l">${line}</div></div></div>`;
  const term = `<div class="s-ol2-term"><div class="s-ol2-bar"><i></i><i></i><i></i></div>
      <div class="c">think: tests fail</div><div class="a">run_tests()</div><div class="o">→ 2 failed</div>
      <div class="a">edit(parser.py)</div><div class="o">→ all pass ✓</div></div>`;
  const media = () => {
    let d = '';
    for (let k = 0; k <= 300; k++) { const t = k / 300, a = 0.2 + 0.8 * Math.abs(Math.sin(t * Math.PI * 3)) ** 2; d += `${k ? 'L' : 'M'}${(14 + t * 260).toFixed(1)},${(130 - 22 * a * Math.sin(k * 1.7)).toFixed(1)} `; }
    const fr = [0, 1, 2].map((i) => `<rect x="${14 + i * 90}" y="18" width="80" height="62" rx="5" class="s-ol-fr" style="fill:color-mix(in srgb,var(--image) ${24 + i * 14}%,var(--paper))"/>` +
      `<circle cx="${36 + i * 94}" cy="40" r="9" class="s-ol-sun"/><path d="M${18 + i * 90},76 L${42 + i * 90},${56 - i * 3} L${64 + i * 90},70 L${90 + i * 90},50 V78 H${18 + i * 90} Z" class="s-ol-hill"/>`).join('');
    return `<svg width="288" height="200" viewBox="0 0 288 200" aria-hidden="true">${fr}<line x1="14" x2="274" y1="130" y2="130" class="s-ast-axis"/><path d="${d}" class="s-ast-wave"/>` +
      `<text x="60" y="192" class="s-ol2-note">♪</text><text x="134" y="180" class="s-ol2-note">♫</text><text x="210" y="194" class="s-ol2-note">♪</text></svg>`;
  };
  const think = () => {
    const dots = Array.from({ length: 24 }, (_, i) => `<i style="opacity:${0.35 + 0.5 * ((i * 7) % 5) / 5}"></i>`).join('');
    return `<div class="s-ol2-think"><div class="q">17 × 24 = ?</div><div class="dots">${dots}</div><div class="ans">${chip('408', 'gen')}</div></div>`;
  };
  const genie = `<div class="s-ol2-genie"><img src="${DATA.media.geniePrompt}" alt="" style="width:210px;height:117px">
      <div class="row"><img src="${DATA.media.genieFrame1}" alt="" style="width:100px;height:77px"><span>→</span><img src="${DATA.media.genieFrame2}" alt="" style="width:100px;height:77px"></div></div>`;
  const D = DATA.frontiers.outlook;

  Deck.slide({
    id: 's-outlook',
    part: 6,
    title: 'Where It’s Going',
    cite: 'Genie, Bruce et al., 2024 · RT-2, Brohan et al., 2023',
    builds: 4,
    render() {
      return `
        ${tile(0, `<img class="s-ol2-photo" src="${DATA.media.rt2Fruit}" alt="">`, 'Physical AI', 'π0 · Gemini Robotics',
          chip('camera', 'image') + chip('actions', 'gen'), 'robots that <b>see and act</b>')}
        ${tile(1, term, 'Agents', 'coding · computer use',
          chip('tool calls', 'gen') + chip('clicks', 'gen'), '<b>act</b> over many steps')}
        ${tile(2, genie, 'World Models', 'Genie 3 · Cosmos',
          chip('frames', 'image') + chip('actions', 'gen'), 'predict the <b>next moment</b>')}
        ${tile(3, media(), 'Video and Music', 'Veo 3 · Sora 2 · Suno',
          chip('patches', 'image') + chip('audio', 'spread'), '<b>diffusion</b>, same tokens')}
        ${tile(4, think(), 'Reasoning', 'o1 · DeepSeek-R1',
          chip('thoughts', 'neutral'), '<b>think</b> before answering')}
        <div class="abs anchor-line" data-build="4" style="left:0;right:0;top:934px;text-align:center">each frontier starts with the same question: <b>what is a token here?</b></div>`;
    },
  });
})();

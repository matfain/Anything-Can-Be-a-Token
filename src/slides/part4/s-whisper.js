/* S29 Whisper: Speech In, Text Out. Compact strip (spectrogram frames + subwords · sinusoidal · next token).
 * The 2017 encoder–decoder (talk 1's architecture map) with sound as the source language. Right column per build:
 * 0 sound → log-Mel spectrogram, 80 frequencies every 10 ms, 30-second clips (§2.2) · 1 the spectrogram's time frames
 *   become tokens (a small convolution, then sinusoidal positions, §2.2) → the encoder · 2 the decoder writes text
 *   token by token, attending to the audio (cross-attention) · 3 the task is given as tokens: language, transcribe or
 *   translate, timestamps (§2.3) · 4 680,000 hours of web audio with transcripts (abstract); zero-shot word error rate,
 *   Whisper Large V2 vs wav2vec 2.0 Large trained on LibriSpeech: 2.7 vs 2.7 on LibriSpeech, 29.3 vs 12.8 on average
 *   over 13 other datasets (Table 2) + the bottom line. The audio is synthetic. */
(function () {
  const D = DATA.multimodal.whisper;
  const SP = C.mmSpeech();
  const WV = { x: 112, y: 500, w: 300, h: 100 }, SG = { x: 112, y: 700, w: 300, h: 124 };
  const FY = SG.y + SG.h / 2; // the frames lane
  const FX = 486, FN = 6, FW = 22, FG = 14;
  const MH = 440, K = MH / C.archMapVB.h, MW = C.archMapVB.w * K, MX = 760, MYT = 360;
  const mx = (u) => MX + u * K, my = (v) => MYT + v * K;
  const ENC_IN = { x: mx(230 - 105), y: my(870) }, DEC_IN = { x: mx(530), y: my(905) }, SOFT = { x: mx(530 + 105), y: my(85) };
  const arrow = (x1, x2, y) => `<path class="wire" d="M${x1},${y} H${x2 - 12}" marker-end="url(#arr-ink)"/>`;
  const R = { x: 1360, w: 448 };
  const RC = (b, bm, t, sub, e = '') => C.mmRight(b, bm, t, sub, e, { x: R.x, w: R.w });

  const wave = () => {
    let d = '';
    for (let i = 0; i <= 500; i++) {
      const t = (i / 500) * SP.NT, a = 0.05 + 0.95 * SP.env(t);
      const y = WV.h / 2 - (WV.h / 2 - 4) * a * Math.sin(i * 2.1) * (0.6 + 0.4 * Math.abs(Math.sin(i * 0.37)));
      d += `${i ? 'L' : 'M'}${((i / 500) * WV.w).toFixed(1)},${y.toFixed(1)} `;
    }
    return `<svg width="${WV.w}" height="${WV.h}" aria-hidden="true"><line x1="0" x2="${WV.w}" y1="${WV.h / 2}" y2="${WV.h / 2}" class="s-ast-axis"/><path class="s-ast-wave" d="${d}"/></svg>`;
  };
  // a time frame of the spectrogram (column j of FN evenly spaced), as a CSS crop
  const frame = (j) => {
    const col = Math.round(((j + 0.5) / FN) * SP.NT), k = FW / ((SG.w / SP.NT) * 3);
    return `<div class="s-wh-frame" style="width:${FW}px;height:${SG.h}px;background-image:url(${SP.spec});background-size:${SG.w * k}px ${SG.h}px;background-position:-${(col * SG.w * k) / SP.NT}px 0"></div>`;
  };
  // results chart (right column, build 4)
  const CH = { x: 1399, base: 770, h: 190, bw: 64, gap: 12, gg: 90 }, yv = (v) => CH.base - (v / 30) * CH.h;
  const chart = () => {
    let s = '', l = '';
    D.wer.groups.forEach((g, gi) => {
      const gx = CH.x + gi * (2 * CH.bw + CH.gap + CH.gg);
      [['base', 'b'], ['whisper', 'w']].forEach(([k, cls], i) => {
        const x = gx + i * (CH.bw + CH.gap), v = g[k];
        s += `<rect class="s-wh-bar ${cls}" x="${x}" y="${yv(v)}" width="${CH.bw}" height="${CH.base - yv(v)}" rx="3"/>` +
          `<text class="s-wh-v ${cls}" x="${x + CH.bw / 2}" y="${yv(v) - 10}">${v.toFixed(1)}</text>`;
      });
      l += `<div class="abs s-wh-g" style="left:${gx - 30}px;width:${2 * CH.bw + CH.gap + 60}px;top:${CH.base + 6}px">${g.label}</div>`;
    });
    s += `<line class="s-zs-base" x1="${CH.x - 10}" x2="${CH.x + 4 * CH.bw + 2 * CH.gap + CH.gg + 10}" y1="${CH.base}" y2="${CH.base}"/>`;
    return { s, l };
  };

  Deck.slide({
    id: 's-whisper',
    part: 5,
    title: 'Whisper: Speech In, Text Out',
    cite: 'Whisper, Radford et al., 2022',
    builds: 4,
    render() {
      const ch = chart();
      const frames = Array.from({ length: FN }, (_, j) => `<div class="abs" style="left:${FX + j * (FW + FG)}px;top:${SG.y}px">${frame(j)}</div>`).join('');
      const FR = FX + FN * (FW + FG) - FG;
      return `
        <div class="abs" style="left:0;right:0;top:158px">${C.tplStrip({ role: 'joint', kind: 'speech', tok: 'frames + subwords', pos: 'sinusoidal', obj: 'next token (text)' })}</div>
        <div class="abs" style="left:${WV.x}px;top:${WV.y}px">${wave()}</div>
        <div class="abs caption" style="left:${WV.x}px;width:${WV.w}px;top:${WV.y - 34}px;text-align:center">30 seconds of audio</div>
        <img class="abs s-mm-spec" src="${SP.spec}" alt="" style="left:${SG.x}px;top:${SG.y}px;width:${SG.w}px;height:${SG.h}px">
        <div class="abs caption" style="left:${SG.x}px;width:${SG.w}px;top:${SG.y + SG.h + 8}px;text-align:center">log-Mel spectrogram</div>
        <div data-build="1">${frames}
          <div class="abs caption s-clip-enc" style="left:${(FX + FR) / 2}px;top:${SG.y + SG.h + 8}px">frames as tokens</div>
          <div class="abs" style="left:${MX}px;top:${MYT}px">${C.archMap({ mode: 'thumb', height: MH })}</div>
          <div class="abs caption s-wh-lab" style="left:${mx(110) - 150}px;width:140px;top:${my(560)}px;text-align:right">encoder</div>
          <div class="abs caption s-wh-lab" data-build="2" style="left:${mx(650) + 12}px;top:${my(560)}px">decoder</div>
        </div>
        <div data-build="2">
          <div class="abs s-mm-seq s-wh-prompt" style="left:${DEC_IN.x - 130}px;top:${DEC_IN.y + 40}px"><span class="s-wh-taskgrp"><span class="s-wh-ring" data-build="3"></span>${C.mmChips(D.prompt, 'task')}</span>${C.mmChips(D.text, 'gen')}</div>
          <div class="abs s-mm-seq" style="left:${SOFT.x + 44}px;top:${SOFT.y - 22}px">${C.mmChips([D.next], 'gen')}</div>
          <div class="abs caption" style="left:${SOFT.x + 44}px;top:${SOFT.y + 30}px">next token</div>
        </div>
        <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">
          <path class="wire" d="M${WV.x + WV.w / 2},${WV.y + WV.h + 8} V${SG.y - 12}" marker-end="url(#arr-ink)"/>
          <g data-build="1">${arrow(SG.x + SG.w + 8, FX, FY)}<path class="wire" d="M${FR + 8},${FY} H${ENC_IN.x - 40} V${ENC_IN.y} H${ENC_IN.x - 12}" marker-end="url(#arr-ink)"/></g>
          <g data-build="2"><path class="wire" d="M${DEC_IN.x},${DEC_IN.y + 36} V${DEC_IN.y + 6}" marker-end="url(#arr-ink)"/>${arrow(SOFT.x + 6, SOFT.x + 44, SOFT.y)}</g>
          <g data-build="4">${ch.s}</g>
        </svg>
        <div data-build="4">${ch.l}</div>
        ${RC(0, 0, 'Sound → Spectrogram', '80 frequencies, every 10 ms')}
        ${RC(1, 1, 'Frames as Tokens', '+ <b>sinusoidal</b> positions, as in 2017',
          `<div class="caption s-clip-n">each time frame becomes a token</div><div class="caption s-clip-n">the encoder reads all of them</div>`)}
        ${RC(2, 2, 'The Decoder Writes', 'text, token by token',
          `<div class="caption s-clip-n">attending to the audio,</div><div class="caption s-clip-n">as the 2017 decoder attended to the source</div>`)}
        ${RC(3, 3, 'The Task Is a Token', 'one model, several tasks',
          `<div class="s-wh-tasks"><span class="s-mm-chip task">&lt;|en|&gt;</span><span>the language</span>` +
          `<span class="s-mm-chip task">&lt;|transcribe|&gt;</span><span>or translate to English</span>` +
          `<span class="s-mm-chip task">&lt;|notimestamps|&gt;</span><span>or with timestamps</span></div>`)}
        <div data-build="4">
          <div class="abs stage-title" style="left:${R.x}px;width:${R.w}px;top:340px">${D.hours} Hours</div>
          <div class="abs stage-sub" style="left:${R.x - 30}px;width:${R.w + 60}px;top:406px">of web audio with transcripts</div>
          <div class="abs s-ch-legend s-wh-leg" style="left:${R.x - 30}px;width:${R.w + 60}px;top:476px"><span><i class="b"></i>trained on LibriSpeech</span><span><i class="w"></i>Whisper</span></div>
          <div class="abs caption" style="left:${R.x - 10}px;top:520px">word error rate ${tex`\downarrow`}, %</div>
        </div>
        <div class="abs anchor-line" data-build="4" style="left:0;right:0;top:934px;text-align:center">the 2017 translation model, with <b>sound as the source language</b></div>`;
    },
  });
})();

/* S28 LLaVA: A Photo Becomes Words. Compact strip (image tokens + subwords · one 1D sequence · next token).
 * Two lanes, as on S26/S27: the photo lane (photo → CLIP image encoder, frozen → projection W → image tokens) and the
 * question lane (question → text tokens) merge into one sequence → language model (Vicuna) → the answer, token by
 * token. The right column names each step:
 * 0 a photo and a question · 1 photo → tokens: CLIP's patch features Z_v times one trained matrix W give tokens in the
 *   word-embedding space (H_v = W · Z_v, §4) · 2 one sequence: image tokens, then the question; the answer token by
 *   token · 3 training in two stages (§4): 595K captioned images train W only, then 158K GPT-4-written conversations
 *   train W + the language model; the CLIP encoder stays frozen + the bottom line. */
(function () {
  const D = DATA.multimodal.llava;
  const Y1 = 440, Y2 = 690, LMY = (Y1 + Y2) / 2;
  const PS = 140, EX = 300, EH = 150, EW = C.tplBlockW(EH), WX = 450, TX = 560, BUS = 834;
  const LX = 878, LH = 220, LW = C.tplBlockW(LH), AX = LX + LW + 52;
  const arrow = (x1, x2, y) => `<path class="wire" d="M${x1},${y} H${x2 - 12}" marker-end="url(#arr-ink)"/>`;
  const cap = (x, y, t, b = '') => `<div class="abs caption s-clip-enc"${b} style="left:${x}px;top:${y}px">${t}</div>`;
  const vt = [0, 1, 2, 3].map((i) => `<span class="s-mm-vt" style="background:color-mix(in srgb,var(--image) ${30 + 15 * i}%,var(--paper))"></span>`).join('');

  Deck.slide({
    id: 's-llava',
    part: 5,
    title: 'LLaVA: A Photo Becomes Words',
    cite: 'LLaVA, Liu et al., 2023',
    builds: 3,
    render() {
      return `
        <div class="abs" style="left:0;right:0;top:158px">${C.tplStrip({ role: 'joint', kind: 'pair', tok: 'image + text tokens', pos: 'one 1D sequence', obj: 'next token (answer)' })}</div>
        <img class="abs s-clip-photo" src="${DATA.media[D.photo]}" alt="" style="left:112px;top:${Y1 - PS / 2}px;width:${PS}px;height:${PS}px">
        <div class="abs s-ll-q" style="left:112px;top:${Y2 - 26}px">“What is this?”</div>
        <div data-build="1">
          <div class="abs" style="left:${EX}px;top:${Y1 - EH / 2}px">${C.tplBlock(EH, 'thumb')}</div>
          ${cap(EX + EW / 2, Y1 + EH / 2 + 8, 'CLIP image encoder')}
          <div class="abs s-mm-w" style="left:${WX}px;top:${Y1 - 32}px"><span class="mm-vl">W</span></div>
          ${cap(WX + 32, Y1 + 42, 'projection')}
          <div class="abs s-mm-grp" style="left:${TX}px;top:${Y1 - 20}px">${vt}</div>
          ${cap(TX + 80, Y1 + 30, 'image tokens')}
        </div>
        <div data-build="2">
          <div class="abs s-mm-seq" style="left:${TX}px;top:${Y2 - 22}px"><span class="s-mm-grp">${C.mmChips(D.question, 'text')}</span></div>
          ${cap(TX + 110, Y2 + 32, 'question tokens')}
          <div class="abs" style="left:${LX}px;top:${LMY - LH / 2}px">${C.tplBlock(LH, 'thumb')}</div>
          ${cap(LX + LW / 2, LMY - LH / 2 - 62, 'language model (Vicuna)')}
          <div class="abs s-mm-seq" style="left:${AX}px;top:${LMY - 22}px">${C.mmChips(D.answer, 'gen')}</div>
          ${cap(AX + 108, LMY + 32, 'answer, token by token')}
        </div>
        <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">
          <g data-build="1">${arrow(112 + PS + 8, EX, Y1)}${arrow(EX + EW + 8, WX, Y1)}${arrow(WX + 72, TX, Y1)}${C.mmLock(EX + EW / 2, Y1 - EH / 2 - 26)}</g>
          <g data-build="2">
            ${arrow(334, TX, Y2)}
            <path class="wire" d="M${TX + 160},${Y1} H${BUS} M${TX + 252},${Y2} H${BUS} M${BUS},${Y1} V${Y2}"/>
            ${arrow(BUS, LX, LMY)}${arrow(LX + LW + 8, AX, LMY)}
          </g>
        </svg>
        ${C.mmRight(0, 0, 'A Photo and a Question', 'answer it in words')}
        ${C.mmRight(1, 1, 'Photo → Tokens', 'CLIP features × one matrix <i>W</i>',
          `<div class="s-clip-eq">${tex`H_v = W\, Z_v`}</div><div class="caption s-clip-n">vectors the size of word embeddings</div>` +
          C.mmLegend([[`<svg width="30" height="36" aria-hidden="true">${C.mmLock(15, 18)}</svg>`, 'CLIP encoder: frozen']]))}
        ${C.mmRight(2, 2, 'One Sequence', 'image tokens, then the question',
          `<div class="caption s-clip-n">the language model reads both</div><div class="caption s-clip-n">and writes the answer token by token</div>`)}
        ${C.mmRight(3, null, 'Training', 'two stages, CLIP stays frozen',
          `<div class="s-ll-stage"><b>1</b><span><b>${D.stage1}</b> captioned images<br><i>trains W</i></span></div>` +
          `<div class="s-ll-stage"><b>2</b><span><b>${D.stage2}</b> conversations by GPT-4<br><i>trains W + the language model</i></span></div>`)}
        <div class="abs anchor-line" data-build="3" style="left:0;right:0;top:934px;text-align:center">a <b>vision-language model (VLM)</b>: the photo enters the language model <b>as tokens</b>, next to the words</div>`;
    },
  });
})();

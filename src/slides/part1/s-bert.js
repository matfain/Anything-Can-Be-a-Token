/* S8 BERT: Fill in the Blanks. Compact template strip under the title (subword · learned 1D · masked tokens).
 * Build 0 = the strip + the sentence · 1 Pretraining: "sat" is hidden as [MASK], the encoder reads the
 * sentence, arcs show the mask using context from both sides · 2 predicted probabilities over the
 * vocabulary (synthetic, sum to 1.00), "sat" on top · 3 Fine-tuning: the same encoder with a small head
 * per task (all weights tuned) · 4 the bottom line. */
(function () {
  const D = DATA.language.bert;
  const MI = D.maskIndex;
  // pretraining stage: x 112–960, centre 536 · fine-tuning stage: x 1010–1808, centre 1409
  const S1 = [112, 848], S2 = [1010, 798], C1 = S1[0] + S1[1] / 2, C2 = S2[0] + S2[1] / 2;
  const CHIP_Y = 790, ENC = [640, 704], GAP = 16;
  const widths = D.sentence.map((t, i) => C.chipW(i === MI ? '[MASK]' : t));
  const total = widths.reduce((a, b) => a + b, 0) + GAP * (widths.length - 1);
  const xs = []; widths.reduce((x, w) => { xs.push(x + w / 2); return x + w + GAP; }, C1 - total / 2);
  const WB = { bw: 60, gap: 22, h: 120 }, WBW = 4 * WB.bw + 3 * WB.gap, WB_BASE = 560;

  const stage = (b, [x, w], title, sub, color = 'var(--ink)') =>
    `<div class="abs stage-title" data-build="${b}" style="left:${x}px;width:${w}px;top:290px;color:${color}">${title}</div>` +
    `<div class="abs stage-sub" data-build="${b}" style="left:${x}px;width:${w}px;top:356px">${sub}</div>`;
  // fine-tuning tasks (SST-2, SQuAD, CoNLL-2003): a filled blue icon badge, the task name, a small synthetic example
  const ICON = {
    sentiment: '<circle cx="20" cy="20" r="11" fill="none" stroke="#fff" stroke-width="2.6"/><circle cx="16" cy="17.5" r="1.7" fill="#fff"/><circle cx="24" cy="17.5" r="1.7" fill="#fff"/><path d="M14.8 22.5 Q20 27.5 25.2 22.5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>',
    qa: '<path d="M9 11 H31 V25 H19 L13 30 V25 H9 Z" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/><path d="M17.2 15.5 C17.2 12.3 22.8 12.3 22.8 15.5 C22.8 17.6 20 17.6 20 20" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><circle cx="20" cy="22.6" r="1.4" fill="#fff"/>',
    ner: '<path d="M10 12 H23 L31 20 L23 28 H10 Z" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/><circle cx="15" cy="20" r="2.2" fill="#fff"/>',
  };
  const example = (h) => ({
    sentiment: () => `<div class="s-bert-ex">${h.text}</div><div><span class="s-bert-lab">${h.label}</span></div>`,
    qa: () => `<div class="s-bert-ex muted">${h.question}</div><div class="s-bert-ex">${h.before}<span class="s-bert-span">${h.answer}</span>${h.after}</div>`,
    ner: () => `<div class="s-bert-ner">${h.words.map(([w, t]) => `<span class="s-bert-w"><span class="${t ? 's-bert-span' : ''}">${w}</span><span class="s-bert-tag">${t || '&nbsp;'}</span></span>`).join('')}</div>`,
  })[h.kind]();
  const encBox = (x1, x2, label, b) => `<div class="abs s-bert-enc" data-build="${b}" style="left:${x1}px;top:${ENC[0]}px;width:${x2 - x1}px;height:${ENC[1] - ENC[0]}px">${label}</div>`;

  Deck.slide({
    id: 's-bert',
    part: 2,
    title: 'BERT: Fill in the Blanks',
    cite: 'BERT, Devlin et al., 2019',
    builds: 4,
    render() {
      const x1 = xs[0] - widths[0] / 2 - 30, x2 = xs[xs.length - 1] + widths[widths.length - 1] / 2 + 30;
      let chips = '', arcs = '', ups = '';
      D.sentence.forEach((t, i) => {
        if (i === MI) {
          chips += `<g data-build-max="0">${C.chip({ cx: xs[i], cy: CHIP_Y, text: t, role: 'src', w: widths[i] })}</g>`;
          chips += `<g data-build="1">${C.chip({ cx: xs[i], cy: CHIP_Y, text: '[MASK]', role: 'src', cls: 's-bert-mask' })}</g>`;
        } else {
          chips += C.chip({ cx: xs[i], cy: CHIP_Y, text: t, role: 'src' });
          // arc under the chips, from this token to the mask (context from both sides)
          const ya = CHIP_Y + 30, depth = 22 + 18 * Math.abs(i - MI);
          const xe = xs[MI] + Math.sign(i - MI) * (8 + 12 * Math.abs(i - MI));
          arcs += `<path class="attn indigo" d="M${xs[i]},${ya} C${xs[i]},${ya + depth} ${xe},${ya + depth} ${xe},${ya + 4}" style="${C.attnStyle(0.45)}"/>`;
        }
        ups += `<path class="wire" d="M${xs[i]},${CHIP_Y - 30} V${ENC[1] + 8}" marker-end="url(#arr-ink)"/>`;
      });
      // fine-tuning: one encoder, three heads fanning out above it
      const FE = [C2 - 150, C2 + 150], HW = 250, HG = 24, HX = [-1, 0, 1].map((d) => C2 + d * (HW + HG) - HW / 2), HY = 418, HH = 164;
      const heads = D.heads.map((h, i) => `<div class="abs s-bert-head" style="left:${HX[i]}px;top:${HY}px;width:${HW}px;height:${HH}px">
          <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="var(--text)"/>${ICON[h.kind]}</svg>
          <div class="s-bert-head-t">${h.title}</div>${example(h)}</div>`).join('');
      // a bus: a stub up from the encoder, a horizontal line, then one vertical arrow into each card
      const BUS = ENC[0] - 28, hc = HX.map((hx) => hx + HW / 2);
      const fan = `<path class="wire" d="M${C2},${ENC[0] - 2} V${BUS} M${hc[0]},${BUS} H${hc[2]}"/>` +
        hc.map((x) => `<path class="wire" d="M${x},${BUS} V${HY + HH + 8}" marker-end="url(#arr-ink)"/>`).join('');
      return `
        <div class="abs" style="left:0;right:0;top:158px">${C.tplStrip({ role: 'text', kind: 'text', tok: 'subword', pos: 'learned 1D', obj: 'masked tokens' })}</div>
        ${stage(1, S1, 'Pretraining', `hide <b>15%</b> of the tokens, predict them`)}
        ${stage(3, S2, 'Fine-tuning', 'same model + a small head per task')}
        <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">
          <g data-build="1">${ups}${arcs}</g>
          <g data-build="2"><path class="wire" d="M${xs[MI]},${ENC[0] - 8} V${WB_BASE + 48}" marker-end="url(#arr-ink)"/></g>
          ${chips}
          <g data-build="2" class="s-bert-bars">${C.weightBars({ x: xs[MI] - WBW / 2, y: WB_BASE, labels: D.vocab, weights: D.probs, h: WB.h, bw: WB.bw, gap: WB.gap, labelFs: 26 })}</g>
          <g data-build="3">${fan}
            ${C.chip({ cx: C2, cy: CHIP_Y, text: 'task input', role: 'neutral' })}
            <path class="wire" d="M${C2},${CHIP_Y - 30} V${ENC[1] + 8}" marker-end="url(#arr-ink)"/>
            <path class="wire graphite dashed" d="M${x2 + 14},${(ENC[0] + ENC[1]) / 2} H${FE[0] - 14}" marker-end="url(#arr-graphite)"/></g>
        </svg>
        ${encBox(x1, x2, 'BERT encoder', 1)}
        <div data-build="3">${encBox(FE[0], FE[1], 'BERT encoder', 3)}${heads}
          <div class="abs caption" style="left:${C2 + 20}px;top:${ENC[1] + 22}px">all weights tuned</div></div>
        <div class="abs anchor-line" data-build="4" style="left:0;right:0;top:904px;text-align:center">new state of the art on <b>11 NLP tasks</b></div>`;
    },
  });
})();

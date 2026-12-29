/* S27 CLIP as a Zero-Shot Classifier. The same two lanes as S26, now with one photo: zero-shot is one row of
 * S26's matrix. A pool of 8 label chips (clickable; builds set them); the right column names each step:
 * 0 a new photo (a wolf-like grey dog, ImageNet via MAE Figure 2) → image encoder → one vector I ·
 * 1 labels as prompts "a photo of a {label}." (§3.1.4) → text encoder → T_k · 2 cos(I, T_k) ·
 * 3 softmax(100 · cos): probabilities (100 = the learned temperature, capped at 100, §2.5) ·
 * 4 add "wolf": dog's probability is shared (probabilities are relative to the labels given) ·
 * 5 ImageNet zero-shot 76.2 %, matching the original ResNet-50 without its 1.28M labelled images (§3.1.3)
 *   + the bottom line (the prediction layer is a linear classifier whose weights the text encoder writes, §3.1.2).
 * Cosines are synthetic, in CLIP's realistic range: nearly equal cosines become confident probabilities. */
(function () {
  const D = DATA.multimodal.zeroshot, POOL = D.pool.map((p) => p.label), COS = Object.fromEntries(D.pool.map((p) => [p.label, p.cos]));
  const TY = 380, IN_R = 444, BUS = 466, PH = 170;
  const EC = 600, TBH = 130, TBW = C.tplBlockW(TBH), IBH = 180, IBW = C.tplBlockW(IBH);
  const RYT = 552, CH = 88, RYC = RYT + CH / 2; // the similarity row (top, height, centre)
  const VX = 784, MX = 910, MW = 380; // image vector x, row start, row width
  const BASE = 870, BH = 160; // probability bars: baseline, max height
  const RX = 1340, RW = 1808 - 1340;
  const right = (b, bmax, title, sub, extra = '') => `<div data-build="${b}"${bmax !== null ? ` data-build-max="${bmax}"` : ''}>
      <div class="abs stage-title" style="left:${RX}px;width:${RW}px;top:340px">${title}</div>
      <div class="abs stage-sub" style="left:${RX - 20}px;width:${RW + 40}px;top:406px">${sub}</div>
      <div class="abs s-clip-x" style="left:${RX}px;width:${RW}px;top:480px">${extra}</div></div>`;

  Deck.slide({
    id: 's-clip-zeroshot',
    part: 5,
    title: 'CLIP as a Zero-Shot Classifier',
    cite: 'CLIP, Radford et al., 2021',
    builds: 5,
    render() {
      const chips = POOL.map((l) => `<button type="button" class="s-zs-chip" data-l="${l}">${l}</button>`).join('');
      return `
        <div class="abs s-zs-pool" data-build="1" data-interactive style="left:0;right:0;top:170px"><span class="caption">labels</span>${chips}</div>
        <img class="abs s-clip-photo" src="${DATA.media[D.photo]}" alt="" style="left:${IN_R - PH}px;top:${RYC - PH / 2}px;width:${PH}px;height:${PH}px">
        <div class="abs" style="left:${EC - IBW / 2}px;top:${RYC - IBH / 2}px">${C.tplBlock(IBH, 'thumb')}</div>
        <div class="abs caption s-clip-enc" style="left:${EC}px;top:${RYC + IBH / 2 + 10}px">image encoder</div>
        <div class="abs" style="left:${VX}px;top:${RYC - 10}px">${C.mmVec('image', 17)}</div>
        <div class="abs s-clip-lab image" style="left:${VX + 76}px;top:${RYC - 18}px"><span class="mm-vl">I</span></div>
        <div class="s-zs-prompts" data-build="1"></div>
        <div data-build="1">
          <div class="abs" style="left:${EC - TBW / 2}px;top:${TY - TBH / 2}px">${C.tplBlock(TBH, 'thumb')}</div>
          <div class="abs caption s-clip-enc" style="left:${EC}px;top:${TY - TBH / 2 - 38}px">text encoder</div>
        </div>
        <div class="s-zs-tv" data-build="1"></div>
        <div class="s-zs-cells" data-build="2"></div>
        <div class="abs caption s-zs-plab" data-build="3" style="left:${MX - 260}px;width:240px;top:${BASE - 40}px">probabilities</div>
        <svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">
          <path class="wire" d="M${IN_R + 8},${RYC} H${EC - IBW / 2 - 12}" marker-end="url(#arr-ink)"/>
          <path class="wire" d="M${EC + IBW / 2 + 8},${RYC} H${VX - 12}" marker-end="url(#arr-ink)"/>
          <g class="s-zs-wires" data-build="1"></g>
          <g class="s-zs-bars" data-build="3"></g>
        </svg>
        ${right(0, 0, 'A New Photo', 'one vector from the image encoder')}
        ${right(1, 1, 'Labels as Prompts', 'one vector per label', `<div class="s-zs-tpl">a photo of a {label}.</div>`)}
        ${right(2, 2, 'Similarity', 'the photo vs each label', `<div class="s-clip-eq">${tex`\cos(I,\, T_k)`}</div>`)}
        ${right(3, 3, 'Softmax', 'probabilities over the labels',
          `<div class="s-clip-eq sm">${tex`p_k = \dfrac{e^{\,100\,\cos(I,\,T_k)}}{\sum_j e^{\,100\,\cos(I,\,T_j)}}`}</div><div class="caption s-clip-n">100: a learned temperature</div>`)}
        ${right(4, 4, 'Add a Label', '<b class="text">wolf</b> takes from <b class="text">dog</b>', `<div class="caption s-clip-n">probabilities are relative to the labels given</div>`)}
        ${right(5, null, 'On ImageNet', 'zero-shot: <b>no labelled images</b>',
          `<div class="s-zs-tile"><div class="s-zs-tile-v">${D.imagenet}</div><div class="s-zs-tile-s">ImageNet, zero-shot</div><div class="s-zs-tile-s">= a supervised ResNet-50</div></div>`)}
        <div class="abs anchor-line" data-build="5" style="left:0;right:0;top:934px;text-align:center">a linear classifier whose <b>weights are written by the text encoder</b></div>`;
    },
    mount(el) {
      const chipEls = [...el.querySelectorAll('.s-zs-chip')];
      const prompts = el.querySelector('.s-zs-prompts'), tv = el.querySelector('.s-zs-tv'), cells = el.querySelector('.s-zs-cells');
      const wires = el.querySelector('.s-zs-wires'), bars = el.querySelector('.s-zs-bars');
      let active = new Set(D.base), b = 0;
      // the base label set's probabilities, drawn as dashed ghosts on build 4 ("before wolf")
      const soft = (ls) => { const cs = ls.map((l) => COS[l]), m = Math.max(...cs), ex = cs.map((v) => Math.exp(D.scale * (v - m))), Z = ex.reduce((x, y) => x + y, 0); return ex.map((e) => e / Z); };
      const baseP = Object.fromEntries(D.base.map((l, i) => [l, soft(D.base)[i]]));
      const draw = () => {
        const labs = POOL.filter((l) => active.has(l)), K = labs.length;
        chipEls.forEach((c) => { const on = active.has(c.dataset.l); c.className = `s-zs-chip${on ? ' on' : ''}`; c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
        // prompts, bused into the text encoder
        const lh = Math.min(34, 190 / K), fs = K > 5 ? 20 : 26, py = (i) => TY + (i - (K - 1) / 2) * lh;
        prompts.innerHTML = labs.map((l, i) => `<div class="abs s-zs-prompt" style="left:${IN_R - 380}px;width:380px;top:${py(i) - lh / 2}px;line-height:${lh}px;font-size:${fs}px">a photo of a <b>${l}</b>.</div>`).join('');
        // text vectors above the columns, the label word under each
        const cw = Math.min(92, MW / K), cx = (k) => MX + cw / 2 + k * cw;
        tv.innerHTML = labs.map((l, k) => `<div class="abs" style="left:${cx(k) - 10}px;top:${TY + 44}px">${C.mmVec('text', 31 + POOL.indexOf(l), { dir: 'v' })}</div>` +
          `<div class="abs s-zs-word" style="left:${cx(k) - cw / 2}px;width:${cw}px;top:${TY + 122}px;font-size:${K > 5 ? 20 : 24}px">${l}</div>`).join('');
        wires.innerHTML = `<path class="wire" d="${labs.map((_, i) => `M${IN_R + 8},${py(i)} H${BUS}`).join(' ')} M${BUS},${py(0)} V${py(K - 1)}"/>` +
          `<path class="wire" d="M${BUS},${TY} H${EC - TBW / 2 - 12}" marker-end="url(#arr-ink)"/>` +
          `<path class="wire" d="M${EC + TBW / 2 + 8},${TY} H${cx(K - 1)}"/>` +
          labs.map((_, k) => `<path class="wire" d="M${cx(k)},${TY} V${TY + 38}" marker-end="url(#arr-ink)"/>`).join('');
        // similarities (grey ramp) and softmax(100 · cos)
        const cs = labs.map((l) => COS[l]);
        cells.innerHTML = cs.map((v, k) => {
          const w = Math.max(0, Math.min(1, (v - 0.2) / 0.12)) * 0.85;
          return `<div class="abs s-clip-cell${w > 0.5 ? ' dark' : ''}" style="left:${cx(k) - cw / 2 + 4}px;top:${RYT}px;width:${cw - 8}px;height:${CH}px;background:${C.rampInk(w)};font-size:${K > 5 ? 20 : 26}px">${v.toFixed(2)}</div>`;
        }).join('');
        const p = soft(labs), shown = C.roundDist(p), top = p.indexOf(Math.max(...p)), bw = Math.min(56, cw * 0.62);
        const ghost = (l, k) => (b === 4 && l in baseP && baseP[l] > p[k] + 0.05 ? baseP[l] * BH : 0); // "before wolf"
        bars.innerHTML = p.map((v, k) => {
          const h = Math.max(2, v * BH), x = cx(k) - bw / 2, g = ghost(labs[k], k);
          return (g ? `<rect class="s-zs-ghost" x="${x}" y="${BASE - g}" width="${bw}" height="${g - h}" rx="3"/>` : '') +
            `<rect class="s-zs-bar${k === top ? ' top' : ''}" x="${x}" y="${BASE - h}" width="${bw}" height="${h}" rx="3"/>` +
            `<text class="s-zs-val${k === top ? ' top' : ''}" x="${cx(k)}" y="${BASE - Math.max(h, g) - 12}" style="font-size:${K > 5 ? 20 : 24}px">${g ? `<tspan class="old">${C.roundDist(D.base.map((l) => baseP[l]))[D.base.indexOf(labs[k])].toFixed(2)} → </tspan>` : ''}${shown[k].toFixed(2)}</text>`;
        }).join('') + `<line class="s-zs-base" x1="${MX}" x2="${MX + K * cw}" y1="${BASE}" y2="${BASE}"/>`;
      };
      chipEls.forEach((c) => c.addEventListener('click', () => {
        const l = c.dataset.l;
        if (active.has(l)) { if (active.size > 2) active.delete(l); } else active.add(l);
        draw();
      }));
      return {
        update(bb) {
          b = bb;
          active = new Set(b >= 4 ? [...D.base, D.added] : D.base);
          draw();
        },
      };
    },
  });
})();

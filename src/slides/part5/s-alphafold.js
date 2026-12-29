/* S34 AlphaFold 2: A Protein as Tokens. Compact strip (residues · along the chain · 3D structure). Concept level:
 * each residue is a token, a Transformer-style network reads them, a structure module writes 3D coordinates.
 * (The alignment, pair grid and Evoformer details are left for spoken answers.) Step column with tags + bullets.
 * 0 TASK: a chain of amino-acid letters (a toy protein, synthetic) → ? → its 3D shape (real Fig. 1b, CASP14 T1049);
 *   measuring a shape experimentally takes months.
 * 1 TOKENS: a residue = one amino acid in the chain; 20 kinds, one letter each; one token (vector) per residue.
 * 2 MODEL: tokens → attention blocks (48, every residue attends to every other) → structure module → (x, y, z) per
 *   atom → the predicted structure (main text).
 * 3 TRAINING: (sequence, measured structure) pairs from the PDB; the loss compares predicted and true atom positions
 *   (FAPE, plus auxiliary losses, Methods); overlay: AlphaFold blue, experiment green.
 * 4 RESULT: CASP14 median backbone error 0.96 Å vs 2.8 Å; a carbon atom is ~1.4 Å wide (main text); 2024 Nobel Prize
 *   in Chemistry (nobelprize.org) + the bottom line. */
(function () {
  const D = DATA.frontiers.alphafold, N = D.seq.length;
  const CY = 360, X0 = 112, ST = 54, CW = 48;
  const IMG = { x: 720, y: 520, w: 230 }; IMG.h = IMG.w * (547 / 520);
  const BLK = { y: 500, h: 170 }, BW = C.tplBlockW(170), MOD = { y: 712, h: 60 };
  const RX = X0 + (N - 1) * ST + CW; // the chain's right edge
  const arrow = (x1, x2, y) => `<path class="wire" d="M${x1},${y} H${x2 - 12}" marker-end="url(#arr-ink)"/>`;
  const cap = (x, y, t) => `<div class="abs caption s-clip-enc" style="left:${x}px;top:${y}px">${t}</div>`;
  const svg = (inner) => `<svg class="abs" width="1920" height="1080" style="left:0;top:0;pointer-events:none" aria-hidden="true">${inner}</svg>`;

  Deck.slide({
    id: 's-alphafold',
    part: 6,
    title: 'AlphaFold 2: A Protein as Tokens',
    cite: 'AlphaFold 2, Jumper et al., 2021 · nobelprize.org',
    builds: 4,
    render() {
      const chips = D.seq.map((ch, k) => `<div class="abs s-af-cell" style="left:${X0 + k * ST}px;top:${CY - 24}px;width:${CW}px;height:${CW}px">${ch}</div>`).join('');
      const vecs = D.seq.map((_, k) => `<div class="abs" style="left:${X0 + k * ST + CW / 2 - 9}px;top:${CY + 40}px">${C.mmVec('gen', 61 + k, { dir: 'v', cell: 14 })}</div>`).join('');
      const midX = (X0 + RX) / 2;
      return `
        <div class="abs" style="left:0;right:0;top:158px">${C.tplStrip({ role: 'gen', kind: 'protein', tok: 'one token per residue', pos: 'along the chain', obj: '3D structure' })}</div>
        ${chips}
        <div data-build-max="0">
          ${cap(midX, CY + 36, 'a protein: a chain of amino acids')}
          <div class="abs s-da-q" style="left:${IMG.x + IMG.w / 2 - 40}px;top:${CY - 40}px">?</div>
          <img class="abs s-af-3d" src="${DATA.media[D.image]}" alt="" style="left:${IMG.x}px;top:${IMG.y}px;width:${IMG.w}px;height:${IMG.h}px">
          ${cap(IMG.x + IMG.w / 2, IMG.y + IMG.h + 10, 'its 3D shape')}
          ${svg(arrow(RX + 10, IMG.x + IMG.w / 2 - 44, CY) + `<path class="wire" d="M${IMG.x + IMG.w / 2},${CY + 44} V${IMG.y - 8}" marker-end="url(#arr-ink)"/>`)}
        </div>
        <div data-build="1">${vecs}</div>
        <div data-build="1" data-build-max="1">${cap(midX, CY + 112, 'one token (a vector) per residue')}</div>
        <div data-build="2">
          <div class="abs" style="left:${midX - BW / 2}px;top:${BLK.y}px">${C.tplBlock(BLK.h, 'thumb')}</div>
          <div class="abs s-af-x48" style="left:${midX + BW / 2 + 12}px;top:${BLK.y + BLK.h / 2 - 22}px">× ${D.blocks}</div>
          <div class="abs s-af-att" style="left:112px;width:${midX - BW / 2 - 130}px;top:${BLK.y + BLK.h / 2 - 34}px">every residue<br>attends to every other</div>
          <div class="abs s-af-mod" style="left:${midX - 130}px;top:${MOD.y}px;width:260px;height:${MOD.h}px">structure module</div>
          ${cap(midX, MOD.y + MOD.h + 8, '(x, y, z) for every atom')}
          <img class="abs s-af-3d" src="${DATA.media[D.image]}" alt="" style="left:${IMG.x}px;top:${IMG.y}px;width:${IMG.w}px;height:${IMG.h}px">
          <div data-build-max="2">${cap(IMG.x + IMG.w / 2, IMG.y + IMG.h + 10, 'the predicted shape')}</div>
          ${svg(`<path class="wire" d="M${midX},${CY + 106} V${BLK.y - 6}" marker-end="url(#arr-ink)"/>` +
            `<path class="wire" d="M${midX},${BLK.y + BLK.h + 4} V${MOD.y - 6}" marker-end="url(#arr-ink)"/>` +
            arrow(midX + 138, IMG.x, MOD.y + MOD.h / 2))}
        </div>
        <div data-build="3">
          ${cap(IMG.x + IMG.w / 2, IMG.y + IMG.h + 10, '<b class="s-af-b">predicted</b> vs <b class="s-af-g">measured</b>')}
          <div class="abs s-af-loss" style="left:${IMG.x + IMG.w + 40}px;top:${IMG.y + IMG.h / 2 - 70}px">
            <div class="t">loss</div><div class="f">${tex`\operatorname{mean}_{\text{atoms}} \lVert \hat{x} - x \rVert`}</div><div class="c">predicted vs measured position</div></div>
          ${svg(`<path class="s-da-dash s-af-ll" d="M${IMG.x + IMG.w + 6},${IMG.y + IMG.h / 2} H${IMG.x + IMG.w + 36}"/>`)}
        </div>

        ${C.mmRight(0, 0, 'Sequence In, Shape Out', 'a protein folds into a 3D shape',
          C.mmBullets(['a chain of <b>amino acids</b>', 'its <b>shape</b> decides what it does', 'measuring it takes <b>months</b>']), { tag: 'task' })}
        ${C.mmRight(1, 1, 'Residues as Tokens', 'one letter, one token',
          C.mmBullets(['<b>residue</b> = one amino acid', '<b>20</b> kinds, one letter each', 'one <b>token</b> per residue']), { tag: 'tokens' })}
        ${C.mmRight(2, 2, 'A Transformer → 3D', 'tokens in, coordinates out',
          C.mmBullets([`<b>${D.blocks}</b> attention blocks`, 'then <b>3D coordinates</b> per atom', 'also reads <b>related species</b>']), { tag: 'model' })}
        ${C.mmRight(3, 3, 'Learned From Real Shapes', 'loss on the final 3D shape',
          C.mmBullets(['data: <b>measured</b> shapes (PDB)', 'loss: distance to the <b>true atoms</b>']), { tag: 'training' })}
        ${C.mmRight(4, null, 'CASP14', 'a blind test, median backbone error',
          `<div class="s-ib-res s-af-res">` +
          [['AlphaFold 2', D.casp.af, 0.96, 'w'], ['next best', D.casp.next, 2.8, 'b']].map(([n, v, x, c]) =>
            `<span class="s-ib-res-n ${c}">${n}</span><span class="s-ib-res-bar"><i class="${c}" style="width:${x * 45}px"></i></span><span class="s-ib-res-v ${c}">${v}</span>`).join('') +
          `<span class="s-ib-res-s">a carbon atom is about ${D.casp.carbon} wide</span></div><div class="s-af-nobel">${D.nobel}</div>`, { tag: 'result' })}
        <div class="abs anchor-line" data-build="4" style="left:0;right:0;top:934px;text-align:center">a protein’s chain of letters, <b>read like a sentence</b></div>`;
    },
  });
})();

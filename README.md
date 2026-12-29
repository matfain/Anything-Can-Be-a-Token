# Anything Can Be a Token: the impact of the Transformer

An interactive lecture on what happened after *Attention Is All You Need*: how one architecture spread from language to images, sound, time series, tables, multimodal models, robots and proteins.

<div align="center">
  <a href="https://matfain.github.io/Anything-Can-Be-a-Token/"><img alt="Open the live deck" src="https://img.shields.io/badge/%E2%96%B6%20Open%20the%20live%20deck-4F64AE?style=for-the-badge"></a>
  <a href="https://github.com/matfain/Anything-Can-Be-a-Token/releases/latest/download/lecture.html"><img alt="Download lecture.html" src="https://img.shields.io/badge/Download-lecture.html-1A2232?style=for-the-badge"></a>
</div>

![Overview of the deck: nine slides playing their builds](assets/readme/overview-live.gif)

## About

The second of two talks I gave in an M.Sc seminar on impactful papers (Statistics & Data Science, Tel Aviv University). [Talk 1](https://github.com/matfain/Attention-Is-All-You-Need-Lecture) presented the paper itself. This one follows its impact.

The thread is one observation: the Transformer block does not care what its tokens are. Each field that adopted it had to answer the same three questions: **how is the data cut into tokens, where is each token, and what does the model learn to predict?** Every paper in the talk is read through those three answers, on a small template strip under its title. A citation tree, verified edge by edge, opens each section and shows where the paper sits in the history.

| Part | Slides | Papers |
|---|---|---|
| Refresher | S1–S5 | self-attention, attention sees a set, the general recipe, the citation tree |
| Language | S6–S10 | BERT, GPT-3, in-context learning |
| Vision | S11–S18 | ViT, positions on a grid, RoPE (1D and 2D), MAE |
| Audio, time series, tables | S19–S24 | AST, Chronos, TabPFN |
| Multimodal | S25–S29 | CLIP (training and zero-shot), LLaVA, Whisper |
| Frontiers | S30–S35 | DALL·E, RT-2, AlphaFold 2, where the field is going |
| Summary | S36–S38 | the filled template, the full map with 151,778 citing papers, Questions |

The deck is one 2 MB HTML file that runs offline in a browser. Every slide builds up step by step, and the mechanisms are drawn with exact synthetic numbers. The slide-by-slide content, every number with its source, and notes on the harder slides (why RoPE rotates pairs, how the CLIP loss works, what Whisper was trained on, AlphaFold's forward pass) are in [`docs/lecture-content.md`](docs/lecture-content.md).

## Interactive slides

<table>
  <tr>
    <td width="50%"><img src="assets/readme/rope.gif" alt="RoPE"><br><b>RoPE, rotate instead of add</b>: turn q and k by their positions on a dial, and only the offset survives in the score.</td>
    <td width="50%"><img src="assets/readme/clip-loss.gif" alt="CLIP loss"><br><b>The CLIP loss</b>: cosine similarities become a softmax over each row, then over each column.</td>
  </tr>
  <tr>
    <td><img src="assets/readme/chronos.gif" alt="Chronos"><br><b>Chronos</b>: a time series cut into bins becomes a sentence of tokens, then next-token probabilities and sampled futures.</td>
    <td><img src="assets/readme/grid-positions.gif" alt="Positions on a grid"><br><b>Where is each patch?</b> Position encodings for image patches, 1D, 2D and learned. Click a patch to move it.</td>
  </tr>
  <tr>
    <td><img src="assets/readme/self-attention.gif" alt="Self-attention"><br><b>Self-attention</b>: one token's update, from query, key and value to the residual.</td>
    <td><img src="assets/readme/dalle-drawing.gif" alt="DALL·E"><br><b>DALL·E</b>: drawing an image one code at a time after its caption.</td>
  </tr>
</table>

## Papers

| | |
|---|---|
| Vaswani et al. 2017, Attention Is All You Need | [arXiv:1706.03762](https://arxiv.org/abs/1706.03762) |
| Radford et al. 2018, GPT-1 | [PDF](https://cdn.openai.com/research-covers/language-unsupervised/language_understanding_paper.pdf) |
| Devlin et al. 2019, BERT | [arXiv:1810.04805](https://arxiv.org/abs/1810.04805) |
| Brown et al. 2020, GPT-3 | [arXiv:2005.14165](https://arxiv.org/abs/2005.14165) |
| Dosovitskiy et al. 2021, ViT | [arXiv:2010.11929](https://arxiv.org/abs/2010.11929) |
| Su et al. 2021, RoFormer (RoPE) | [arXiv:2104.09864](https://arxiv.org/abs/2104.09864) |
| He et al. 2022, MAE | [arXiv:2111.06377](https://arxiv.org/abs/2111.06377) |
| Heo et al. 2024, RoPE-ViT | [arXiv:2403.13298](https://arxiv.org/abs/2403.13298) |
| Gong et al. 2021, AST | [arXiv:2104.01778](https://arxiv.org/abs/2104.01778) |
| Ansari et al. 2024, Chronos | [arXiv:2403.07815](https://arxiv.org/abs/2403.07815) |
| Hollmann et al. 2025, TabPFN | [Nature](https://doi.org/10.1038/s41586-024-08328-6) |
| Radford et al. 2021, CLIP | [arXiv:2103.00020](https://arxiv.org/abs/2103.00020) |
| Liu et al. 2023, LLaVA | [arXiv:2304.08485](https://arxiv.org/abs/2304.08485) |
| Radford et al. 2023, Whisper | [arXiv:2212.04356](https://arxiv.org/abs/2212.04356) |
| Ramesh et al. 2021, DALL·E | [arXiv:2102.12092](https://arxiv.org/abs/2102.12092) |
| Brohan et al. 2023, RT-1 | [arXiv:2212.06817](https://arxiv.org/abs/2212.06817) |
| Brohan et al. 2023, RT-2 | [arXiv:2307.15818](https://arxiv.org/abs/2307.15818) |
| Jumper et al. 2021, AlphaFold 2 | [Nature](https://doi.org/10.1038/s41586-021-03819-2) |
| Bruce et al. 2024, Genie | [arXiv:2402.15391](https://arxiv.org/abs/2402.15391) |

Citation counts: [OpenAlex](https://openalex.org), November 2026.

## Setup

Requires Node 20 or newer.

```bash
npm install        # dependencies + headless Chromium for the scripts below
npm run build      # → dist/lecture.html
npm run review     # → review/latest/: screenshots of every slide and build + report.txt
npm run gifs       # → assets/readme/: the GIFs in this README
```

The deck was built slide by slide with a coding agent (Claude Code), with the same engine and workflow as talk 1: content agreed first in [`docs/lecture-content.md`](docs/lecture-content.md), one file per slide, every number in a data file, and a review script that screenshots every build. Engine and components: [`docs/framework.md`](docs/framework.md). Visual rules: [`docs/design.md`](docs/design.md). Agent instructions: [`CLAUDE.md`](CLAUDE.md).

```
.
├── src/
│   ├── engine/        navigation, builds, footer, scaling
│   ├── components/    template strip, citation tree, RoPE dial, position grid, vector glyphs, …
│   ├── slides/        one file per slide, order in manifest.json
│   ├── data/          every number shown on a slide
│   └── styles/        design tokens and styles
├── assets/            fonts, figure crops from the papers, README media
├── build/             bundles everything into dist/lecture.html
├── test/              review script (screenshots + checks)
├── scripts/           README media
├── docs/              lecture content, design, framework
└── dist/              the built deck
```

## Credits and license

- Results on the slides come from the papers above. Figures, robot frames and photos reproduced from them (DALL·E samples, RT-1/RT-2 frames, AlphaFold 2, Genie, ImageNet photos from MAE Fig. 2) remain their authors'.
- Fonts: Atkinson Hyperlegible and JetBrains Mono (OFL), KaTeX (MIT).
- Code: [MIT](LICENSE). Lecture content (slides, data, docs): [CC BY 4.0](LICENSE-content).

Matan Fainzilber · fainzilber@mail.tau.ac.il

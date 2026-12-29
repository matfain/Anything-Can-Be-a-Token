# Lecture Content

What each slide shows, the numbers on it and where they come from, plus background notes for the harder slides. The slide code and `src/data/*.json` follow this document. If they disagree, one of them has a bug.

- **Talk:** the second of two M.Sc seminar talks (statistics & data science, Tel Aviv University). [Talk 1](https://github.com/matfain/Attention-Is-All-You-Need-Lecture) presented *Attention Is All You Need*. This one follows its impact through later work.
- **Theme:** *anything can be a token.* The Transformer block does not care what its tokens are. Field after field adopted it by answering three questions: how is the data cut into tokens, where is each token (position), and what does the model learn to predict (objective). Every paper slide is read through these three answers.
- **Level:** an overview of how the Transformer spread, one representative paper per idea, explained at the level of the concept. Slides must not contradict their papers. Implementation details stay off the slides unless they carry the concept.
- **Slide numbers:** "S8" is the footer number (title = S1). The ID in brackets (`s-bert`) is the file name in `src/slides/`.

| Part | Slides | Covers |
|---|---|---|
| 0 Refresher | S1–S5 | self-attention, attention sees a set, the general recipe, the citation tree |
| 1 Language | S6–S10 | encoder vs decoder, BERT, GPT-3, in-context learning |
| 2 Vision | S11–S18 | ViT, data vs built-in assumptions, positions on a grid, RoPE, MAE |
| 3 Spread | S19–S24 | audio (AST), time series (Chronos), tables (TabPFN) |
| 4 Multimodal | S25–S29 | CLIP, CLIP zero-shot, LLaVA, Whisper |
| 5 Frontiers | S30–S35 | DALL·E, RT-2, AlphaFold 2, where the field is going |
| 6 Summary | S36–S38 | the filled template, the full map, Questions; References backup |

## Conventions

- **Two recurring visuals.** The **template** (S4): raw data → Tokenize → Position → the same block × N → Objective. A compact strip of it sits under the title of every paper slide, with that paper's three answers. The **citation tree** (S5): the root is *Attention Is All You Need*, nodes are the papers in the talk by year of first public release, and every edge is a citation checked in the child paper's reference list. Each section opens with the tree, its branch lit.
- **Colours have fixed roles** (`docs/design.md`): text blue, images purple, audio / time series / tables teal, the joint embedding space green, generated output orange, the shared block indigo, masked tokens red, positions in warm hues.
- **Synthetic teaching examples.** Vectors, probabilities, cosines, angles and the small worked examples are synthetic, built to show the mechanism. Numbers quoted as results come from the papers, with the table or section given below. Displayed distributions sum to exactly 1.00.
- **Paper slides** follow one order where it fits: task → tokens → training → use → result. Section 5 marks each step with a phase tag.

## Part 0: Refresher

- **S1 Title** (s-title): *Anything Can Be a Token*, subtitle *The Impact of the Transformer*, seminar line, presenter and email. Five kinds of data (text, image, sound, time series, table) become tokens and flow into one shared block, which feeds three heads (next token, class label, forecast). Talk 1's motif of drifting attention lines in the background.
- **S2 Reminder #1: Self-Attention** (s-recap): one token's update on "the cat sat" (query = "sat"). 0 the tokens and their vectors · 1 a query, key and value for every token ("what am I looking for / what do I offer / what do I pass on") · 2 score → softmax: q·k = 0.4 / 1.8 / 0.9 → α = 0.15 / 0.60 / 0.25 · 3 weighted sum of the values + the residual → x′_sat · 4 the full block (attention + feed-forward, × N) and Attention(Q, K, V) = softmax(QKᵀ/√d_k) V.
- **S3 Reminder #2: Attention Sees a Set** (s-set): SelfAttn(PX) = P SelfAttn(X). "dog bites man" vs "man bites dog": "dog" gets the same output vector. Adding a position vector per location makes the outputs differ: order comes only from the added positions.
- **S4 Reminder #3: The General Recipe** (s-template): the template filled in for the 2017 translation model. 0 "the cat sat" · 1 Tokenize: subword tokens · 2 Embedding + Position: an embedding vector + a sinusoidal 1D position vector per token · 3 Same Block, in every field · 4 Objective: next-token probabilities on / in / at / the = 0.62 / 0.20 / 0.12 / 0.06 · 5 bottom line: later fields keep the block and change the three answers.
- **S5 Impact on the Entire Field** (s-tree): the citation tree, root only, then the five sections light up one by one.

## Part 1: Language

- **S6 Impact on Language Modeling** (s-tree-language): the tree, Language branch lit.
- **S7 Two Halves of the Transformer** (s-halves): the 2017 architecture splits. The encoder becomes **BERT** (2018): every token sees the whole sentence (full attention mask). The decoder without cross-attention becomes **GPT** (GPT-1, 2018): each token sees only the past (lower-triangular mask). Bottom line: pretrain once on unlabelled text, reuse for many tasks.
- **S8 BERT: Fill in the Blanks** (s-bert). Strip: subword · learned 1D · masked tokens. About 15 % of tokens are hidden ("the cat [MASK] on the mat" → sat 0.64 · sits 0.17 · lay 0.12 · slept 0.07, synthetic), predicted from both sides. Fine-tuning: one pretrained model, a small head per task, all weights tuned: sentiment (SST-2), question answering (SQuAD v1.1), named entities (CoNLL-2003). New state of the art on 11 NLP tasks. Sources: §3.1, abstract, Fig. 1.
- **S9 GPT-3: Next Token at Scale** (s-gpt3). Strip: subword · learned 1D · next token. The same kind of block, much larger:

  | | Transformer base (2017) | GPT-3 (2020) |
  |---|---|---|
  | layers | 6 encoder + 6 decoder | 96 (decoder only) |
  | d_model | 512 | 12,288 |
  | heads × d_head | 8 × 64 | 96 × 128 |
  | d_ff | 2,048 | 49,152 |
  | parameters | 65M | 175B |
  | training data | WMT EN→DE, 4.5M sentence pairs | 300B tokens |

  Plus the eight GPT-3 sizes (125M → 175B) as bars on a log axis, the 2017 base model as a grey first bar. Sources: GPT-3 Table 2.1 and §2.1; Vaswani et al. Table 3 and §5.1.
- **S10 In-Context Learning** (s-icl): GPT-3 Fig. 2.1 redrawn. Left, fine-tuning: a gradient update after every example. Right, in-context: one prompt that grows (zero-, one-, few-shot: "sea otter ⇒ loutre de mer", "peppermint ⇒ menthe poivrée", "plush giraffe ⇒ girafe peluche", then "cheese ⇒"), weights fixed, output "fromage". Last build, *It Grows With Scale*: TriviaQA accuracy vs model size (Table H.1). Few-shot 175B reaches 71.2, above the fine-tuned state of the art (68.0, a retrieval-based QA system):
  - zero-shot: 4.15 · 7.61 · 14.0 · 19.7 · 31.3 · 38.7 · 41.8 · 64.3
  - one-shot: 4.19 · 12.9 · 20.5 · 26.5 · 35.9 · 44.4 · 51.3 · 68.0
  - few-shot: 6.96 · 16.3 · 26.5 · 32.1 · 42.3 · 51.6 · 57.5 · 71.2
  - (125M · 350M · 760M · 1.3B · 2.7B · 6.7B · 13B · 175B)

## Part 2: Vision

- **S11 Impact on Vision** (s-tree-vision): the tree, Vision branch lit.
- **S12 ViT: An Image Is Worth 16×16 Words** (s-vit). Strip: 16×16 patches · learned 1D · class label. A synthetic cat picture → patches → one embedding vector per patch + a position vector per index ([CLS] at 0) → the encoder block → [CLS] attends to every patch (synthetic weights) → [CLS] output → MLP → softmax → class bars. Bottom line: [CLS] attends to every patch, and its output summarises the image (ViT §3.1, eq. 4).
- **S13 Data Instead of Built-In Assumptions** (s-vit-data). Phase 1, what a CNN assumes: a 3 × 3 vertical-edge filter slides over an 8 × 8 picture ("the 9 products of window and filter add up to one number": 1.6, 0.5, −2.4) → a feature map → three filters, three maps. Attention instead: one patch mixes every patch, with content-dependent weights. Two cards: the CNN builds in locality and smooth changes, attention builds in nothing and learns it. Phase 2, a redraw of ViT Fig. 4 (ResNet152x2 vs ViT-L/16, ImageNet 5-shot accuracy vs JFT subset 9M / 30M / 90M / 300M, values read from the plot): the CNN is ahead on less data, the ViT overtakes from about 90M. ViT's words: "large scale training trumps inductive bias".
- **S14 Where Is Each Patch?** (s-grid-pe): an 8 × 8 patch grid, each cell coloured by the cosine similarity of its position vector to the chosen patch's (click a patch to move it). Modes: 1D (raster index 0–63: the patch below is 8 steps away) · 2D (half the vector encodes the row, half the column) · learned (a synthetic version of ViT Fig. 7: rows and columns emerge from data). Beside it, the actual 12-number vectors of the chosen patch and two neighbours. Result, ViT Table 8 (ViT-B/16, ImageNet 5-shot linear accuracy): no positions 61.4 · 1D 64.2 · 2D 64.0 · relative 64.0. Positions matter, their type barely does.
- **S15 Adding Positions** (s-rope-add): three problems with adding a position vector to the input, each with its own panel. 0 "cat" at position m: x_m + p_m · 1 a projection is linear: q_m = W_Q x_m + W_Q p_m = content part + position part, the same for k · 2 ① Mixed: q·k has 4 terms, a 2 × 2 grid, the two mixed ones (one token's content × the other's position) outlined red · 3 ② Where, Not How Far: "the cat" at positions 2, 3 scores 0.90, at 7, 8 scores 0.27: same words, same distance, different score (synthetic d = 8 model: sinusoidal positions, fixed random W_Q, W_K) · 4 ③ Added Once: position enters only at layer 1 · 5 next, RoPE: position enters the score only through m − n, in every layer.
- **S16 RoPE: Rotate Instead of Add** (s-rope). q and k written as pairs (q₁,q₂ | q₃,q₄ | …). Left, a dial for pair 1 and a clickable token track. Right, numbered steps that stay on screen: 1 one pair, q·k = |q||k| cos α · 2 turn the query by its position: q → R(mθ) q (length unchanged) · 3 turn the key by its position: k → R(nθ) k · 4 the angle between becomes α + (m − n)θ (readout 60° + 2·30° = 120°) · 5 shift both: same offset, same score · 6 every pair, its own speed θᵢ: score = Σᵢ |qᵢ||kᵢ| cos(αᵢ + (m − n)θᵢ), v is not rotated. Last build: S15's three problems answered as cards, No Mixed Terms · Only the Offset · Every Layer. Dial values are synthetic (θ = 30° per position, so the turn is visible).
- **S17 RoPE on a Grid** (s-rope-2d): axial 2D RoPE. q = (x pairs | y pairs): the x pairs turn with the column, the y pairs with the row. Steps: 1 offset (Δx, Δy), a neighbour is one step · 2 two groups, worked example (q at x = 1, y = 2 turns its x pairs by 1θ and its y pairs by 2θ) · 3 score = Σ_x cos(αᵢ + θᵢΔx) + Σ_y cos(αⱼ + θⱼΔy) · 4 the grid becomes the score from q to every patch · 5 move q: the pattern moves with it · 6 results (RoPE-ViT, ViT-B, learned added positions → 2D RoPE): COCO detection 49.4 → 50.8 box AP (Table 1), ADE20k segmentation 47.7 → 49.0 mIoU (Table 3) · 7 volumes: a z group, and the heatmap becomes three stacked slices of a 3D volume.
- **S18 MAE: BERT for Images** (s-mae). Strip: patches · 2D sine-cosine · masked patches. 0 the picture · 1 hide 75 % of the patches · 2 the encoder sees only the visible ones · 3 a small decoder fills in the rest · 4 real outputs from MAE Fig. 2 (masked, reconstruction, original) · 5–6 reuse the encoder: a linear head → "cat" (ImageNet-1K, ViT-H 87.8 %, abstract), a detection head → boxes (COCO, ViT-L 53.3 box AP vs 49.3 with supervised pretraining, Table 4).

## Part 3: Spread

- **S19 Impact on Audio, Time Series and Tables** (s-tree-spread): the tree, Spread branch lit.
- **S20 One Template, Three Kinds of Data** (s-template-spread): S4's stages as a grid. Two reference rows (text: Transformer, image: ViT) and the shared block, then audio, time series and a table each get a row with "?" in every slot. S21–S23 fill them.
- **S21 AST: Sound as an Image** (s-ast). Strip: spectrogram patches · learned 2D grid · class label. A waveform (three barks) → a log-Mel spectrogram → 16×16 patches → [CLS] + patch tokens → the encoder, started from ViT weights trained on photos → one independent score per class (bark 0.93, speech 0.07, siren 0.04; AudioSet is multi-label, so sigmoid, not softmax). Results, all single models: 0.459 mAP on AudioSet, 95.6 % on ESC-50, 98.1 % on Speech Commands V2, and ImageNet start vs random start 0.366 → 0.459 (Tables 2, 7).
- **S22 Chronos: Time Series as Language** (s-chronos). Strip: binned values · order in time · next token. Daily sales, one value per day (4 weeks, weekly pattern) → the values, scaled by their mean absolute value, are cut into bins (4, 8, 32; a live slider): each bin is a word, so the series becomes a sentence of token ids, one per day (the day is the token's position) → T5's encoder–decoder, trained from scratch on time series, gives a probability for every bin at the next day → sampling many futures gives a median and a 10–90 % band. Trained on 28 public datasets mixed into 10M series (TSMixup) and 1M synthetic Gaussian-process series (KernelSynth). Result, 27 datasets it never saw (Fig. 5, aggregated relative WQL, lower is better, seasonal naive = 1): TFT 0.639, **Chronos-T5 Large (zero-shot) 0.645**, N-HiTS 0.672, PatchTST 0.684, DeepAR 0.733, AutoARIMA 0.761, AutoETS 0.838, Seasonal Naive 1.000.
- **S23 TabPFN: A Table Is a Set** (s-tabpfn). Strip: one token per cell · none: rows are a set · test labels in context. A synthetic patient table (age, blood pressure, smoker → heart disease?), six training rows and two test rows → one token per cell → attention across the features of a row → attention down a column (test rows attend only to training rows) → predicted labels → shuffle the rows: the same predictions (callback to S3: here, being blind to order is the right property).
- **S24 TabPFN: Learning to Do Inference** (s-tabpfn-bayes): left, pretraining once on synthetic data, as a loop: sample a random causal model → it generates a table → predict its held-out labels (a gradient update) → repeat ~100 million times. Right, a new real table: one forward pass with fixed weights gives p(y_test | x_test, D_train), the posterior predictive. Results (main text, 29 classification datasets up to 10,000 samples, normalized ROC AUC): CatBoost 0.752 vs TabPFN 0.939 with defaults, 0.822 vs 0.952 both tuned for 4 h; TabPFN's default takes 2.8 s on average.

## Part 4: Multimodal

- **S25 Impact on Multimodal Models** (s-tree-multimodal): the tree, Multimodal branch lit.
- **S26 CLIP: Two Encoders, One Space** (s-clip). Strip: patches + subwords · per encoder · match image ↔ caption. A batch of four photos and captions → image encoder (ViT) and text encoder (Transformer), one vector each → the 4 × 4 cosine matrix ("N = 4 here, 32,768 in training", §2.5) → objective: each photo picks its own caption → **Row by Row**: the cells become softmax probabilities over each row (logits = 100 · cos), ℓ = −log of the true pair, row 1: −log 0.72 = 0.33 → **Column by Column**: the same down each column, column 3: −log 0.70 = 0.36, loss = average of all 8 = 0.19 (Fig. 3, symmetric cross-entropy) → 400M pairs from the web (§2.2). The cosines are a synthetic batch during training, with close wrong pairs, so the probabilities are not all 1 and 0.
- **S27 CLIP as a Zero-Shot Classifier** (s-clip-zeroshot): one photo (a wolf-like dog) and a clickable pool of 8 labels. Labels become prompts "a photo of a {label}." (§3.1.4) → cosines 0.30, 0.28, 0.27, 0.26 → softmax of 100 · cos → 0.83, 0.11, 0.04, 0.02 · add "wolf": dog drops to 0.64, wolf 0.23 (probabilities are relative to the labels offered) · on ImageNet, 76.2 % zero-shot, equal to a supervised ResNet-50 (§3.1.3). Bottom line: a linear classifier whose weights are written by the text encoder (§3.1.2).
- **S28 LLaVA: A Photo Becomes Words** (s-llava). Strip: image + text tokens · one 1D sequence · next token (answer). A photo → CLIP's image encoder (frozen) → one trained projection W: H_v = W Z_v, vectors the size of word embeddings (§4) → image tokens, then the question tokens → the language model (Vicuna) writes the answer token by token. Training in two stages, CLIP frozen: 595K captioned images train W, then 158K conversations written by GPT-4 train W and the language model (§4–5). The bottom line names the result a vision-language model (VLM).
- **S29 Whisper: Speech In, Text Out** (s-whisper). Strip: frames + subwords · sinusoidal · next token (text). 30 s of audio → a log-Mel spectrogram (80 frequencies, every 10 ms) → time frames as tokens with sinusoidal positions → the 2017 encoder–decoder → the decoder writes text token by token, attending to the audio. The task is given as tokens at the start of the decoder's text: language, transcribe or translate, timestamps or not (§2.3). Trained on 680,000 hours of web audio with transcripts. Result, word error rate (Table 2), a model trained on LibriSpeech (wav2vec 2.0 Large) vs Whisper Large V2 zero-shot: 2.7 vs 2.7 on LibriSpeech, 29.3 vs 12.8 averaged over 13 other datasets.

## Part 5: Frontiers

- **S30 Impact on the Frontiers** (s-tree-frontiers): the tree, Frontiers branch lit.
- **S31 DALL·E: Training** (s-dalle). Strip: subwords + image codes · text 1D, image row + col · next token. 0 the task: "a tapir made of accordion" → an image (a real Fig. 2 sample) · 1 the image tokenizer: an autoencoder turns a photo into a 32 × 32 grid of codes from a learned codebook of 8,192 and rebuilds it (reconstruction loss), trained on images alone, then frozen (§2.1) · 2 one sequence: the caption, then its 1,024 image codes, 250M pairs · 3 a 12B decoder-only Transformer predicts the next token (§2.2).
- **S32 DALL·E: Drawing From a Caption** (s-dalle-gen): only the caption → a probability for every code, one is drawn into slot 1 → it joins the context, the next is drawn → the first row → all 1,024 → the tokenizer's decoder turns the codes into pixels → drawing is random, so 512 samples per caption are reranked by CLIP (§2.6) → result: human judges vs DF-GAN on 1,000 MS-COCO captions, DALL·E preferred 90.0 % for realism and 93.3 % for matching the caption (Fig. 7, Appendix F).
- **S33 RT-2: Robot Actions as Tokens** (s-rt2). Strip: image + words + actions · as in the VLM · next token (action). Task: camera image + instruction → a vision-language model → an action (VLA: vision-language-action) · input: the camera image + "Q: what action should the robot take to [task]? A:" · output: 8 numbers (done? · Δx Δy Δz · Δroll Δpitch Δyaw · gripper), each cut into 256 bins · training: people steered the robot with VR controllers, every frame + its action is one example, mixed with web data (RT-1's 130k demonstrations, 700+ tasks, 13 robots) · use: a loop, camera → RT-2 → 8 action tokens → the arm moves → again, 1–3 times a second · result (Tables 4–5, RT-1 vs RT-2): seen tasks 92 vs 91 %, unseen objects and scenes 32 vs 62 %, new kinds of instruction 17 vs 60 %. Robot frames from RT-1 Fig. 1.
- **S34 AlphaFold 2: A Protein as Tokens** (s-alphafold): task: a chain of amino acids → its 3D structure (measuring one takes months) · tokens: one per residue, plus pair tokens i × j, and it also reads the same protein in other species · model: attention × 48 finds which residues touch (the pair grid sharpens, synthetic) · training: a structure module outputs (x, y, z) per atom, compared with measured structures · result: CASP14 median backbone error 0.96 Å vs 2.8 Å for the next best method (a carbon atom ≈ 1.4 Å), and the 2024 Nobel Prize in Chemistry (nobelprize.org). Real structure: CASP14 target T1049 (Fig. 1b).
- **S35 Where It's Going** (s-outlook): five tiles. Physical AI (π0, Gemini Robotics, NVIDIA GR00T: camera, words, actions) · Agents (coding and computer-use agents: tool calls, clicks) · World Models (Genie 3, NVIDIA Cosmos; Genie: 11B, 30,000 hours of video: frames + actions) · Video and Music (Veo 3, Sora 2, Suno, Lyria: space-time patches and audio, mostly with a diffusion objective) · Reasoning (OpenAI o1, DeepSeek-R1: thought tokens). Bottom line: each frontier starts with the same question, what is a token here?

## Part 6: Summary

- **S36 The Template, Filled** (s-template-full): one row per paper slide (data glyph, name, the three answers from its strip) around one shared block, revealed section by section: Transformer · BERT, GPT-3 · ViT, MAE · AST, Chronos, TabPFN · CLIP, LLaVA, Whisper · DALL·E, RT-2, AlphaFold 2.
- **S37 The Full Map** (s-tree-full): 0 the whole tree · 1 the citation cloud: one dot per 100 works citing the Transformer, by year (OpenAlex, Nov 2026: 2017 73 · 2018 1,025 · 2019 4,225 · 2020 8,545 · 2021 14,414 · 2022 16,663 · 2023 25,782 · 2024 30,979 · 2025 32,012), placed at random in its year's row, 151,778 in total · 2 fifteen well-known systems the talk skipped, as faint nodes (GPT-4, Llama, DeepSeek-R1, ViTDet, SAM, wav2vec 2.0, GPT-4o, Gemini 2.5, DiT, Gato, Sora, π0, AlphaFold 3, Veo 3, Genie 3). Counts are real, dot positions are not.
- **S38 Questions?** (s-questions): the shared block with every kind of data from the talk flowing into it, and eight tiles that jump to a slide (Esc or "← back to Questions" returns): The General Recipe · BERT · ViT · RoPE · Chronos (opens on the mechanism) · CLIP · DALL·E: Training · RT-2 (opens on the loop).
- **References** (s-refs, unnumbered backup): the 20 sources below.

## Citation tree

Year = first public release (Nature for AlphaFold 2 and TabPFN v2). The drawn edges are citations checked in the child's reference list, chosen to show the concept each paper carried forward.

| Node | Year | Drawn from | Concept carried |
|---|---|---|---|
| Transformer | 2017 | (root) | |
| GPT-1 | 2018 | Transformer | decoder, generative pretraining |
| BERT | 2018 | Transformer | encoder, masked pretraining |
| GPT-3 | 2020 | GPT-1 | next token at scale, in-context learning |
| ViT | 2020 | BERT | image patches as tokens, [CLS] |
| RoFormer (RoPE) | 2021 | Transformer | rotary positions |
| MAE | 2021 | ViT, BERT | masked patches |
| AST | 2021 | ViT | spectrogram patches |
| CLIP | 2021 | ViT | two encoders, one embedding space |
| DALL·E | 2021 | Transformer, CLIP | text + image tokens, next token |
| AlphaFold 2 | 2021 | Transformer | residues as tokens |
| Whisper | 2022 | Transformer, CLIP | spectrogram frames → text |
| LLaVA | 2023 | CLIP | image tokens inside a language model |
| RT-2 | 2023 | CLIP | robot actions as tokens |
| Chronos | 2024 | GPT-3 | time series as language |
| RoPE-ViT | 2024 | RoFormer | axial 2D RoPE |
| TabPFN v2 | 2025 | GPT-3 | tables as sets, in-context learning |

## Notes on the harder slides

### S15–S16 why rotate, and why pairs
- Adding p_m before W_Q, W_K mixes content and position: q·k expands into four terms, two of them mixed. Even the position-only term passes through W, so the score depends on m and n, not only on m − n.
- RoPE rotates q and k inside the score instead. Turning q by mθ and k by nθ leaves an angle of α + (m − n)θ between them: only the offset survives, lengths are unchanged, and it happens in every layer.
- Rotating pairs *is* rotating the whole vector: any rotation that composes additively with position (R(m)ᵀR(n) = R(n − m)) splits, in a suitable basis, into independent 2D rotations in perpendicular planes. Which numbers form a pair has no meaning of its own: W_Q and W_K are learned and put information into the pairs knowing they will turn.
- Many speeds, not one: a single θ repeats after 360°/θ positions (12 at θ = 30°). The speeds θᵢ = 10000^(−2(i−1)/d) run from about 57° down to about 0.006° per position, like the hands of a clock: fast pairs tell nearby offsets apart, slow pairs barely turn and act as content matching.

### S26 the CLIP loss
- Each row of the batch's similarity matrix is an N-way classification: photo i must pick caption i among the N captions. The logits are 100 · cos (CLIP's learned scale, initialised at 1/0.07 and capped at 100), and the loss is cross-entropy with the diagonal as the label. Each column is the same with the roles swapped. The total is the average of both (the InfoNCE, or multi-class N-pair, loss).
- The gradient on a wrong pair is its softmax probability, so close wrong pairs are pushed down most. The goal is relative: the true pair must win its row and its column, not reach a fixed value.

### S22 Chronos
- Uniformly spaced series only. One token per time step, no patching. Calendar features are ignored: the order is the only time information (T5's relative positions). Context 512 steps, forecasts up to 64.
- The bars compare models trained on these 27 datasets (TFT, N-HiTS, PatchTST, DeepAR; AutoARIMA and AutoETS fitted per series) with Chronos, which never saw them. WQL scores a probabilistic forecast at the quantiles 0.1 … 0.9. Each model's WQL is divided by Seasonal Naive's on the same dataset, and the ratios are combined with a geometric mean.

### S14 "5-shot"
ViT's linear 5-shot accuracy: freeze the model, take its representation of 5 labelled images per ImageNet class, fit a linear classifier by regularised least squares (closed form), and measure accuracy on the validation set (ViT §4.1). A cheap way to compare representations, used for ablations. Not GPT-3's few-shot, where the examples go into the prompt and no weights change.

### S29 Whisper
- The ground truth is transcripts found online with the audio (weak supervision), filtered: machine-made captions removed by heuristics, language mismatches dropped or kept as translation pairs, duplicates and test-set overlap removed. Of the 680,000 hours, 117,000 cover 96 other languages and 125,000 are translation to English.
- The task tokens (`<|en|>`, `<|transcribe|>` or `<|translate|>`, `<|notimestamps|>`) are the first tokens of the decoder's text. Training examples carry the prefix that matches their target, so at use time the prefix chooses the task.
- Table 2 pairs Whisper with the LibriSpeech-trained model whose LibriSpeech score is closest, to isolate robustness off that benchmark.

### S28 LLaVA
The CLIP encoder gives one feature per patch, and W maps each to a word-sized vector. The language model attends to these image tokens with its ordinary self-attention. Stage 1 trains only W ("a compatible visual tokenizer for the frozen LLM"). Stage 2's conversations were written by a text-only GPT-4 given captions and bounding boxes. Not the first VLM (Flamingo and BLIP-2 came earlier); its contribution is the simple open recipe and the instruction data.

### S31–S32 DALL·E
- Two models, trained in turn. The dVAE (encoder + decoder) converts between pixels and code ids and is frozen after stage 1. The 12B Transformer is decoder-only: there is no separate text encoder, the caption is the start of the sequence, and image tokens attend to it with causal self-attention.
- The Transformer uses only the code *ids*: it learns its own embedding for each of the 16,384 text and 8,192 image ids. Training predicts every next token in parallel under the causal mask. Drawing writes one code at a time.

### S33 RT-2
The input is always the current camera image + the same prompt. The output is 8 action tokens, each a small change, not a goal pose. The robot runs a closed loop: the next image shows the result of the last move. Action tokens are existing tokens of the VLM (PaLI-X's number tokens, or PaLM-E's 256 least-used tokens), and decoding is restricted to them when controlling the robot.

### S34 AlphaFold 2
- Input: the sequence, a multiple sequence alignment of the same protein across species (from a database search) and optional templates. Positions that mutate together across species are likely in contact.
- Two grids of tokens: species × residues, and residues × residues (pairs, starting from the relative position along the chain). The Evoformer's 48 blocks attend along rows and columns, turn co-variation into pair information and keep the pair grid geometrically consistent. A structure module places a rigid frame per residue and predicts side-chain torsion angles, and standard bond geometry gives every heavy atom's coordinates. The whole pass is repeated (recycling).
- The output is an atomic model (atoms + coordinates), not a density. Ground truth: atomic models from the Protein Data Bank (fitted by scientists into X-ray, NMR and cryo-EM data), plus confident predictions on ~350,000 unlabelled sequences (self-distillation). The loss (FAPE) measures position errors in each residue's local frame.

## Decisions to keep

- One representative paper per idea, even when an earlier paper introduced it.
- Dates on the tree are first public release. Citations name the venue.
- Paper slides carry the compact template strip, and the S36 rows copy the strips.
- Visuals use synthetic numbers. Quoted results come from the papers and say what was compared.
- No RoPE row on S36: RoPE changes only the Position answer.
- Images: ImageNet photos taken from MAE Fig. 2, robot frames from RT-1 Fig. 1, generated images from DALL·E Fig. 2, the protein from AlphaFold 2 Fig. 1b, world-model frames from Genie Fig. 1, the robot photo on S35 from RT-2 Fig. 2.

## Sources

The deck's References slide lists the same 20 entries.

| Work | Venue | Link |
|---|---|---|
| Vaswani et al. Attention Is All You Need | NeurIPS 2017 | [arXiv:1706.03762](https://arxiv.org/abs/1706.03762) |
| Radford et al. Improving Language Understanding by Generative Pre-Training (GPT-1) | OpenAI 2018 | [PDF](https://cdn.openai.com/research-covers/language-unsupervised/language_understanding_paper.pdf) |
| Devlin et al. BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding | NAACL 2019 | [arXiv:1810.04805](https://arxiv.org/abs/1810.04805) |
| Brown et al. Language Models are Few-Shot Learners (GPT-3) | NeurIPS 2020 | [arXiv:2005.14165](https://arxiv.org/abs/2005.14165) |
| Dosovitskiy et al. An Image is Worth 16x16 Words (ViT) | ICLR 2021 | [arXiv:2010.11929](https://arxiv.org/abs/2010.11929) |
| Su et al. RoFormer: Enhanced Transformer with Rotary Position Embedding | Neurocomputing 2024 | [arXiv:2104.09864](https://arxiv.org/abs/2104.09864) |
| He et al. Masked Autoencoders Are Scalable Vision Learners (MAE) | CVPR 2022 | [arXiv:2111.06377](https://arxiv.org/abs/2111.06377) |
| Heo et al. Rotary Position Embedding for Vision Transformer (RoPE-ViT) | ECCV 2024 | [arXiv:2403.13298](https://arxiv.org/abs/2403.13298) |
| Gong et al. AST: Audio Spectrogram Transformer | Interspeech 2021 | [arXiv:2104.01778](https://arxiv.org/abs/2104.01778) |
| Ansari et al. Chronos: Learning the Language of Time Series | TMLR 2024 | [arXiv:2403.07815](https://arxiv.org/abs/2403.07815) |
| Hollmann et al. Accurate Predictions on Small Data with a Tabular Foundation Model (TabPFN) | Nature 2025 | [doi:10.1038/s41586-024-08328-6](https://doi.org/10.1038/s41586-024-08328-6) |
| Radford et al. Learning Transferable Visual Models From Natural Language Supervision (CLIP) | ICML 2021 | [arXiv:2103.00020](https://arxiv.org/abs/2103.00020) |
| Liu et al. Visual Instruction Tuning (LLaVA) | NeurIPS 2023 | [arXiv:2304.08485](https://arxiv.org/abs/2304.08485) |
| Radford et al. Robust Speech Recognition via Large-Scale Weak Supervision (Whisper) | ICML 2023 | [arXiv:2212.04356](https://arxiv.org/abs/2212.04356) |
| Ramesh et al. Zero-Shot Text-to-Image Generation (DALL·E) | ICML 2021 | [arXiv:2102.12092](https://arxiv.org/abs/2102.12092) |
| Brohan et al. RT-1: Robotics Transformer for Real-World Control at Scale | RSS 2023 | [arXiv:2212.06817](https://arxiv.org/abs/2212.06817) |
| Brohan et al. RT-2: Vision-Language-Action Models Transfer Web Knowledge to Robotic Control | CoRL 2023 | [arXiv:2307.15818](https://arxiv.org/abs/2307.15818) |
| Jumper et al. Highly Accurate Protein Structure Prediction with AlphaFold | Nature 2021 | [doi:10.1038/s41586-021-03819-2](https://doi.org/10.1038/s41586-021-03819-2) |
| Bruce et al. Genie: Generative Interactive Environments | ICML 2024 | [arXiv:2402.15391](https://arxiv.org/abs/2402.15391) |
| The Nobel Prize in Chemistry 2024 | nobelprize.org | [link](https://www.nobelprize.org/prizes/chemistry/2024/summary/) |

Citation counts on S37: [OpenAlex](https://openalex.org), fetched November 2026.

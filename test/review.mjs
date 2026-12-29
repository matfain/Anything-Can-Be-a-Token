// Self-review: opens dist/lecture.html OFFLINE in Chromium, screenshots every slide × build state
// and key widget states into review/<label>/, and checks build reversibility, click isolation,
// widget reset, footer + Questions navigation, text size, titles, console errors and network requests.
// Problems are listed in review/<label>/report.txt. Look at the screenshots too: the checks cannot see layout.
// Usage: npm run review                    → review/latest/
//        npm run review -- before-fix      → review/before-fix/
//        npm run review -- --firefox       → also a quick Firefox pass (npx playwright install firefox)
import { chromium, firefox } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const withFirefox = args.includes('--firefox');
const label = args.find((a) => !a.startsWith('--')) || 'latest';
const outDir = path.join(root, 'review', label);
fs.rmSync(outDir, { recursive: true, force: true });
if (withFirefox) fs.mkdirSync(path.join(outDir, 'firefox'), { recursive: true });
fs.mkdirSync(path.join(outDir, 'viewports'), { recursive: true });
const url = 'file://' + path.join(root, 'dist', 'lecture.html');
const SETTLE = 450;
const problems = [];

// Key widget states per slide: { 's-id': [[name, async (page) => {...}, build (default: last)], ...] }.
// Each one is screenshotted, and the check fails if the interaction advances the deck. Example:
//   's-pe': [[ 'pos-60', setRange('#s-pe input[type=range]', 60) ]],
const setRange = (sel, v) => (p) => p.evaluate(([sel, v]) => { const r = document.querySelector(sel); r.value = v; r.dispatchEvent(new Event('input')); }, [sel, v]);
const WIDGETS = {
  's-clip-zeroshot': [
    ['add-fox', (p) => p.click('#s-clip-zeroshot .s-zs-chip[data-l="fox"]'), 3],
    ['remove-dog', (p) => p.click('#s-clip-zeroshot .s-zs-chip[data-l="dog"]'), 5],
  ],
};
// A slide with Questions tiles (.qa-tile[data-target]) to test jump + back, or null.
const QA_SLIDE = 's-questions';

async function openPage(browserType, viewport, reducedMotion = 'no-preference') {
  const browser = await browserType.launch();
  const context = await browser.newContext({ viewport, offline: true, reducedMotion });
  const page = await context.newPage();
  const log = [];
  await page.route('**/*', (route) => {
    const u = route.request().url();
    if (u.startsWith('file:') || u.startsWith('data:')) return route.continue();
    log.push(`NETWORK REQUEST blocked: ${u}`);
    return route.abort();
  });
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) log.push(`console.${m.type()}: ${m.text()}`); });
  page.on('pageerror', (e) => log.push(`pageerror: ${e.message}`));
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  return { browser, page, log };
}

const go = (page, id, b) => page.evaluate(([id, b]) => window.deck.go(id, b), [id, b]);
const sig = (page) => page.evaluate(() => {
  const el = document.querySelector('.slide.active');
  const c = el.cloneNode(true);
  c.querySelectorAll('.pulse').forEach((p) => p.remove());
  c.querySelectorAll('[class]').forEach((e) => e.setAttribute('class', [...e.classList].sort().join(' ')));
  return c.innerHTML.replace(/ class=""/g, '');
});

async function chromiumPass() {
  const { browser, page, log } = await openPage(chromium, { width: 1920, height: 1080 });
  const slides = await page.evaluate(() => window.deck.list());
  // Fonts actually loaded?
  await go(page, slides[0].id, 0);
  await page.waitForTimeout(600);
  const fontsOk = await page.evaluate(async () => {
    await document.fonts.ready;
    const loaded = new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '')));
    return ['Atkinson Hyperlegible', 'JetBrains Mono', 'KaTeX_Main', 'KaTeX_Math'].map((f) => [f, loaded.has(f)]);
  });
  fontsOk.filter(([, ok]) => !ok).forEach(([f]) => problems.push(`font not available: ${f}`));

  let n = 0;
  for (const s of slides) {
    for (let b = 0; b <= s.builds; b++) {
      await go(page, s.id, b);
      await page.waitForTimeout(SETTLE);
      await page.screenshot({ path: path.join(outDir, `${String(++n).padStart(3, '0')}-${s.id}-b${b}.png`) });
    }
    for (const [name, act, wb] of WIDGETS[s.id] || []) {
      await go(page, s.id, wb ?? s.builds);
      await page.waitForTimeout(150);
      const before = await page.evaluate(() => window.deck.state());
      await act(page);
      await page.waitForTimeout(SETTLE);
      const after = await page.evaluate(() => window.deck.state());
      if (before.id !== after.id || before.build !== after.build) problems.push(`${s.id}: widget "${name}" advanced the deck`);
      await page.screenshot({ path: path.join(outDir, `${String(++n).padStart(3, '0')}-${s.id}-widget-${name}.png`) });
    }
  }

  // Reversibility: forward through all builds, then back; states must match exactly.
  for (const s of slides) {
    if (!s.builds) continue;
    await go(page, s.id, 0);
    const fwd = [];
    for (let b = 0; b <= s.builds; b++) {
      if (b) await page.evaluate(() => window.deck.next());
      await page.waitForTimeout(SETTLE);
      fwd.push(await sig(page));
    }
    for (let b = s.builds; b >= 0; b--) {
      await page.waitForTimeout(SETTLE);
      if ((await sig(page)) !== fwd[b]) problems.push(`${s.id}: build ${b} differs going backward`);
      if (b) await page.evaluate(() => window.deck.prev());
    }
  }
  // Entering backward shows the final build state.
  for (let i = 1; i < slides.length; i++) {
    await go(page, slides[i].id, 0);
    await page.evaluate(() => window.deck.prev());
    const st = await page.evaluate(() => window.deck.state());
    if (st.id !== slides[i - 1].id || st.build !== slides[i - 1].builds) problems.push(`backward entry into ${slides[i - 1].id} not at final build`);
  }
  // Background click advances; ArrowLeft goes back.
  if (slides.length > 1 || slides[0].builds) {
    await go(page, slides[0].id, 0);
    await page.mouse.click(1500, 300);
    await page.waitForTimeout(100);
    const st = await page.evaluate(() => window.deck.state());
    if (st.id === slides[0].id && st.build === 0) problems.push('background click did not advance');
    await page.keyboard.press('ArrowLeft');
    await page.waitForTimeout(100);
    const back = await page.evaluate(() => window.deck.state());
    if (back.id !== slides[0].id || back.build !== 0) problems.push('ArrowLeft navigation failed');
  }

  // Footer: clicking a part jumps to that part's first slide with a footer.
  const withFooter = slides.find((s) => s.footer);
  if (withFooter) {
    for (const part of [...new Set(slides.filter((s) => s.footer).map((s) => s.part))]) {
      const target = slides.find((s) => s.part === part && s.footer);
      await go(page, withFooter.id, 0);
      await page.click(`.footer .seg[data-part="${part}"]`);
      await page.waitForTimeout(80);
      if ((await page.evaluate(() => window.deck.state().id)) !== target.id) problems.push(`footer: part ${part} did not jump to ${target.id}`);
    }
  }

  // Questions tiles: jump to the target in its final build, show the back button,
  // return by button (and by Esc); the button disappears once you navigate away.
  if (QA_SLIDE) {
    await go(page, QA_SLIDE, 0);
    const qaTargets = await page.evaluate((q) => [...document.querySelectorAll(`#${q} .qa-tile`)].map((t) => [t.dataset.target, t.dataset.b]), QA_SLIDE);
    for (const [i, [target, tb]] of qaTargets.entries()) {
      await go(page, QA_SLIDE, 0);
      await page.waitForTimeout(80);
      await page.click(`#${QA_SLIDE} .qa-tile[data-target="${target}"]`);
      await page.waitForTimeout(150);
      const st = await page.evaluate(() => window.deck.state());
      if (st.id !== target || st.build !== (tb === undefined ? st.builds : +tb) || !st.qa) problems.push(`Q&A tile ${target}: landed on ${st.id} b${st.build}/${st.builds}, back=${st.qa}`);
      if (!(await page.isVisible('.back-btn'))) problems.push(`Q&A tile ${target}: back button not visible`);
      if (i % 2) await page.keyboard.press('Escape'); else await page.click('.back-btn');
      await page.waitForTimeout(150);
      if ((await page.evaluate(() => window.deck.state().id)) !== QA_SLIDE) problems.push(`Q&A tile ${target}: back (${i % 2 ? 'Esc' : 'button'}) did not return`);
    }
  }

  // Text size audit: no rendered text below 20px (canvas px).
  const small = await page.evaluate(async (ids) => {
    const out = [];
    for (const id of ids) {
      window.deck.go(id, 99);
      await new Promise((r) => setTimeout(r, 60));
      const el = document.getElementById(id);
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        if (!node.textContent.trim()) continue;
        const p = node.parentElement;
        if (p.closest('.katex, .amap.thumb, .amap.faded, .motif')) continue;
        const fs = parseFloat(getComputedStyle(p).fontSize);
        if (fs < 20) out.push(`${id}: "${node.textContent.trim().slice(0, 30)}" ${fs}px`);
      }
    }
    return out;
  }, slides.map((s) => s.id));
  small.forEach((m) => problems.push('text < 20px: ' + m));

  // No on-slide spec IDs ("slide 2.10", "(see 4.2)", "2.1b", "s-2-3") and no wrapped titles.
  const audit = await page.evaluate(async (ids) => {
    const out = [];
    const SPEC = [/\b(slide|see)\s+\d\.\d+/i, /\b\d\.\d+[ab]\b/, /\bs-\d(-\d+[ab]?)?\b/];
    for (const id of ids) {
      window.deck.go(id, 99);
      await new Promise((r) => setTimeout(r, 60));
      const el = document.getElementById(id);
      const clone = el.cloneNode(true);
      clone.querySelectorAll('.katex').forEach((k) => k.remove());
      const txt = clone.textContent;
      SPEC.forEach((re) => { const m = txt.match(re); if (m) out.push(`${id}: on-slide spec ID "${m[0]}"`); });
      const t = el.querySelector('.slide-title');
      if (t) {
        const lh = parseFloat(getComputedStyle(t).lineHeight) || parseFloat(getComputedStyle(t).fontSize) * 1.15;
        if (t.getBoundingClientRect().height / window.Deck.scale > lh * 1.5) out.push(`${id}: title wraps`);
      }
    }
    return out;
  }, slides.map((s) => s.id));
  problems.push(...audit);

  // Viewports (letterboxing).
  for (const vp of [{ width: 1366, height: 768 }, { width: 1024, height: 768 }]) {
    await page.setViewportSize(vp);
    for (const id of slides.slice(0, 2).map((s) => s.id)) {
      await go(page, id, 0);
      await page.waitForTimeout(SETTLE);
      await page.screenshot({ path: path.join(outDir, 'viewports', `${id}-${vp.width}x${vp.height}.png`) });
    }
  }
  problems.push(...log.map((l) => 'chromium ' + l));
  await browser.close();
}

async function firefoxPass() {
  const { browser, page, log } = await openPage(firefox, { width: 1920, height: 1080 });
  const slides = await page.evaluate(() => window.deck.list());
  for (const s of slides) {
    await go(page, s.id, s.builds);
    await page.waitForTimeout(SETTLE);
    await page.screenshot({ path: path.join(outDir, 'firefox', `${s.id}-final.png`) });
  }
  problems.push(...log.map((l) => 'firefox ' + l));
  await browser.close();
}

async function reducedMotionPass() {
  const { browser, page, log } = await openPage(chromium, { width: 1920, height: 1080 }, 'reduce');
  const r = await page.evaluate(() => window.Deck.reduced);
  if (!r) problems.push('reduced motion not detected');
  // Any ambient animation (e.g. a title motif with class .motif) must stand still.
  const first = (await page.evaluate(() => window.deck.list()))[0].id;
  await go(page, first, 0);
  await page.waitForTimeout(300);
  const snap = () => page.evaluate(() => [...document.querySelectorAll('.slide.active .motif *')].map((e) => e.getAttribute('style')).join('|'));
  const a = await snap();
  await page.waitForTimeout(600);
  if (a !== (await snap())) problems.push('ambient animation moves under prefers-reduced-motion');
  problems.push(...log.map((l) => 'reduced ' + l));
  await browser.close();
}

await chromiumPass();
if (withFirefox) await firefoxPass();
await reducedMotionPass();
const size = (fs.statSync(path.join(root, 'dist/lecture.html')).size / 1024).toFixed(0);
const report = [`review ${label}: ${fs.readdirSync(outDir).filter((f) => f.endsWith('.png')).length} screenshots, file ${size} KB`,
  problems.length ? problems.map((p) => ' ✗ ' + p).join('\n') : ' ✓ no problems found'].join('\n');
fs.writeFileSync(path.join(outDir, 'report.txt'), report + '\n');
console.log(report);

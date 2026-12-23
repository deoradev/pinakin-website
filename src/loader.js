/**
 * The loading screen. The white logo fills with green as the real files arrive:
 * fonts, the opening scene and every pack on the shelf. Nothing here is a fake timer,
 * apart from a short minimum so the fill can be seen and a limit so nobody gets stuck.
 */
import { products } from './catalogue.js';
import { $, $$, asset, calm } from './util.js';

const SEEN_KEY = 'pinakin-seen';

/** The full opening plays once per visit. Coming back to the home page is quicker. */
function seenBefore() {
  try {
    const seen = sessionStorage.getItem(SEEN_KEY);
    sessionStorage.setItem(SEEN_KEY, '1');
    return Boolean(seen);
  } catch {
    return false;
  }
}

const MIN_MS = seenBefore() ? 350 : 1400;
const MAX_MS = 9000;

const screen = $('#loader');
const fill = $('#loaderFill');

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const loadImage = (src) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () =>
      img.decode
        ? img
            .decode()
            .catch(() => {})
            .then(resolve)
        : resolve();
    img.onerror = resolve;
    img.src = src;
  });

function filesToWaitFor() {
  const opening = $$('#home img').map((img) => img.getAttribute('src'));
  const shelf = products.flatMap((p) => {
    const files = [`${p.key}-front`];
    if (p.key !== 'mixed') files.push(`${p.key}-side`);
    if (p.sizes.some((s) => s.pack === 'carton' && s.stock)) files.push(`${p.key}-100`);
    return files.map((f) => asset(`assets/img/packs/${f}.webp`));
  });
  return [...new Set([...opening, ...shelf])];
}

/** Resolves when the page is ready to be seen. */
export async function loadEverything() {
  const jobs = [
    ...filesToWaitFor().map(loadImage),
    document.fonts?.ready,
    document.readyState === 'complete' || new Promise((r) => addEventListener('load', r, { once: true })),
  ];
  const started = performance.now();
  let done = 0;
  let shown = 0;
  let finished = false;

  jobs.forEach((job) => Promise.resolve(job).then(() => (done += 1)));

  // the green level eases towards the real progress, never ahead of it
  const drawn = new Promise((resolve) => {
    const step = () => {
      const elapsed = performance.now() - started;
      const real = finished ? 1 : Math.min(done / jobs.length, elapsed / MIN_MS);
      shown += (real - shown) * 0.12;
      if (real === 1 && shown > 0.985) shown = 1;
      fill.style.setProperty('--level', shown.toFixed(3));
      screen.setAttribute('aria-valuenow', Math.round(shown * 100));
      if (shown === 1) resolve();
      else requestAnimationFrame(step);
    };
    step();
  });

  await Promise.race([Promise.all(jobs), wait(MAX_MS)]);
  finished = true;
  await Promise.race([drawn, wait(MIN_MS + 1500)]); // a background tab pauses frames
}

/** Lift the screen away. Resolves as soon as the page starts to show. */
export async function hideLoader() {
  screen.classList.add('done');
  document.documentElement.classList.remove('loading');
  if (!calm) await wait(260);
  setTimeout(() => screen.remove(), 1200);
}

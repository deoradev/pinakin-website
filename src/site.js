/** What every page shares: top bar, header, contact links, scrolling words, bag count. */
import { showCount } from './bag.js';
import { findProduct, reducedSize, site } from './catalogue.js';
import { whatsappUrl } from './orders.js';
import { $, $$, calm, esc, perFrame, rupees, toast } from './util.js';

function startAnnouncement() {
  const bar = $('#ann');
  if (!bar) return; // bag and checkout stay quiet
  const { code, text, product: key } = site.offer;

  if (code) {
    bar.innerHTML = `${esc(text)} <u>Copy ${esc(code)}</u>`;
    bar.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(code);
        toast(`Code copied: ${code}`);
      } catch {
        toast(`Your code: ${code}`);
      }
    });
    return;
  }

  const product = findProduct(key);
  const size = product && reducedSize(product);
  if (!size) {
    bar.hidden = true;
    return;
  }
  bar.innerHTML = `${product.short} ${size.grams} is now ${rupees(size.price)}, was ${rupees(size.was)} <u>Buy</u>`;
  bar.addEventListener('click', () => (location.href = `${product.url}.html`));
}

/** On phones the logo row slides away while scrolling down and comes back on the way up. */
function startHeader() {
  const head = $('#head');
  let lastY = scrollY;
  addEventListener(
    'scroll',
    perFrame(() => {
      if (Math.abs(scrollY - lastY) < 7) return;
      head.classList.toggle('slim', scrollY > lastY && scrollY > 160);
      lastY = scrollY;
    }),
    { passive: true },
  );
}

function fillLinks() {
  $$('[data-loop]').forEach((track) => {
    const words = track.dataset.loop
      .split('|')
      .map((w) => `<span>${esc(w)}</span>`)
      .join('');
    track.innerHTML = calm ? words : words.repeat(4);
  });
  $$('[data-wa]').forEach((a) => (a.href = whatsappUrl(a.dataset.wa)));
  $$('[data-phone]').forEach((a) => {
    const number = site.phones[a.dataset.phone];
    a.href = `tel:+91${number}`;
    $('span', a).textContent = `${number.slice(0, 5)} ${number.slice(5)}`;
  });
}

/** Focus rings are for keyboards, not taps. */
function watchInput() {
  const root = document.documentElement;
  addEventListener('pointerdown', () => root.classList.add('tap'), { passive: true });
  addEventListener('keydown', () => root.classList.remove('tap'));
}

export function startSite() {
  startAnnouncement();
  startHeader();
  fillLinks();
  watchInput();
  showCount();
  // coming back with the browser's Back button: refresh the count
  addEventListener('pageshow', (e) => e.persisted && location.reload());
}

/** Structured data for search engines. */
export function addSearchData(data) {
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify({ '@context': 'https://schema.org', ...data });
  document.head.append(script);
}

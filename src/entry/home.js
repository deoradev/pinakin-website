/** The home page. */
import { products, site } from '../catalogue.js';
import { playHero, startHero } from '../hero.js';
import { hideLoader, loadEverything } from '../loader.js';
import { openOrder } from '../sheets.js';
import { showCategory, sizeFromCard, startShelf } from '../shelf.js';
import { startShowcase } from '../showcase.js';
import { addSearchData, startSite } from '../site.js';
import { $, $$, asset, calm, esc, rupees } from '../util.js';

/* ---------- content made from data ---------- */

const BEST_PHOTOS = {
  walnut: ['walnuts', 'Walnut kernels and whole walnuts on a wooden board'],
  cashew: ['nuts-dark', 'Cashews, almonds, walnuts and raisins'],
  almond: ['almonds', 'Almonds spilling from a wooden bowl'],
};

function showBestSellers() {
  $('#bestGrid').innerHTML = products
    .filter((p) => p.best)
    .map((p) => {
      const [photo, alt] = BEST_PHOTOS[p.key];
      const [size] = p.sizes;
      return `<article class="bs">
        <a href="${p.url}.html" tabindex="-1" aria-hidden="true"><img class="bg" src="${asset(`assets/img/photo/${photo}.webp`)}" alt="${alt}" width="1000" height="1000" loading="lazy" decoding="async"></a>
        <div class="ps glass"><b>${rupees(size.price)}</b>for ${size.grams}</div>
        <div class="lo">
          <h3><a href="${p.url}.html">${esc(p.name)}</a></h3>
          <button class="btn amber" type="button" data-buy="${p.key}" aria-label="Buy now: ${esc(p.name)}">Buy now</button>
        </div>
      </article>`;
    })
    .join('');
}

/* ---------- taps ---------- */

function startTaps() {
  document.addEventListener('click', (e) => {
    const buy = e.target.closest('[data-buy]');
    const category = e.target.closest('[data-category]');
    if (buy) {
      const card = buy.closest('.card');
      const selected = card ? sizeFromCard(card) : null;
      if (selected !== false) openOrder(buy.dataset.buy, selected);
    } else if (category) showCategory(category.dataset.category);
  });
}

/* ---------- photos drift as you scroll ---------- */

function startParallax() {
  if (calm) return;
  const drift = (target, trigger, from, to) =>
    gsap.fromTo(target, from, { ...to, ease: 'none', scrollTrigger: { trigger, scrub: true } });

  drift('.spice .ph', '.spice', { yPercent: -7 }, { yPercent: 7 });
  drift('.bowl img', '.proc', { y: 60, rotate: -7 }, { y: -40, rotate: 5 });
  drift('.o3', '.help', { y: 120 }, { y: -140 });
  $$('.bs').forEach((card) => drift($('.bg', card), card, { yPercent: -7 }, { yPercent: 7 }));
}

/* ---------- go ---------- */

if (!calm) {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
}

startSite();
showBestSellers();
startShelf();
startTaps();
startHero();
startShowcase();
startParallax();
addSearchData({
  '@type': 'Store',
  name: site.name,
  url: site.store,
  email: site.email,
  telephone: site.phones.map((n) => `+91${n}`),
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Shop LG-14, Orbit Mall 305-306, PU-4, Scheme No. 54, Vijay Nagar',
    addressLocality: 'Indore',
    addressRegion: 'Madhya Pradesh',
    postalCode: '452010',
    addressCountry: 'IN',
  },
  makesOffer: products.flatMap((p) =>
    p.sizes.map((s) => ({
      '@type': 'Offer',
      price: s.price,
      priceCurrency: 'INR',
      availability: `https://schema.org/${s.stock ? 'InStock' : 'OutOfStock'}`,
      url: `${site.store}/products/${p.url}?variant=${s.id}`,
      itemOffered: { '@type': 'Product', name: `${p.name}, ${s.grams}` },
    })),
  ),
});

window.PINAKIN.started = true;

loadEverything()
  .then(hideLoader)
  .then(() => {
    playHero();
    if (!calm) ScrollTrigger.refresh();
  });

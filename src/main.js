/** Starts the page: loading screen, header, best sellers, taps and scroll effects. */
import { showCount } from './bag.js';
import { findProduct, products, reducedSize, site } from './catalogue.js';
import { playHero, startHero } from './hero.js';
import { hideLoader, loadEverything } from './loader.js';
import { whatsappUrl } from './orders.js';
import { openBag, openOrder } from './sheets.js';
import { showCategory, sizeFromCard, startShelf } from './shelf.js';
import { startShowcase } from './showcase.js';
import { $, $$, asset, calm, esc, perFrame, rupees, toast } from './util.js';

/* ---------- top bar ---------- */

function startAnnouncement() {
  const bar = $('#ann');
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
  const size = reducedSize(product);
  if (!size) {
    bar.hidden = true;
    return;
  }
  bar.innerHTML = `${product.short} ${size.grams} is now ${rupees(size.price)}, was ${rupees(size.was)} <u>Buy</u>`;
  bar.addEventListener('click', () => openOrder(product.key));
}

/* ---------- header ---------- */

function startHeader() {
  const head = $('#head');
  const links = $$('.pill a');
  const sections = links.map((a) => $(a.getAttribute('href')));
  let lastY = scrollY;

  const update = () => {
    const line = innerHeight * 0.4;
    let current = 0;
    sections.forEach((s, i) => {
      if (s.getBoundingClientRect().top < line) current = i;
    });
    links.forEach((a, i) => {
      const on = i === current;
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    if (Math.abs(scrollY - lastY) > 6) {
      head.classList.toggle('slim', scrollY > lastY && scrollY > 160);
      lastY = scrollY;
    }
  };
  addEventListener('scroll', perFrame(update), { passive: true });
  update();
}

/* ---------- content made from data ---------- */

const BEST_PHOTOS = {
  walnut: ['walnuts', 'Walnut kernels and whole walnuts on a wooden board'],
  cashew: ['nuts-dark', 'Cashews, almonds, walnuts and raisins'],
  almond: ['almonds', 'Almonds spilling from a wooden bowl'],
};

function fillContent() {
  $('#bestGrid').innerHTML = products
    .filter((p) => p.best)
    .map((p) => {
      const [photo, alt] = BEST_PHOTOS[p.key];
      const [size] = p.sizes;
      return `<article class="bs">
        <img class="bg" src="${asset(`assets/img/photo/${photo}.webp`)}" alt="${alt}" width="1000" height="1000" loading="lazy" decoding="async">
        <div class="ps glass"><b>${rupees(size.price)}</b>for ${size.grams}</div>
        <div class="lo">
          <h3>${esc(p.name)}</h3>
          <button class="btn amber" type="button" data-buy="${p.key}" aria-label="Buy now: ${esc(p.name)}">Buy now</button>
        </div>
      </article>`;
    })
    .join('');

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

/** Tells Google the product names and prices. */
function addSearchData() {
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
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
  document.head.append(script);
}

/* ---------- taps anywhere on the page ---------- */

function startTaps() {
  const root = document.documentElement;
  addEventListener('pointerdown', () => root.classList.add('tap'), { passive: true });
  addEventListener('keydown', () => root.classList.remove('tap'));

  document.addEventListener('click', (e) => {
    const buy = e.target.closest('[data-buy]');
    const category = e.target.closest('[data-category]');

    if (buy) {
      const card = buy.closest('.card');
      const selected = card ? sizeFromCard(card) : null;
      if (selected !== false) openOrder(buy.dataset.buy, selected);
    } else if (category) {
      showCategory(category.dataset.category);
      if (!category.closest('#chips')) {
        e.preventDefault();
        $('#products').scrollIntoView();
      }
    } else if (e.target.closest('[data-bag]')) {
      openBag();
    }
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

startAnnouncement();
fillContent();
addSearchData();
startShelf();
showCount();
startTaps();
startHeader();
startHero();
startShowcase();
startParallax();

window.PINAKIN.started = true;

loadEverything()
  .then(hideLoader)
  .then(() => {
    playHero();
    if (!calm) ScrollTrigger.refresh();
  });

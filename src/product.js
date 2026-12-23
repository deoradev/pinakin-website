/** One product's own page. */
import { mountBuyBox, soldOutLink } from './buybox.js';
import { findProduct, inStock, products, site } from './catalogue.js';
import { galleryHtml, startGallery } from './gallery.js';
import { addSearchData } from './site.js';
import { growOnTap, tileHtml } from './tiles.js';
import { $, icon, rupees } from './util.js';
import { openOrder } from './sheets.js';

const FACTS = (product) => `
  <ul class="ticks">
    <li>${icon('van')}Delivery ${rupees(site.delivery)} per order</li>
    <li>${icon('cash')}Cash on delivery available</li>
    <li>${icon('check')}No preservatives added</li>
  </ul>
  <details open><summary>Pack sizes</summary><p>${product.sizes.map((s) => `${s.grams}: ${rupees(s.price)}`).join('<br>')}</p></details>
  <details><summary>How to store it</summary><p>Keep it in an airtight box, somewhere cool, dry and dark. In hot or humid weather, keep it in the fridge.</p></details>
  <details><summary>Delivery and payment</summary><p>Delivery is ${rupees(site.delivery)} per order. Pay by UPI, card, net banking, wallet or cash on delivery.</p></details>
  <details><summary>Label and licence</summary><p>${product.category === 'dry' ? 'Nutrition facts are on the back of the pack. Swipe to the last photo to read them.' : 'The full label is on the back of the pack. Swipe the photos to read it.'}<br>FSSAI Lic. No. 13324998000172 (manufacturing), as printed on the pack.</p></details>`;

/** Keeps Buy now in reach on phones once the main button has scrolled away. */
function startBuyBar(product, box) {
  const bar = $('#buybar');
  bar.hidden = false;
  if (!inStock(product)) {
    bar.innerHTML = soldOutLink(product, 'btn white');
    return;
  }
  bar.innerHTML = `<button class="btn line" type="button" data-bar="add">${icon('bag')}Add to bag</button><button class="btn amber" type="button" data-bar="buy">Buy now</button>`;
  // one pair of buttons at a time: the bar steps aside while the main ones are on screen
  new IntersectionObserver(([entry]) => bar.classList.toggle('away', entry.isIntersecting), {
    rootMargin: '0px 0px -70px',
  }).observe($('[data-now]', $('#buybox')));
  bar.addEventListener('click', (e) => {
    const action = e.target.closest('[data-bar]')?.dataset.bar;
    if (action) box[action]();
  });
}

export function startProduct() {
  const product = findProduct($('#product').dataset.key);

  $('#gallery').innerHTML = galleryHtml(product);
  const gallery = startGallery($('#gallery'));
  $('.slide.three .as-box', $('#gallery')).style.viewTransitionName = 'pack';
  const box = mountBuyBox($('#buybox'), { product, onSize: gallery.showSize });
  $('#facts').innerHTML = FACTS(product);
  startBuyBar(product, box);

  const others = products
    .filter((p) => p !== product && inStock(p))
    .sort((a, b) => (b.category === product.category) - (a.category === product.category));
  const also = $('#also');
  also.innerHTML = others.slice(0, 6).map(tileHtml).join('');
  also.addEventListener('click', (e) => {
    const buy = e.target.closest('[data-buy]');
    if (buy) openOrder(buy.dataset.buy);
  });
  growOnTap(also);

  addSearchData({
    '@type': 'Product',
    name: product.name,
    description: product.about,
    brand: { '@type': 'Brand', name: site.name },
    image: product.photos.map(([file]) => new URL(`assets/img/gallery/${file}.webp`, location.href).href),
    offers: product.sizes.map((s) => ({
      '@type': 'Offer',
      name: s.grams,
      price: s.price,
      priceCurrency: 'INR',
      availability: `https://schema.org/${s.stock ? 'InStock' : 'OutOfStock'}`,
    })),
  });
}

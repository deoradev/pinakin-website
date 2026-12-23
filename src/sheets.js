/** Quick order: a glass sheet with the product's photos, sizes and buttons. */
import { mountBuyBox } from './buybox.js';
import { findProduct, inStock } from './catalogue.js';
import { galleryHtml, startGallery } from './gallery.js';
import { $, esc, icon } from './util.js';

let sheet = null;

function create() {
  sheet = document.createElement('dialog');
  sheet.className = 'sheet';
  sheet.id = 'sheet';
  sheet.setAttribute('aria-labelledby', 'shName');
  sheet.innerHTML = '<div class="body"></div>';
  document.body.append(sheet);
  sheet.addEventListener('close', () => {
    document.documentElement.classList.remove('lock');
    $('.body', sheet).innerHTML = ''; // stops the 3D pack
  });
  sheet.addEventListener('click', (e) => {
    if (e.target === sheet || e.target.closest('.x')) sheet.close();
  });
}

export function openOrder(key, selected = null) {
  const product = findProduct(key);
  if (!product || !inStock(product)) return;
  if (!sheet) create();
  const body = $('.body', sheet);
  body.innerHTML = `<button class="x" type="button" aria-label="Close">${icon('x')}</button>
    ${galleryHtml(product, { compact: true })}
    <h3 id="shName">${esc(product.name)}</h3>
    <div class="buy-here"></div>
    <a class="full" href="${product.url}.html">See full details</a>`;
  sheet.showModal(); // first, so the pack has a size to be drawn at
  document.documentElement.classList.add('lock');
  body.scrollTop = 0;
  const gallery = startGallery(body);
  mountBuyBox($('.buy-here', body), {
    product,
    selected,
    onSize: gallery.showSize,
    onAdded: () => sheet.close(),
  });
}

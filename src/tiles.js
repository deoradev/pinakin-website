/** Small product tiles: the shop grid and "More from Pinakin". */
import { inStock, isSingleSize, packPhoto, reducedSize } from './catalogue.js';
import { packImage } from './pack3d.js';
import { esc, rupees } from './util.js';

export function tileHtml(product) {
  const [size] = product.sizes;
  const reduced = reducedSize(product);
  const badge = !inStock(product)
    ? 'Sold out'
    : reduced
      ? `Save ${rupees(reduced.was - reduced.price)}${isSingleSize(product) ? '' : ` on ${reduced.grams}`}`
      : '';
  const old = size.was && isSingleSize(product) ? `<s>${rupees(size.was)}</s>` : '';
  const sizes = product.sizes.map((s) => s.grams).join(' or ');
  return `<article class="tile ${inStock(product) ? '' : 'sold'}">
    <a href="${product.url}.html">
      <span class="tpic">${badge ? `<i class="tbadge">${badge}</i>` : ''}${packImage(packPhoto(product, size), 'loading="lazy" decoding="async"')}</span>
      <b>${esc(product.name)}</b>
      <span class="tsize">${sizes}</span>
      <span class="tprice">${isSingleSize(product) ? '' : '<small>From</small> '}${rupees(size.price)}${old}</span>
    </a>
    ${inStock(product) ? `<button class="btn amber" type="button" data-buy="${product.key}" aria-label="Buy now: ${esc(product.name)}">Buy now</button>` : `<a class="btn ask" href="${product.url}.html">See details</a>`}
  </article>`;
}

/** Lets the tapped pack grow into the product page, on browsers that can do it. */
export function growOnTap(root) {
  root.addEventListener('click', (e) => {
    const img = e.target.closest('a')?.querySelector('.tpic img');
    if (img) img.style.viewTransitionName = 'pack';
  });
}

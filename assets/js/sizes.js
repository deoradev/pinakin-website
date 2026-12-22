/** The size buttons, used on product cards and in the order sheet. Nothing is pre-selected. */
import { isSingleSize } from './catalogue.js?v=p20261223b';
import { rupees } from './util.js?v=p20261223b';

export function sizeButtons(product, selected) {
  if (isSingleSize(product)) {
    return `<div class="sizes"><span class="one">${product.sizes[0].grams}<small>One size</small></span></div>`;
  }
  const buttons = product.sizes.map(
    (size, i) =>
      `<button type="button" data-size="${i}" aria-pressed="${selected === i}">${size.grams}<small>${rupees(size.price)}</small></button>`,
  );
  return `<div class="sizes" role="group" aria-label="Size">${buttons.join('')}</div>
    <p class="warn" role="alert"></p>`;
}

/** Shake the size row and say what to do. */
export function askForSize(container) {
  container.classList.remove('need');
  void container.offsetWidth; // restart the shake
  container.classList.add('need');
  container.querySelector('.warn').textContent = 'Pick your size first';
}

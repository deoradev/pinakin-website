/** Size, quantity, total and buttons. Used on product pages and in the quick order sheet. */
import { addToBag, MAX_QUANTITY } from './bag.js';
import { inStock, isSingleSize, site } from './catalogue.js';
import { whatsappUrl } from './orders.js';
import { askForSize, sizeButtons } from './sizes.js';
import { $, $$, clamp, esc, icon, rupees, toast } from './util.js';

const PAY_NOTE = 'UPI, card or cash on delivery';

export const soldOutLink = (product, className = 'btn ask') =>
  `<a class="${className}" href="${esc(whatsappUrl(`Hello Pinakin, please tell me when ${product.name} is back in stock.`))}" target="_blank" rel="noopener">${icon('chat')}Tell me when it’s back</a>`;

function totalHtml(product, size, quantity) {
  if (!size)
    return `<b>${rupees(product.sizes[0].price)}</b><span class="note">for ${product.sizes[0].grams}</span>`;
  const old = size.was ? `<s>${rupees(size.was * quantity)}</s>` : '';
  const saving = size.was ? `<em>You save ${rupees((size.was - size.price) * quantity)}</em>` : '';
  return `<b>${old}${rupees(size.price * quantity)}</b>${saving}`;
}

/**
 * @param {HTMLElement} root
 * @param {object} options product, selected size index or null, and what to do on changes
 */
export function mountBuyBox(root, { product, selected = null, onSize = () => {}, onAdded = () => {} }) {
  if (!inStock(product)) {
    const [size] = product.sizes;
    root.innerHTML = `<div class="buybox"><div class="row"><span class="soldtag">Sold out</span><div class="tot"><b>${rupees(size.price)}</b><span class="note">for ${size.grams}</span></div></div>${soldOutLink(product, 'btn dark wide')}</div>`;
    return { buy() {}, add() {}, price: () => size.price };
  }

  const state = { selected: isSingleSize(product) ? 0 : selected, quantity: 1 };
  const size = () => product.sizes[state.selected];

  root.innerHTML = `<div class="buybox">
    <div class="pick">${sizeButtons(product, state.selected)}</div>
    <div class="row">
      <div class="step">
        <button type="button" data-step="-1" aria-label="One less">−</button>
        <b aria-live="polite">1</b>
        <button type="button" data-step="1" aria-label="One more">+</button>
      </div>
      <div class="tot"></div>
    </div>
    <button class="btn amber big" type="button" data-now>Buy now<small>${PAY_NOTE}</small></button>
    <button class="btn line add" type="button" data-add>${icon('bag')}Add to bag</button>
    <p class="note">Delivery is ${rupees(site.delivery)} per order.</p>
  </div>`;
  const pick = $('.pick', root);

  function update() {
    $$('[data-size]', root).forEach((b, i) => b.setAttribute('aria-pressed', i === state.selected));
    $('.step b', root).textContent = state.quantity;
    $('[data-step="-1"]', root).disabled = state.quantity === 1;
    $('[data-step="1"]', root).disabled = state.quantity === MAX_QUANTITY;
    $('.tot', root).innerHTML = totalHtml(product, size(), state.quantity);
  }

  /** True when a size is chosen. If not, says what to do. */
  function ready() {
    if (state.selected !== null) return true;
    askForSize(pick);
    pick.scrollIntoView({ block: 'center', behavior: 'smooth' });
    return false;
  }

  function add() {
    if (!ready()) return;
    addToBag(size().id, state.quantity);
    toast('Added to your bag', { label: 'View bag', href: 'bag.html' });
    onAdded();
  }

  function buy() {
    if (!ready()) return;
    addToBag(size().id, state.quantity, { atLeast: true });
    location.href = 'checkout.html';
  }

  root.addEventListener('click', (e) => {
    const sizeButton = e.target.closest('[data-size]');
    const stepButton = e.target.closest('[data-step]');
    if (sizeButton) {
      state.selected = Number(sizeButton.dataset.size);
      pick.classList.remove('need');
      $('.warn', root).textContent = '';
      update();
      onSize(size());
    } else if (stepButton) {
      state.quantity = clamp(1, state.quantity + Number(stepButton.dataset.step), MAX_QUANTITY);
      update();
    } else if (e.target.closest('[data-now]')) buy();
    else if (e.target.closest('[data-add]')) add();
  });

  update();
  if (selected !== null) onSize(size());
  return { buy, add };
}

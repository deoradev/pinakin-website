/** The bag page. */
import { bagLines, MAX_QUANTITY, setQuantity } from './bag.js';
import { packPhoto, site } from './catalogue.js';
import { orderTotal } from './orders.js';
import { packImage } from './pack3d.js';
import { $, asset, esc, icon, rupees } from './util.js';

const row = (l) => `<li>
  <a class="bpic" href="${l.product.url}.html" tabindex="-1" aria-hidden="true">${packImage(packPhoto(l.product, l.size))}</a>
  <div class="binfo">
    <a href="${l.product.url}.html"><b>${esc(l.name)}</b></a>
    <span>${l.grams}, ${rupees(l.price)} each</span>
    <div class="step">
      <button type="button" data-id="${l.id}" data-to="${l.quantity - 1}" aria-label="One less ${esc(l.name)}">−</button>
      <b>${l.quantity}</b>
      <button type="button" data-id="${l.id}" data-to="${l.quantity + 1}" aria-label="One more ${esc(l.name)}" ${l.quantity === MAX_QUANTITY ? 'disabled' : ''}>+</button>
    </div>
  </div>
  <div class="bend">
    <b>${rupees(l.price * l.quantity)}</b>
    <button class="rm" type="button" data-id="${l.id}" data-to="0" aria-label="Remove ${esc(l.name)}">${icon('bin')}</button>
  </div>
</li>`;

export const totalsHtml = (lines) => {
  const subtotal = orderTotal(lines);
  return `<dl class="totals">
    <div><dt>Items</dt><dd>${rupees(subtotal)}</dd></div>
    <div><dt>Delivery</dt><dd>${rupees(site.delivery)}</dd></div>
    <div class="grand"><dt>Total</dt><dd>${rupees(subtotal + site.delivery)}</dd></div>
  </dl>`;
};

export function startBagPage() {
  const body = $('#bagBody');

  function draw() {
    const lines = bagLines();
    if (!lines.length) {
      body.innerHTML = `<div class="empty-page"><img src="${asset('assets/img/nuts/almond2.webp')}" alt="" width="150" height="240"><p>Your bag is empty. Let’s fix that.</p><a class="btn amber" href="shop.html">See all products</a></div>`;
      return;
    }
    body.innerHTML = `<div class="cols2">
      <ul class="blist">${lines.map(row).join('')}</ul>
      <aside class="sum" aria-label="Total">
        ${totalsHtml(lines)}
        <a class="btn amber big wide" href="checkout.html">Go to checkout<small>UPI, card or cash on delivery</small></a>
        <a class="btn soft wide" href="shop.html">Keep shopping</a>
      </aside>
    </div>`;
  }

  body.addEventListener('click', (e) => {
    const change = e.target.closest('[data-to]');
    if (!change) return;
    const { id, to } = change.dataset;
    const step = change.closest('.step')
      ? change === change.parentElement.firstElementChild
        ? 'first'
        : 'last'
      : null;
    setQuantity(Number(id), Number(to));
    draw();
    if (step) $(`.step button[data-id="${id}"]:${step}-child`, body)?.focus({ preventScroll: true });
  });
  draw();
}

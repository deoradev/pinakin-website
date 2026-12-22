/** The two glass sheets: one product's order, and the bag. */
import { addToBag, bagLines, MAX_QUANTITY, setQuantity } from './bag.js?v=p20261223b';
import { findProduct, inStock, isSingleSize, packPhoto, site } from './catalogue.js?v=p20261223b';
import { checkoutUrl, orderMessage, orderTotal, whatsappUrl } from './orders.js?v=p20261223b';
import { packHtml, packImage, REST, turnPack } from './pack3d.js?v=p20261223b';
import { askForSize, sizeButtons } from './sizes.js?v=p20261223b';
import { $, asset, clamp, esc, icon, rupees, toast } from './util.js?v=p20261223b';

const orderSheet = $('#sheet');
const orderBody = $('.body', orderSheet);
const bagSheet = $('#bag');
const bagBody = $('.body', bagSheet);

const closeButton = `<button class="x" type="button" aria-label="Close">${icon('x')}</button>`;
const PAY_NOTE = 'UPI, card or cash on delivery';

/** What the order sheet is showing: { product, selected, quantity, turn } */
let order = null;

/* ---------- opening and closing ---------- */

function open(sheet) {
  if (!sheet.open) sheet.showModal();
  document.documentElement.classList.add('lock');
  $('.body', sheet).scrollTop = 0;
}

for (const sheet of [orderSheet, bagSheet]) {
  sheet.addEventListener('close', () => {
    if (!orderSheet.open && !bagSheet.open) document.documentElement.classList.remove('lock');
  });
  sheet.addEventListener('click', (e) => {
    if (e.target === sheet || e.target.closest('.x')) sheet.close();
  });
}

/* ---------- order sheet ---------- */

export function openOrder(key, selected = null) {
  const product = findProduct(key);
  if (!product || !inStock(product)) return;
  order = {
    product,
    selected: isSingleSize(product) ? 0 : selected,
    quantity: 1,
    turn: REST,
  };
  drawOrder();
  open(orderSheet);
}

function totalHtml(size, quantity) {
  if (!size) return '<span class="note">Pick a size to see the total</span>';
  const old = size.was ? `<s>${rupees(size.was * quantity)}</s>` : '';
  const saving = size.was ? `<em>You save ${rupees((size.was - size.price) * quantity)}</em>` : '';
  return `<b>${old}${rupees(size.price * quantity)}</b>${saving}`;
}

/** A link that stays inactive until a size is picked. */
const orderLink = (className, url, label) =>
  url
    ? `<a class="${className}" data-order href="${esc(url)}" target="_blank" rel="noopener">${label}</a>`
    : `<button class="${className}" data-order type="button">${label}</button>`;

function drawOrder() {
  const { product, selected, quantity } = order;
  const size = product.sizes[selected];
  const lines = size && [{ ...size, name: product.name, quantity }];
  const pack =
    size?.pack === 'carton' ? packImage(`${product.key}-100`, 'class="carton"') : packHtml(product.key);

  orderBody.innerHTML = `${closeButton}
    <div class="sviz"><div class="scene" data-drag>${pack}</div></div>
    <h3 id="shName">${esc(product.name)}</h3>
    <div class="pick">${sizeButtons(product, selected)}</div>
    <div class="row">
      <div class="step">
        <button type="button" data-step="-1" aria-label="One less" ${quantity === 1 ? 'disabled' : ''}>−</button>
        <b aria-live="polite">${quantity}</b>
        <button type="button" data-step="1" aria-label="One more" ${quantity === MAX_QUANTITY ? 'disabled' : ''}>+</button>
      </div>
      <div class="tot">${totalHtml(size, quantity)}</div>
    </div>
    ${orderLink('btn amber big', lines && checkoutUrl(lines), `Buy now<small>${PAY_NOTE}</small>`)}
    <div class="duo">
      ${orderLink('btn white', lines && whatsappUrl(orderMessage(lines)), `${icon('chat')}WhatsApp`)}
      <button class="btn line" type="button" data-add>Add to bag</button>
    </div>
    <p class="note">Delivery is ${rupees(site.delivery)}, added at checkout. Buy now opens the secure pinakinnaturalfarms.com checkout.</p>`;
  turnPack($('.box3d', orderBody), order.turn);
}

/** Redraw, then put the keyboard focus back where it was. */
function redrawOrder(focusSelector) {
  drawOrder();
  const target = $(focusSelector, orderBody);
  (target?.disabled ? $('.step button:not(:disabled)', orderBody) : target)?.focus({ preventScroll: true });
}

orderBody.addEventListener('click', (e) => {
  const sizeButton = e.target.closest('[data-size]');
  const stepButton = e.target.closest('[data-step]');
  const wantsToOrder = e.target.closest('[data-order], [data-add]');

  if (sizeButton) {
    order.selected = Number(sizeButton.dataset.size);
    redrawOrder(`[data-size="${order.selected}"]`);
  } else if (stepButton) {
    const step = Number(stepButton.dataset.step);
    order.quantity = clamp(1, order.quantity + step, MAX_QUANTITY);
    redrawOrder(`[data-step="${step}"]`);
  } else if (wantsToOrder && order.selected === null) {
    const picker = $('.pick', orderBody);
    askForSize(picker);
    picker.scrollIntoView({ block: 'center' });
  } else if (e.target.closest('[data-add]')) {
    addToBag(order.product.sizes[order.selected].id, order.quantity);
    orderSheet.close();
    toast('Added to your bag');
  }
});

// drag the pack to turn it
let dragX = null;
orderBody.addEventListener('pointerdown', (e) => {
  if (e.target.closest('[data-drag]')) dragX = e.clientX;
});
addEventListener('pointermove', (e) => {
  if (dragX === null || !order) return;
  order.turn += (e.clientX - dragX) * 0.7;
  dragX = e.clientX;
  turnPack($('.box3d', orderBody), order.turn);
});
for (const end of ['pointerup', 'pointercancel']) addEventListener(end, () => (dragX = null));

/* ---------- bag sheet ---------- */

export function openBag() {
  drawBag();
  open(bagSheet);
}

const bagRow = (line) => `<li>
  ${packImage(packPhoto(line.product, line.size))}
  <div>
    <b>${esc(line.name)}</b><small>${line.grams}</small>
    <div class="step">
      <button type="button" data-id="${line.id}" data-to="${line.quantity - 1}" aria-label="One less ${esc(line.name)}">−</button>
      <b>${line.quantity}</b>
      <button type="button" data-id="${line.id}" data-to="${line.quantity + 1}" aria-label="One more ${esc(line.name)}" ${line.quantity === MAX_QUANTITY ? 'disabled' : ''}>+</button>
    </div>
  </div>
  <div class="am">
    <button class="rm" type="button" data-id="${line.id}" data-to="0" aria-label="Remove ${esc(line.name)}">${icon('bin')}</button>
    ${rupees(line.price * line.quantity)}
  </div>
</li>`;

function drawBag() {
  const lines = bagLines();
  const title = `${closeButton}<h3 id="bagT">Your bag</h3>`;
  if (!lines.length) {
    bagBody.innerHTML = `${title}<div class="empty">
      <img src="${asset('assets/img/nuts/almond2.webp')}" alt="" width="120" height="167">
      <p>Nothing here yet. Pick a pack to start.</p>
      <button class="btn amber" type="button" data-shop>See products</button>
    </div>`;
    return;
  }
  bagBody.innerHTML = `${title}
    <ul class="bagl">${lines.map(bagRow).join('')}</ul>
    <div class="row"><b>Total</b><div class="tot"><b>${rupees(orderTotal(lines))}</b></div></div>
    <a class="btn amber big" href="${esc(checkoutUrl(lines))}" target="_blank" rel="noopener">Buy now<small>${PAY_NOTE}</small></a>
    <a class="btn white" href="${esc(whatsappUrl(orderMessage(lines)))}" target="_blank" rel="noopener">${icon('chat')}Order all on WhatsApp</a>
    <p class="note">Delivery is ${rupees(site.delivery)}, added at checkout.</p>`;
}

bagBody.addEventListener('click', (e) => {
  const change = e.target.closest('[data-to]');
  if (change) {
    setQuantity(Number(change.dataset.id), Number(change.dataset.to));
    drawBag();
    $('.x', bagBody).focus({ preventScroll: true });
  } else if (e.target.closest('[data-shop]')) {
    bagSheet.close();
    $('#products').scrollIntoView();
  }
});

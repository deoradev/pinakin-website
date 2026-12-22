/** The product shelf: filter chips and the sideways swipe row. */
import { findProduct, inCategory, inStock, isSingleSize, products, reducedSize } from './catalogue.js?v=p20261223b';
import { whatsappUrl } from './orders.js?v=p20261223b';
import { packHtml, packImage, REST, turnPack } from './pack3d.js?v=p20261223b';
import { askForSize, sizeButtons } from './sizes.js?v=p20261223b';
import { $, $$, calm, clamp, esc, icon, perFrame, rupees } from './util.js?v=p20261223b';

const CATEGORIES = { all: 'All', dry: 'Dry fruits', spice: 'Spices', sale: 'Price drops' };
const CARD_GAP = 14;

const rail = $('#rail');
const chips = $('#chips');
const counter = $('#count');
const progress = $('#bar');
const previous = $('[data-go="-1"]');
const next = $('[data-go="1"]');

/** Size picked on each card, by product key. */
const picked = {};
let cards = [];
/** Positions measured once per layout, so swiping never forces a re-layout. */
let layout = { step: 1, end: 0, visible: 1 };

/* ---------- drawing ---------- */

function priceHtml(product, selected) {
  const size = product.sizes[selected ?? 0];
  const chosen = selected !== null || isSingleSize(product);
  const old = size.was && chosen ? `<s>${rupees(size.was)}</s>` : '';
  return `${rupees(size.price)}${old}<small>for ${size.grams}</small>`;
}

function badgeText(product) {
  if (!inStock(product)) return 'Sold out';
  const size = reducedSize(product);
  if (!size) return '';
  const saving = `Save ${rupees(size.was - size.price)}`;
  return isSingleSize(product) ? saving : `${saving} on ${size.grams}`;
}

function buyArea(product, selected) {
  if (inStock(product)) {
    return `${sizeButtons(product, selected)}
      <button class="btn amber" type="button" data-buy="${product.key}" aria-label="Buy now: ${esc(product.name)}">Buy now</button>`;
  }
  const url = whatsappUrl(`Hello Pinakin, please tell me when ${product.name} is back in stock.`);
  return `<a class="btn ask" href="${esc(url)}" target="_blank" rel="noopener">${icon('chat')}Tell me when it’s back</a>`;
}

function cardHtml(product) {
  const selected = picked[product.key] ?? null;
  const badge = badgeText(product);
  const hasCarton = product.sizes.some((s) => s.pack === 'carton') && inStock(product);
  const cartonOn = selected !== null && product.sizes[selected].pack === 'carton';
  const carton = hasCarton
    ? `<div class="scene as-carton ${cartonOn ? '' : 'off'}">${packImage(`${product.key}-100`, 'class="carton" loading="lazy"')}</div>`
    : '';

  return `<article class="card ${inStock(product) ? '' : 'sold'}" data-key="${product.key}">
    <div class="viz" style="--wave-line:${product.colour}">
      ${badge ? `<span class="tag glass">${badge}</span>` : ''}
      <div class="scene as-box ${cartonOn ? 'off' : ''}">${packHtml(product.key, { lazy: true })}</div>
      ${carton}
      <svg class="wave" viewBox="0 0 1000 132" preserveAspectRatio="none" aria-hidden="true"><use href="#wave"/></svg>
    </div>
    <div class="info2">
      <h3>${esc(product.name)}</h3>
      <p>${esc(product.line)}</p>
      <div class="pr">${priceHtml(product, selected)}</div>
      ${buyArea(product, selected)}
    </div>
  </article>`;
}

export function showCategory(category) {
  $$('button', chips).forEach((chip) =>
    chip.setAttribute('aria-pressed', chip.dataset.category === category),
  );
  rail.innerHTML = products
    .filter((p) => inCategory(p, category))
    .map(cardHtml)
    .join('');
  cards = $$('.card', rail);
  rail.scrollLeft = 0;
  measure();
}

/* ---------- swiping ---------- */

function measure() {
  if (!cards.length) return;
  const step = cards[0].offsetWidth + CARD_GAP;
  layout = {
    step,
    end: rail.scrollWidth - rail.clientWidth,
    visible: Math.max(1, Math.floor((rail.clientWidth - cards[0].offsetLeft) / step)),
  };
  followSwipe();
}

/** Packs in view face the shopper. They turn as they enter, leave and move. */
function followSwipe() {
  const { step, end, visible } = layout;
  const x = rail.scrollLeft;
  const between = Math.sin(((x / step) % 1) * Math.PI);

  cards.forEach((card, i) => {
    const place = i - x / step;
    if (place < -1.6 || place > visible + 2) return;
    const outside = place < 0 ? place : Math.max(0, place - (visible - 1));
    const sway = visible > 1 && !outside ? between * 46 : 0;
    turnPack($('.box3d', card), calm ? REST : REST - clamp(-1.4, outside, 2) * 78 - sway);
  });

  const current = end > 4 && x >= end - 4 ? cards.length : Math.round(x / step) + 1;
  counter.textContent = `${current} / ${cards.length}`;
  progress.style.transform = `scaleX(${current / cards.length})`;
  previous.disabled = x < 4;
  next.disabled = x >= end - 4;
}

const slide = (direction) =>
  rail.scrollBy({ left: direction * layout.step, behavior: calm ? 'auto' : 'smooth' });

/* ---------- tapping ---------- */

/** The size picked on a card, or false after telling the shopper to pick one. */
export function sizeFromCard(card) {
  const product = findProduct(card.dataset.key);
  const selected = picked[product.key] ?? null;
  if (selected === null && !isSingleSize(product)) {
    askForSize(card);
    return false;
  }
  return selected;
}

function pickSize(button) {
  const card = button.closest('.card');
  const product = findProduct(card.dataset.key);
  const selected = Number(button.dataset.size);
  const cartonOn = product.sizes[selected].pack === 'carton';
  picked[product.key] = selected;

  card.classList.remove('need');
  $('.warn', card).textContent = '';
  $$('[data-size]', card).forEach((b, i) => b.setAttribute('aria-pressed', i === selected));
  $('.pr', card).innerHTML = priceHtml(product, selected);
  $('.as-box', card).classList.toggle('off', cartonOn);
  $('.as-carton', card)?.classList.toggle('off', !cartonOn);
}

export function startShelf() {
  chips.innerHTML = Object.entries(CATEGORIES)
    .map(
      ([key, label]) => `<button type="button" data-category="${key}" aria-pressed="false">${label}</button>`,
    )
    .join('');
  showCategory('all');

  rail.addEventListener('scroll', perFrame(followSwipe), { passive: true });
  addEventListener('resize', perFrame(measure));
  previous.addEventListener('click', () => slide(-1));
  next.addEventListener('click', () => slide(1));
  rail.addEventListener('keydown', (e) => {
    if (e.target !== rail || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    slide(e.key === 'ArrowLeft' ? -1 : 1);
  });
  rail.addEventListener('click', (e) => {
    const button = e.target.closest('[data-size]');
    if (button) pickSize(button);
  });
}

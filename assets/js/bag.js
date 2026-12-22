/** The shopping bag. Saved on the visitor's own phone, so it survives a reload. */
import { findByVariant } from './catalogue.js?v=p20261223c';
import { $$, clamp } from './util.js?v=p20261223c';

const STORAGE_KEY = 'pinakin-bag-v1';
export const MAX_QUANTITY = 20;

/** @type {{ id: number, q: number }[]} */
let items = load();

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(saved)) return [];
    // drop anything that has sold out or no longer exists
    return saved
      .filter((i) => findByVariant(i.id)?.size.stock && i.q > 0)
      .map((i) => ({ id: i.id, q: clamp(1, Math.floor(i.q), MAX_QUANTITY) }));
  } catch {
    return [];
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // private browsing: the bag still works until the page closes
  }
  showCount();
}

export function showCount() {
  const count = items.reduce((sum, i) => sum + i.q, 0);
  $$('[data-count]').forEach((badge) => {
    badge.textContent = count;
    badge.hidden = count === 0;
  });
}

export function addToBag(id, quantity) {
  const existing = items.find((i) => i.id === id);
  if (existing) existing.q = Math.min(MAX_QUANTITY, existing.q + quantity);
  else items.push({ id, q: Math.min(MAX_QUANTITY, quantity) });
  save();
}

/** Setting a quantity of zero removes the item. */
export function setQuantity(id, quantity) {
  items = items
    .map((i) => (i.id === id ? { id, q: Math.min(MAX_QUANTITY, quantity) } : i))
    .filter((i) => i.q > 0);
  save();
}

export const bagLines = () =>
  items.map(({ id, q }) => {
    const { product, size } = findByVariant(id);
    return { id, name: product.name, grams: size.grams, price: size.price, quantity: q, product, size };
  });

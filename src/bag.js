/** The shopping bag. Saved on the visitor's own phone, so it survives a reload. */
import { findByVariant } from './catalogue.js';
import { $$, clamp } from './util.js';

const STORAGE_KEY = 'pinakin-bag-v1';
export const MAX_QUANTITY = 20;

/** @type {{ id: number, q: number }[]} */
let items = load();

/**
 * The bag has to survive moving between pages. localStorage does that on a real website.
 * window.name is the fallback for previews and private windows where storage is blocked.
 */
function read() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return saved;
  } catch {
    // storage is blocked
  }
  return window.name.startsWith(STORAGE_KEY) ? window.name.slice(STORAGE_KEY.length) : null;
}

function load() {
  try {
    const saved = JSON.parse(read());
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
    // storage is blocked: window.name below still carries the bag
  }
  window.name = STORAGE_KEY + JSON.stringify(items);
  showCount();
}

export function showCount() {
  const count = items.reduce((sum, i) => sum + i.q, 0);
  $$('[data-count]').forEach((badge) => {
    badge.textContent = count;
    badge.hidden = count === 0;
  });
}

/** With atLeast, an item already in the bag is not added twice (used by Buy now). */
export function addToBag(id, quantity, { atLeast = false } = {}) {
  const existing = items.find((i) => i.id === id);
  if (existing)
    existing.q = atLeast ? Math.max(existing.q, quantity) : Math.min(MAX_QUANTITY, existing.q + quantity);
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

export function emptyBag() {
  items = [];
  save();
}

export const bagLines = () =>
  items.map(({ id, q }) => {
    const { product, size } = findByVariant(id);
    return { id, name: product.name, grams: size.grams, price: size.price, quantity: q, product, size };
  });

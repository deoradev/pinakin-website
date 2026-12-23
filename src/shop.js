/** All products: search, filter, sort. The filter lives in the address, so it can be shared. */
import { inCategory, inStock, products } from './catalogue.js';
import { openOrder } from './sheets.js';
import { growOnTap, tileHtml } from './tiles.js';
import { $, $$ } from './util.js';

const CATEGORIES = { all: 'All', dry: 'Dry fruits', spice: 'Spices', sale: 'Price drops' };
const SORTS = {
  top: (a, b) => inStock(b) - inStock(a),
  low: (a, b) => a.sizes[0].price - b.sizes[0].price,
  high: (a, b) => b.sizes[0].price - a.sizes[0].price,
};

export function startShop() {
  const grid = $('#grid');
  const chips = $('#chips');
  const search = $('#search');
  const sort = $('#sort');
  const fromAddress = () => {
    const key = location.hash.slice(1);
    return key in CATEGORIES ? key : 'all';
  };
  let category = fromAddress();

  chips.innerHTML = Object.entries(CATEGORIES)
    .map(([key, label]) => `<button type="button" data-category="${key}">${label}</button>`)
    .join('');

  function draw() {
    const words = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const found = products
      .filter((p) => inCategory(p, category))
      .filter((p) => {
        const text =
          `${p.name} ${p.short} ${p.about} ${p.category === 'dry' ? 'dry fruit nut' : 'spice powder masala'}`.toLowerCase();
        return words.every((w) => text.includes(w.replace(/s$/, '')));
      })
      .sort(SORTS[sort.value]);

    $$('button', chips).forEach((b) => b.setAttribute('aria-pressed', b.dataset.category === category));
    $('#found').textContent = `${found.length} ${found.length === 1 ? 'product' : 'products'}`;
    grid.innerHTML = found.length
      ? found.map(tileHtml).join('')
      : `<div class="none"><p>Nothing matches that search.</p><button class="btn dark" type="button" data-clear>Show all products</button></div>`;
  }

  chips.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-category]');
    if (!chip) return;
    category = chip.dataset.category;
    try {
      history.replaceState(null, '', `#${category}`);
    } catch {
      // some previews do not allow it
    }
    draw();
  });
  search.addEventListener('input', draw);
  sort.addEventListener('change', draw);
  $('#searchForm').addEventListener('submit', (e) => {
    e.preventDefault();
    search.blur();
  });
  addEventListener('hashchange', () => {
    category = fromAddress();
    draw();
  });
  grid.addEventListener('click', (e) => {
    const buy = e.target.closest('[data-buy]');
    if (buy) openOrder(buy.dataset.buy);
    else if (e.target.closest('[data-clear]')) {
      search.value = '';
      category = 'all';
      draw();
    }
  });
  growOnTap(grid);
  draw();
}

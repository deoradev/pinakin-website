# Pinakin Natural Farms: online store

Custom coded website. Plain HTML, CSS and JavaScript that runs on any host (GitHub Pages, Vercel, cPanel) and also by opening `index.html` directly.

> **GitHub Pages preview build:** images and fonts are embedded as data URIs
> (`assets/js/asset-map.js` + per-product `asset-gallery-*.js`, fonts inside
> `assets/css/main.css`) so the site can be hosted from this repo as text
> files. It looks and behaves exactly like the original folder build.
> `noindex` stays on until the client's domain goes live.

## Pages
| Page | File |
|---|---|
| Home | `index.html` |
| All products, with search, filters and sorting | `shop.html` |
| One page per product, with photo gallery | `premium-walnut-kernels.html` and nine more |
| Bag, checkout, WhatsApp order sent | `bag.html`, `checkout.html`, `order-sent.html` |
| Our story, help and contact | `our-story.html`, `help.html` |
| Policies | `delivery.html`, `returns.html`, `privacy.html`, `terms.html` |
| Page not found | `404.html` |

## Change something
| What | Where |
|---|---|
| Price, size, stock, product text, photos | `data/products.js` |
| WhatsApp number, phones, delivery fee, offer code | `data/products.js`, `site` block |
| Text on a page | `src/pages/`, then build |
| Header, footer, page titles | `scripts/build.mjs`, then build |
| Look | `assets/css/main.css` (shared and home), `assets/css/pages.css` (other pages) |

Prices and stock need no build. For everything else:

```
npm install
npm run build
```

The build writes the HTML pages in the main folder, so edit `src/pages/`, not those files.

## How an order works
1. The shopper picks a size. Nothing is pre-selected.
2. Checkout takes the address and payment choice, then shows everything once more.
3. **UPI, card or cash on delivery:** opens the client's live secure payment page with the items and address filled in.
4. **WhatsApp:** opens a message with the full order and address, ready to send.

This site never sees card details. The bag is kept in the shopper's browser. The address is kept only if they tick the box.

## Before going live
- Confirm the items marked `CONFIRM WITH CLIENT` in `src/pages/returns.html` and `src/pages/terms.html`.
- Remove the `noindex` line in `scripts/build.mjs`.
- Change `og:image` there to a full `https://` address, so WhatsApp shows the share picture.
- The payment page belongs to the current store. If that store closes, connect a payment gateway first.

Facts and prices were checked on 23 December 2026.

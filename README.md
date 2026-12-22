# Pinakin Natural Farms: storefront

Custom coded storefront. Plain HTML, CSS and JavaScript. It runs on any host (GitHub Pages, Vercel, cPanel) and also by opening `index.html` directly.

> **GitHub Pages preview build:** images and fonts are embedded as data URIs
> (`assets/js/asset-map.js`, fonts inside `assets/css/main.css`) so the site
> can be hosted from this repo as text files. It looks and behaves exactly
> like the original folder build. `noindex` stays on until the client's
> domain goes live.

## Change something
| What | Where |
|---|---|
| Price, size, stock, product text | `data/products.js` |
| WhatsApp number, phones, delivery fee | `data/products.js`, `site` block (the visible phone numbers are also in `index.html`) |
| Offer code in the top bar | `data/products.js`, `offer.code`. Add a code and the bar becomes tap-to-copy |
| Sections | `index.html`, each one starts with `<!-- SECTION: name -->` |
| Colours | top of `assets/css/main.css` |

Changing prices, stock or phone numbers needs no tools: edit `data/products.js`, then change the `?v=` value for it in `index.html` so visitors get the new file.

To change behaviour, edit the files in `src/` and rebuild the single script the page uses:

```
npm install
npm run build
```

## Code map
| File in `src/` | Job |
|---|---|
| `main.js` | Starts everything, header, best sellers, taps |
| `loader.js` | Loading screen. The logo fills from real file progress |
| `hero.js`, `showcase.js` | The two animated scenes |
| `pack3d.js` | Builds, turns and lights the 3D packs |
| `shelf.js`, `sizes.js` | Product row, filters, size buttons |
| `sheets.js`, `bag.js` | Order sheet and bag |
| `orders.js` | Checkout and WhatsApp links |
| `catalogue.js`, `util.js` | Product lookups and small helpers |

## How buying works
1. Shopper picks a size. Nothing is pre-selected.
2. **Buy now** opens the client's live, secure checkout with that exact item and quantity.
3. **WhatsApp** opens a ready-written order. **Add to bag** keeps items on the phone.

## Design
- Brand colours from the live site: green `#0c4c26`, amber `#e48e26`, brown `#6e4b4b`, cream `#fff6eb`. Fonts: Inria Serif and Poppins, same as the live site.
- The 3D packs are placed and lit in `src/pack3d.js`, without relying on `preserve-3d`. Front, spine and back are straightened from the client's own pack photos.
- The curve between sections is the one printed on every pack.
- Motion uses GSAP ScrollTrigger and switches off for people who ask for reduced motion.

## Before going live
- Remove the `noindex` line in `index.html`.
- Change `og:image` in `index.html` to a full `https://` address, so WhatsApp shows the share picture.
- Settle the open questions in the hand-over message.

Facts were checked on 23 Dec 2026.

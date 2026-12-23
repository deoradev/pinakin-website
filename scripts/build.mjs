/**
 * Builds the whole site:
 *   1. bundles src/entry/*.js into assets/js
 *   2. writes every HTML page, sharing one header, footer and icon set
 *   3. stamps a version on css and js links so nobody sees an old file
 * Run: npm install, then npm run build
 */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
import { build } from 'esbuild';

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const write = (file, text) => writeFileSync(new URL(`../${file}`, import.meta.url), text);

await build({
  entryPoints: ['src/entry/home.js', 'src/entry/pages.js'],
  bundle: true,
  format: 'iife',
  target: 'es2019',
  outdir: 'assets/js',
  logLevel: 'warning',
});

const sandbox = { window: {} };
vm.runInNewContext(read('data/products.js'), sandbox);
const { products } = sandbox.window.PINAKIN;

const version = createHash('sha1')
  .update(
    [
      'assets/css/main.css',
      'assets/css/pages.css',
      'assets/js/home.js',
      'assets/js/pages.js',
      'data/products.js',
    ]
      .map(read)
      .join(''),
  )
  .digest('hex')
  .slice(0, 8);

const NAV = [
  ['home', 'index.html', 'Home'],
  ['shop', 'shop.html', 'Shop'],
  ['story', 'our-story.html', 'Our story'],
  ['help', 'help.html', 'Help'],
];
const POLICIES = [
  ['delivery', 'Delivery'],
  ['returns', 'Returns and refunds'],
  ['privacy', 'Privacy'],
  ['terms', 'Terms'],
];
const icon = (name) => `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;

const head = ({ title, description, home, extra = '' }) => `<!DOCTYPE html>
<html lang="en"${home ? ' class="loading"' : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title}</title>
<meta name="claude:search" content="Online shop for Pinakin Natural Farms dry fruits and spices. Shoppers browse products, swipe photo galleries, turn 3D packs, fill a bag and check out by UPI, card, cash on delivery or WhatsApp. Deep green with white and amber. Ecommerce store website.">
<meta name="description" content="${description}">
<meta name="robots" content="noindex"><!-- remove when the site goes live on the client's domain -->
<meta name="theme-color" content="#0c4c26">
<link rel="icon" href="assets/img/icon.png">
<link rel="apple-touch-icon" href="assets/img/icon-192.png">
<link rel="manifest" href="site.webmanifest">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:type" content="website">
<meta property="og:image" content="assets/img/share.jpg"><!-- make this a full https:// address when the domain is known -->
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="assets/css/main.css?v=${version}">
<link rel="stylesheet" href="assets/css/pages.css?v=${version}">
${extra}</head>`;

const header = (active, quiet) => `<a class="skip" href="#main">Skip to content</a>

${quiet ? '' : '<!-- announcement -->\n<button class="ann" id="ann" type="button"></button>\n'}
<!-- header -->
<header class="head" id="head">
  <a class="logo" href="index.html" aria-label="Pinakin Natural Farms, home"><img src="assets/img/logo.webp" width="560" height="409" alt="Pinakin Natural Farms"></a>
  <a class="leaf" href="index.html" aria-hidden="true" tabindex="-1"><img src="assets/img/leaf.webp" width="120" height="107" alt=""></a>
  <nav class="pill glass" aria-label="Main">
    ${NAV.map(([key, href, label]) => `<a href="${href}"${key === active ? ' class="on" aria-current="page"' : ''}>${label}</a>`).join('')}
  </nav>
  <a class="bagbtn glass" href="bag.html" aria-label="Your bag">${icon('bag')}<b class="n" data-count hidden>0</b></a>
</header>`;

const footer = `<!-- footer -->
<footer class="foot">
  <div class="marq big"><div class="track" aria-hidden="true" data-loop="Almonds|Cashews|Walnuts|Black raisins|Turmeric|Red chilli"></div></div>
  <div class="cols">
    <img class="fl" src="assets/img/logo.webp" width="560" height="409" alt="Pinakin Natural Farms" loading="lazy">
    <nav aria-label="Shop"><b>Shop</b><a href="shop.html">All products</a><a href="shop.html#dry">Dry fruits</a><a href="shop.html#spice">Spices</a><a href="shop.html#sale">Price drops</a></nav>
    <nav aria-label="Company"><b>Company</b><a href="our-story.html">Our story</a><a href="our-story.html#process">The process</a><a href="index.html#reviews">Reviews</a></nav>
    <nav aria-label="Support"><b>Support</b><a href="help.html">Contact</a><a href="help.html#questions">Questions</a></nav>
    <nav aria-label="Policies"><b>Policies</b>${POLICIES.map(([file, label]) => `<a href="${file}.html">${label}</a>`).join('')}</nav>
    <nav aria-label="Follow"><b>Follow</b><a href="https://www.instagram.com/pinakin_naturalfarms/" target="_blank" rel="noopener">Instagram</a><a href="https://www.facebook.com/share/1BgE36sF5s/" target="_blank" rel="noopener">Facebook</a><a href="https://www.linkedin.com/company/pinakin-natural-farms/" target="_blank" rel="noopener">LinkedIn</a></nav>
  </div>
  <p class="fine">FSSAI Lic. No. 11426105000511 (marketing) and 13324998000172 (manufacturing), as printed on the packs.<br>© 2026 Pinakin Natural Farms. All rights reserved.</p>
</footer>`;

const dock = (active) => `<!-- phone bottom bar -->
<nav class="dock" aria-label="Quick actions">
  <a data-wa="Hello Pinakin, I want to order." href="#" target="_blank" rel="noopener">${icon('chat')}WhatsApp</a>
  <a class="mid" href="shop.html"${active === 'shop' ? ' aria-current="page"' : ''}>${icon('shop')}Shop</a>
  <a href="bag.html"${active === 'bag' ? ' aria-current="page"' : ''}>${icon('bag')}Bag<b class="n" data-count hidden>0</b></a>
</nav>`;

function page(
  file,
  { name, active = name, title, description, main, bar = dock(active), slimFooter = false },
) {
  const home = name === 'home';
  const scripts = home
    ? [
        'data/products.js',
        'assets/vendor/gsap.min.js',
        'assets/vendor/ScrollTrigger.min.js',
        'assets/js/home.js',
      ]
    : ['data/products.js', 'assets/js/pages.js'];
  write(
    file,
    `${head({ title, description, home, extra: home ? read('src/pages/_loader-style.html') : '' })}
<body data-page="${name}">
${home ? `${read('src/pages/_loader.html')}\n` : ''}${header(active, ['bag', 'checkout', 'sent'].includes(name))}

<main id="main">
${main.trim()}
</main>

${slimFooter ? '' : footer}
${bar}
<div class="toast" id="toast" role="status"></div>
${read('src/pages/_icons.html')}
${scripts.map((src) => `<script defer src="${src}${src.includes('vendor') ? '' : `?v=${version}`}"${home ? ' onerror="openPage()"' : ''}></script>`).join('\n')}
</body>
</html>
`,
  );
}

const plain =
  'Dry fruits and spices from Pinakin Natural Farms, Indore. Pay by UPI, card or cash on delivery.';

page('index.html', {
  name: 'home',
  title: 'Pinakin Natural Farms',
  description: plain,
  main: read('src/pages/home.html'),
});
page('shop.html', {
  name: 'shop',
  title: 'All products | Pinakin Natural Farms',
  description: `All products. ${plain}`,
  main: read('src/pages/shop.html'),
});
page('our-story.html', {
  name: 'story',
  title: 'Our story | Pinakin Natural Farms',
  description: 'Who we are and how our dry fruits and spices are sourced, sorted and packed.',
  main: read('src/pages/story.html'),
});
page('help.html', {
  name: 'help',
  title: 'Help and contact | Pinakin Natural Farms',
  description: 'WhatsApp, call, email or visit. Delivery, payment and storage questions answered.',
  main: read('src/pages/help.html'),
});
page('bag.html', {
  name: 'bag',
  title: 'Your bag | Pinakin Natural Farms',
  description: 'Your bag',
  main: read('src/pages/bag.html'),
});
page('checkout.html', {
  name: 'checkout',
  active: '',
  title: 'Checkout | Pinakin Natural Farms',
  description: 'Checkout',
  main: read('src/pages/checkout.html'),
  bar: '',
  slimFooter: true,
});
page('order-sent.html', {
  name: 'sent',
  active: '',
  title: 'Send your order | Pinakin Natural Farms',
  description: 'Your order',
  main: read('src/pages/sent.html'),
});
page('404.html', {
  name: 'missing',
  active: '',
  title: 'Page not found | Pinakin Natural Farms',
  description: 'Page not found',
  main: read('src/pages/404.html'),
});

for (const [file, label] of POLICIES) {
  const tabs = POLICIES.map(
    ([f, l]) => `<a href="${f}.html"${f === file ? ' aria-current="page"' : ''}>${l}</a>`,
  ).join('');
  page(`${file}.html`, {
    name: 'policy',
    active: 'help',
    title: `${label} | Pinakin Natural Farms`,
    description: `${label} at Pinakin Natural Farms.`,
    main: `<div class="policy"><nav class="ptabs" aria-label="Policies">${tabs}</nav>
<article>
${read(`src/pages/${file}.html`)}
</article>
<aside><b>Still have a question?</b><a class="btn dark" data-wa="Hello Pinakin, I have a question." href="#" target="_blank" rel="noopener">${icon('chat')}WhatsApp us</a></aside></div>`,
  });
}

for (const p of products) {
  const section = p.category === 'dry' ? ['dry', 'Dry fruits'] : ['spice', 'Spices'];
  page(`${p.url}.html`, {
    name: 'product',
    active: 'shop',
    title: `${p.name} | Pinakin Natural Farms`,
    description: p.about,
    bar: '<div class="buybar" id="buybar" hidden></div>',
    main: `<article class="product" id="product" data-key="${p.key}">
  <nav class="crumbs" aria-label="You are here"><a href="shop.html">Shop</a><a href="shop.html#${section[0]}">${section[1]}</a><span aria-current="page">${p.short}</span></nav>
  <div class="gal-slot" id="gallery"><div class="slide three first"><img src="assets/img/packs/${p.key}-front.webp" alt="${p.name}" width="580" height="840" fetchpriority="high"></div></div>
  <div class="buy-slot">
    <h1>${p.name}</h1>
    <p class="lead">${p.about}</p>
    <div id="buybox"></div>
  </div>
  <div class="facts" id="facts"></div>
</article>
<section class="also"><h2>More from Pinakin</h2><div class="rail" id="also" tabindex="0" aria-label="More products"></div></section>`,
  });
}

console.log(`Built ${8 + POLICIES.length + products.length} pages, version ${version}`);

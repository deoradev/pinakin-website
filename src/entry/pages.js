/** Every page except the home page. */
import { startBagPage } from '../bagpage.js';
import { startCheckout } from '../checkout.js';
import { startHelp } from '../help.js';
import { startProduct } from '../product.js';
import { startSent } from '../sent.js';
import { startShop } from '../shop.js';
import { startSite } from '../site.js';

const PAGES = {
  shop: startShop,
  product: startProduct,
  bag: startBagPage,
  checkout: startCheckout,
  sent: startSent,
  help: startHelp,
};

startSite();
PAGES[document.body.dataset.page]?.();

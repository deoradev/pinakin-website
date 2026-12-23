/** Links that take an order out of this site: the live checkout and WhatsApp. */
import { site } from './catalogue.js';
import { rupees } from './util.js';

/**
 * @typedef {{ id: number, name: string, grams: string, price: number, quantity: number }} OrderLine
 */

export const orderTotal = (lines) => lines.reduce((sum, l) => sum + l.price * l.quantity, 0);

/**
 * The client's live, secure payment page, with these items and this address already filled in.
 * It offers UPI, cards, net banking, wallets and cash on delivery.
 */
export function checkoutUrl(lines, to) {
  const url = `${site.store}/cart/${lines.map((l) => `${l.id}:${l.quantity}`).join(',')}`;
  if (!to) return url;
  const address = {
    first_name: to.first,
    last_name: to.last,
    address1: to.address,
    address2: to.area,
    city: to.city,
    province: to.state,
    zip: to.pin,
    country: 'IN',
    phone: `+91${to.phone}`,
  };
  const query = Object.entries(address)
    .filter(([, value]) => value)
    .map(([key, value]) => `checkout[shipping_address][${key}]=${encodeURIComponent(value)}`);
  if (to.email) query.push(`checkout[email]=${encodeURIComponent(to.email)}`);
  return `${url}?${query.join('&')}`;
}

export const whatsappUrl = (message) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;

export const addressText = (to, stateName) =>
  [`${to.first} ${to.last}`, to.address, to.area, `${to.city}, ${stateName} ${to.pin}`].filter(Boolean);

export function orderMessage(lines, to, stateName) {
  const items = lines.map(
    (l, i) =>
      `${i + 1}. ${l.name}\n   Size: ${l.grams}\n   Quantity: ${l.quantity}\n   Price: ${rupees(l.price * l.quantity)}`,
  );
  const subtotal = orderTotal(lines);
  return [
    'Hello Pinakin, I want to order:',
    items.join('\n'),
    `Items: ${rupees(subtotal)}\nDelivery: ${rupees(site.delivery)}\nTotal: ${rupees(subtotal + site.delivery)}`,
    `Send to:\n${addressText(to, stateName).join('\n')}\nMobile: ${to.phone}`,
  ].join('\n\n');
}

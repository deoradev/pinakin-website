/** Links that take an order out of this site: the live checkout and WhatsApp. */
import { site } from './catalogue.js?v=p20261223b';
import { rupees } from './util.js?v=p20261223b';

/**
 * @typedef {{ id: number, name: string, grams: string, price: number, quantity: number }} OrderLine
 */

export const orderTotal = (lines) => lines.reduce((sum, l) => sum + l.price * l.quantity, 0);

/** Opens the client's checkout with these exact items already in it. */
export const checkoutUrl = (lines) =>
  `${site.store}/cart/${lines.map((l) => `${l.id}:${l.quantity}`).join(',')}`;

export const whatsappUrl = (message) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;

export function orderMessage(lines) {
  const items = lines.map(
    (l, i) =>
      `${i + 1}. ${l.name}\n   Size: ${l.grams}\n   Quantity: ${l.quantity}\n   Price: ${rupees(l.price * l.quantity)}`,
  );
  return [
    'Hello Pinakin, I want to order:',
    items.join('\n'),
    `Total: ${rupees(orderTotal(lines))} (delivery extra)`,
    'My name:\nMy address:\nMy PIN code:',
  ].join('\n\n');
}

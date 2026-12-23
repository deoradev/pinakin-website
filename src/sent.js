/** After an order is handed to WhatsApp. It is only placed once the shopper presses send there. */
import { emptyBag } from './bag.js';
import { SENT_KEY } from './checkout.js';
import { $, esc, icon } from './util.js';

export function startSent() {
  let link = null;
  try {
    link = sessionStorage.getItem(SENT_KEY);
  } catch {
    // no saved link
  }
  $('#sentPage').innerHTML = `<span class="bigtick">${icon('chat')}</span>
    <h1>Press send in WhatsApp</h1>
    <p>Your order is written there. Once you press send, Pinakin replies to confirm it.</p>
    ${link ? `<a class="btn amber" href="${esc(link)}" target="_blank" rel="noopener">${icon('chat')}Open WhatsApp again</a>` : ''}
    <button class="btn dark" type="button" id="done">I’ve sent it</button>
    <a class="full" href="checkout.html">Go back to checkout</a>`;
  $('#done').addEventListener('click', () => {
    emptyBag();
    try {
      sessionStorage.removeItem(SENT_KEY);
    } catch {
      // nothing to remove
    }
    $('#sentPage').innerHTML = `<span class="bigtick ok">${icon('check')}</span>
      <h1>Thank you!</h1><p>Watch WhatsApp for the reply. Your bag is empty and ready for next time.</p>
      <a class="btn amber" href="shop.html">Back to the shop</a>`;
  });
}

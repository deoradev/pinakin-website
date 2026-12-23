/**
 * Checkout. The shopper gives an address and picks how to pay, checks it all once,
 * then finishes on the secure payment page (UPI, card, cash) or in WhatsApp.
 * Card details are never asked for or seen by this site.
 */
import { bagLines } from './bag.js';
import { totalsHtml } from './bagpage.js';
import { packPhoto, site } from './catalogue.js';
import { addressText, checkoutUrl, orderMessage, orderTotal, whatsappUrl } from './orders.js';
import { packImage } from './pack3d.js';
import { STATES, stateFromPin } from './states.js';
import { $, $$, asset, calm, esc, icon, rupees } from './util.js';

const ADDRESS_KEY = 'pinakin-address-v1';
export const SENT_KEY = 'pinakin-sent-v1';
const FIELDS = ['phone', 'first', 'last', 'address', 'area', 'pin', 'city', 'state', 'email'];

const digits = (text) => text.replace(/\D/g, '');

/** Each check returns what to fix, or nothing. */
const CHECKS = {
  phone: (v) => (/^[6-9]\d{9}$/.test(v) ? '' : 'Enter a 10-digit mobile number'),
  first: (v) => (v ? '' : 'Enter your first name'),
  last: (v) => (v ? '' : 'Enter your last name'),
  address: (v) => (v.length > 4 ? '' : 'Enter your house number and street'),
  pin: (v) => (/^[1-9]\d{5}$/.test(v) ? '' : 'Enter the 6-digit PIN code'),
  city: (v) => (v ? '' : 'Enter your city'),
  state: (v) => (v ? '' : 'Choose your state'),
  email: (v) => (!v || /^\S+@\S+\.\S+$/.test(v) ? '' : 'Check the email address'),
};

const PAY = {
  online: {
    label: 'UPI, card or net banking',
    button: 'Pay',
    note: 'Opens the secure payment page. Your address is already filled in.',
  },
  cod: {
    label: 'Cash on delivery',
    button: 'Continue to confirm',
    note: 'On the next page, choose Cash on Delivery and confirm. Your address is already filled in.',
  },
  whatsapp: {
    label: 'Order on WhatsApp',
    button: 'Send order on WhatsApp',
    note: 'WhatsApp opens with your order written. Press send, and we reply to confirm.',
  },
};

export function startCheckout() {
  const lines = bagLines();
  const page = $('#checkoutPage');
  if (!lines.length) {
    page.innerHTML = `<div class="empty-page"><img src="${asset('assets/img/nuts/almond2.webp')}" alt="" width="150" height="240"><h1>Your bag is empty</h1><p>Add something first, then come back to check out.</p><a class="btn amber" href="shop.html">See all products</a></div>`;
    return;
  }

  const form = $('#form');
  const review = $('#review');
  const field = (name) => $(`#${name}`);
  const total = orderTotal(lines) + site.delivery;

  $('#state').innerHTML = `<option value="">Choose your state</option>${Object.entries(STATES)
    .map(([code, name]) => `<option value="${code}">${name}</option>`)
    .join('')}`;

  const count = lines.reduce((sum, l) => sum + l.quantity, 0);
  const summary = $('#summary');
  summary.innerHTML = `<summary><span>Your order, ${count} ${count === 1 ? 'pack' : 'packs'}</span><b>${rupees(total)}</b></summary>
    <ul>${lines
      .map(
        (l) =>
          `<li><span class="spic">${packImage(packPhoto(l.product, l.size))}<i>${l.quantity}</i></span><span><b>${esc(l.name)}</b>${l.grams}</span><b>${rupees(l.price * l.quantity)}</b></li>`,
      )
      .join('')}</ul>
    ${totalsHtml(lines)}
    <a class="edit" href="bag.html">${icon('edit')}Change bag</a>`;
  // folded on phones, always open beside the form on bigger screens
  const wide = matchMedia('(min-width: 760px)');
  const fold = () => (summary.open = wide.matches);
  wide.addEventListener('change', fold);
  fold();

  /* ---------- filling in ---------- */

  try {
    const saved = JSON.parse(localStorage.getItem(ADDRESS_KEY));
    if (saved) {
      FIELDS.forEach((name) => (field(name).value = saved[name] ?? ''));
      $('#remember').checked = true;
    }
  } catch {
    // nothing saved
  }

  function values() {
    const to = Object.fromEntries(FIELDS.map((name) => [name, field(name).value.trim()]));
    to.phone = digits(to.phone).slice(-10);
    to.pin = digits(to.pin);
    return to;
  }

  function showError(name, message) {
    $(`#${name}-err`).textContent = message;
    field(name).toggleAttribute('aria-invalid', Boolean(message));
    if (message) field(name).setAttribute('aria-invalid', 'true');
  }

  for (const name of Object.keys(CHECKS)) {
    // complain after leaving a field, thank while typing
    field(name).addEventListener(
      'blur',
      () => field(name).value && showError(name, CHECKS[name](values()[name])),
    );
    field(name).addEventListener('input', () => {
      if ($(`#${name}-err`).textContent && !CHECKS[name](values()[name])) showError(name, '');
    });
  }
  field('pin').addEventListener('input', () => {
    const { pin } = values();
    const guess = pin.length === 6 && stateFromPin(pin);
    if (!guess) return;
    field('state').value = guess;
    showError('state', '');
  });
  $('#pay').addEventListener('change', () => ($('#pay-err').textContent = ''));

  /* ---------- step 2: check and pay ---------- */

  function showStep(paying) {
    form.hidden = paying;
    review.hidden = !paying;
    $('#s1').classList.toggle('was', paying);
    $(paying ? '#s1' : '#s2').removeAttribute('aria-current');
    $(paying ? '#s2' : '#s1').setAttribute('aria-current', 'step');
    scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
  }

  function drawReview(to, method) {
    const pay = PAY[method];
    const message = orderMessage(lines, to, STATES[to.state]);
    const url = method === 'whatsapp' ? whatsappUrl(message) : checkoutUrl(lines, to);
    const label = method === 'whatsapp' ? pay.button : `${pay.button} ${rupees(total)}`;
    review.innerHTML = `<h1 tabindex="-1">Check and finish</h1>
      <dl class="check">
        <div><dt>Send to</dt><dd>${addressText(to, STATES[to.state]).map(esc).join('<br>')}<br>+91 ${esc(to.phone)}</dd><button type="button" data-back>Change</button></div>
        <div><dt>Pay by</dt><dd>${pay.label}</dd><button type="button" data-back>Change</button></div>
      </dl>
      <a class="btn amber big wide" id="finish" href="${esc(url)}" ${method === 'whatsapp' ? 'target="_blank"' : ''} rel="noopener">${label}</a>
      <p class="secure">${icon(method === 'whatsapp' ? 'chat' : 'lock')}<span>${pay.note}</span></p>`;

    $$('[data-back]', review).forEach((b) => b.addEventListener('click', () => showStep(false)));
    if (method === 'whatsapp') {
      $('#finish').addEventListener('click', () => {
        try {
          sessionStorage.setItem(SENT_KEY, url);
        } catch {
          // the next page still works without the "open again" link
        }
        setTimeout(() => (location.href = 'order-sent.html'), 900);
      });
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const to = values();
    const wrong = Object.keys(CHECKS).filter((name) => {
      const message = CHECKS[name](to[name]);
      showError(name, message);
      return message;
    });
    const method = new FormData(form).get('pay');
    $('#pay-err').textContent = method ? '' : 'Choose how to pay';
    if (wrong.length || !method) {
      const first = wrong.length ? field(FIELDS.find((name) => wrong.includes(name))) : $('#pay input');
      first.focus({ preventScroll: true });
      first
        .closest('.field, fieldset')
        .scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
      return;
    }
    try {
      if ($('#remember').checked) localStorage.setItem(ADDRESS_KEY, JSON.stringify(to));
      else localStorage.removeItem(ADDRESS_KEY);
    } catch {
      // storage is blocked: nothing to remember
    }
    drawReview(to, method);
    showStep(true);
    $('h1', review).focus({ preventScroll: true });
  });
}

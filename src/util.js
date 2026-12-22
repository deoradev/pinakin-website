/** Small helpers shared by every module. */

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

export const clamp = (min, value, max) => Math.max(min, Math.min(max, value));

/** Prices are shown without decimals: 1132 -> ₹1,132 */
export const rupees = (amount) => `₹${Math.round(amount).toLocaleString('en-IN')}`;

/** Escape text before it goes into an HTML string. */
export const esc = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const icon = (name) => `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;

/** True when the visitor's phone asks for less movement. */
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Run a function at most once per frame. */
export function perFrame(fn) {
  let queued = false;
  return () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      fn();
    });
  };
}

let toastTimer;
export function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('on'), 2200);
}

/** Embedded image lookup for the GitHub Pages preview build (see asset-map.js). */
export const asset = (path) => window.PINAKIN_ASSETS?.[path] || path;

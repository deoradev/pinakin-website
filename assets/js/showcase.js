/** The dark full-screen scene: packs turn all the way round as you scroll. */
import { findProduct } from './catalogue.js?v=p20261223b';
import { nut } from './nuts.js?v=p20261223b';
import { packHtml, REST, turnPack } from './pack3d.js?v=p20261223b';
import { $, $$, calm, clamp, rupees } from './util.js?v=p20261223b';

const SHOWN = ['cashew', 'almond', 'chilli'];

// name, x (% of the screen), fall speed, size in px
const RAIN = [
  ['cashew3', 8, 1.3, 88],
  ['almond2', 82, 0.9, 64],
  ['walnut2', 68, 1.6, 104],
  ['cashew1', 22, 0.7, 52],
  ['almond3', 92, 1.4, 84],
  ['raisin1', 4, 0.8, 46],
  ['cashew4', 50, 0.6, 44],
  ['walnut1', 34, 1.15, 74],
];

const LINES = [
  [0.4, 'Look through the window. That’s what you get.'],
  [0.7, 'Turn it over. Every detail is printed.'],
  [Infinity, 'Like it? Take it home.'],
];

const section = $('#show');
const caption = $('#say');
const easeOut = (x) => 1 - (1 - x) ** 3;

let packs = [];
let names = [];
let rain = [];
let screen = { width: 0, height: 0 };
let activeIndex = -1;
let activeLine = '';

function build() {
  $('.boxes', section).innerHTML = SHOWN.map((key) => packHtml(key, { lazy: true })).join('');
  $('.names', section).innerHTML = SHOWN.map((key) => `<span>${findProduct(key).short}</span>`).join('');
  packs = $$('.box3d', section);
  names = $$('.names span', section).map((el) => ({ el, width: 0 }));
  rain = RAIN.map(([name, left, speed, size], i) => {
    const el = nut(name, `${size}px`, `left:${left}%;top:0`);
    el.loading = 'lazy';
    $('.rain', section).append(el);
    return { el, speed, offset: i * 0.29, angle: i * 50 };
  });
}

function measure() {
  screen = { width: innerWidth, height: innerHeight };
  names.forEach((n) => (n.width = n.el.offsetWidth));
}

function drawPack(pack, i, local) {
  const last = i === SHOWN.length - 1;
  const visible = local > -0.13 && (local < 1.02 || last);
  pack.style.visibility = visible ? '' : 'hidden';
  if (!visible) return;

  const arrived = i === 0 ? 1 : easeOut(clamp(0, (local + 0.13) / 0.3, 1));
  const left = last ? 0 : clamp(0, (local - 0.84) / 0.16, 1) ** 2;
  const round = clamp(0, (local - 0.16) / 0.68, 1);
  const y = (1 - arrived - left) * screen.height * 1.05;
  const scale = 1 + 0.14 * Math.sin(round * Math.PI);
  turnPack(
    pack,
    REST - 360 * round - (1 - arrived) * 200 - left * 120,
    -7,
    `translateY(${y.toFixed(1)}px) scale(${scale.toFixed(3)})`,
  );
}

function drawName({ el, width }, local) {
  const t = clamp(-0.2, local, 1.2);
  el.style.visibility = t > -0.2 && t < 1.15 ? '' : 'hidden';
  el.style.transform = `translate(${(screen.width * 0.9 - t * (width + screen.width * 0.75)).toFixed(1)}px,-50%)`;
}

function say(text) {
  if (text === activeLine) return;
  activeLine = text;
  caption.style.opacity = 0;
  setTimeout(() => {
    caption.textContent = activeLine;
    caption.style.opacity = 1;
  }, 160);
}

function offer(index) {
  if (index === activeIndex) return;
  activeIndex = index;
  const product = findProduct(SHOWN[index]);
  const [size] = product.sizes;
  $('#sname').textContent = product.name;
  $('#sprice').textContent = `${rupees(size.price)} for ${size.grams}`;
  $('#sbtn').dataset.buy = product.key;
}

/** @param {number} progress 0 at the top of the section, 1 at the end */
function draw(progress) {
  const at = progress * SHOWN.length;
  const index = Math.min(SHOWN.length - 1, Math.floor(at));
  packs.forEach((pack, i) => drawPack(pack, i, at - i));
  names.forEach((name, i) => drawName(name, at - i));
  for (const r of rain) {
    const fall = (progress * r.speed * 1.7 + r.offset) % 1;
    r.el.style.transform = `translate3d(0,${(fall * (screen.height + 260) - 130).toFixed(1)}px,0) rotate(${(progress * 900 * r.speed + r.angle).toFixed(1)}deg)`;
  }
  say(LINES.find(([until]) => at - index < until)[1]);
  offer(index);
}

export function startShowcase() {
  build();
  measure();
  draw(0);
  document.fonts?.ready.then(measure);
  if (calm) return;
  const state = { progress: 0 };
  gsap.to(state, {
    progress: 1,
    ease: 'none',
    onUpdate: () => draw(state.progress),
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.4,
      onRefresh: measure,
    },
  });
}

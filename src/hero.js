/** The opening scene: a walnut pack you can spin, with nuts bursting out of it. */
import { nut } from './nuts.js';
import { packHtml, REST, turnPack } from './pack3d.js';
import { $, calm, clamp } from './util.js';

// name, x, y (in pack widths from the centre), depth, size, starting angle
const NUTS = [
  ['walnut1', -1.02, -0.36, 0.8, 0.36, 20],
  ['almond2', 0.96, -0.52, 0.75, 0.27, -20],
  ['cashew3', -0.72, 0.74, 1.25, 0.4, 30],
  ['cashew1', 1.12, -0.12, 0.9, 0.25, 10],
  ['walnut2', 0.74, 0.84, 1.4, 0.46, -14],
  ['almond4', -1.16, 0.28, 0.65, 0.24, 50],
  ['raisin1', -1.3, 0.74, 0.7, 0.22, 0],
  ['almond3', 0.98, 0.46, 1.15, 0.24, 70],
  ['cashew2', -1.32, -0.62, 0.55, 0.22, 0],
  ['almond1', 1.36, 0.1, 0.6, 0.24, 24],
  ['walnut1', 1.46, -0.86, 0.5, 0.24, 90],
  ['cashew4', -0.2, 1.02, 0.85, 0.22, 0],
];

const section = $('#home');
const handle = $('#heroBox');
const hint = $('#hint');
const ghost = $('.ghost', section);
const amberOrb = $('.o1', section);
const glassOrb = $('.o2', section);

handle.innerHTML = packHtml('walnut');
const pack = $('.box3d', handle);

const nuts = NUTS.map(([name, x, y, depth, size, angle], i) => {
  const near = depth > 1.3;
  const blur = near ? 'filter:blur(2.5px)' : depth < 0.58 ? 'filter:blur(1.5px)' : '';
  const el = nut(name, `calc(var(--w) * ${size})`, blur);
  $(depth > 1 ? '.nuts.front' : '.nuts.back', section).append(el);
  return { el, x, y, depth, angle, phase: i * 1.7 };
});

/** Animated by GSAP. burst: 0 = nuts inside the pack, 1 = all the way out. */
const scene = calm ? { burst: 1, turn: REST, drop: 0 } : { burst: 0, turn: REST - 374, drop: -1 };

let dragged = 0;
let spinSpeed = 0;
let size = { pack: 0, height: 1 };

function measure() {
  size = { pack: pack.offsetWidth, height: section.offsetHeight };
}

function draw(time) {
  const scrolled = clamp(0, scrollY / size.height, 1.2);
  if (dragX === null) {
    dragged += spinSpeed;
    spinSpeed *= 0.95;
  }
  const sway = calm ? 0 : Math.sin(time * 0.7) * 9;
  turnPack(
    pack,
    scene.turn + dragged + sway - scrolled * 210,
    -7 + scrolled * 10,
    `translateY(${scene.drop * 90}vh)`,
  );

  for (const n of nuts) {
    const spread = scene.burst * (1 + scrolled * n.depth * 1.1) * size.pack;
    const float = calm ? 0 : Math.sin(time * (0.6 + n.depth * 0.35) + n.phase);
    const x = n.x * spread;
    const y = n.y * spread + float * 9 * n.depth - scrolled * n.depth * 170;
    const angle = n.angle + scene.burst * 60 + float * 14 + scrolled * 160 * n.depth + dragged * 0.12;
    const scale = Math.min(1, 0.2 + scene.burst);
    n.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${angle.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
    n.el.style.opacity = clamp(0, scene.burst * 3, 1);
  }

  ghost.style.transform = `translate(calc(-50% - ${(scrolled * 22).toFixed(2)}vw),-50%)`;
  amberOrb.style.transform = `translate3d(0,${(scrolled * -160).toFixed(1)}px,0)`;
  glassOrb.style.transform = `translate3d(0,${(scrolled * 130 + (calm ? 0 : Math.sin(time) * 10)).toFixed(1)}px,0)`;
}

/* ---------- spin it by hand ---------- */

let dragX = null;
let travelled = 0;

function nudge(degrees) {
  dragged += degrees;
  if (calm) draw(0);
}

handle.addEventListener('pointerdown', (e) => {
  dragX = e.clientX;
  travelled = 0;
  spinSpeed = 0;
  handle.setPointerCapture?.(e.pointerId);
});
handle.addEventListener('pointermove', (e) => {
  if (dragX === null) return;
  const moved = e.clientX - dragX;
  dragX = e.clientX;
  travelled += Math.abs(moved);
  spinSpeed = moved * 0.6;
  if (travelled > 14) hint.classList.add('gone');
  nudge(spinSpeed);
});
for (const end of ['pointerup', 'pointercancel']) {
  handle.addEventListener(end, () => (dragX = null));
}
handle.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') nudge(-30);
  else if (e.key === 'ArrowRight') nudge(30);
  else return;
  e.preventDefault();
});

/* cloth wave: animated turbulence bends the price flag like fabric in wind */
if (!calm) {
  const noise = document.getElementById('clothNoise');
  const disp = document.getElementById('clothDisp');
  if (noise && disp) {
    const tick = (t) => {
      const s = t / 1000;
      noise.setAttribute('baseFrequency', `${0.01 + 0.003 * Math.sin(s * 1.7)} ${0.055 + 0.02 * Math.sin(s * 2.3)}`);
      disp.setAttribute('scale', String(4.2 + 1.6 * Math.sin(s * 2.3 + 0.8)));
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}

export function startHero() {
  measure();
  addEventListener('resize', measure);
  draw(0);
  if (calm) {
    addEventListener('resize', () => draw(0));
    return;
  }

  let visible = true;
  new IntersectionObserver(([entry]) => (visible = entry.isIntersecting)).observe(section);
  gsap.ticker.add((time) => visible && draw(time));

  // a tap, not a drag, bursts the nuts again
  handle.addEventListener('click', () => {
    if (travelled > 8) return;
    gsap.fromTo(
      scene,
      { burst: 0.05 },
      { burst: 1, duration: 1.3, ease: 'elastic.out(1,.55)', overwrite: 'auto' },
    );
  });
}

/** One opening move: the pack drops in spinning, then the nuts burst out. */
export function playHero() {
  if (calm) return;
  gsap
    .timeline()
    .to(scene, { drop: 0, duration: 1.1, ease: 'back.out(1.3)' })
    .to(scene, { turn: REST, duration: 1.7, ease: 'power3.out' }, 0)
    .to(scene, { burst: 1, duration: 1.5, ease: 'elastic.out(1,.6)' }, 0.75);
}

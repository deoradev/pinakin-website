/**
 * The 3D packs. Each one is a CSS box whose faces are the client's own pack photos,
 * straightened flat. A pouch has two faces, a box has six.
 */
import { asset, clamp } from './util.js';

const LID_COLOUR = {
  walnut: '#20224f',
  almond: '#6a2f26',
  cashew: '#c8641c',
  raisin: '#241c12',
  pistachio: '#123a1c',
  turmeric: '#d99a10',
  chilli: '#b5131b',
  coriander: '#7fa02e',
  cumin: '#8a6148',
};

/** The direction each printed face points, in degrees. */
const FACE_ANGLE = { front: 0, right: 90, back: 180, left: -90 };

/** The angle that shows the front and a slice of the spine. */
export const REST = -26;

export const packImage = (file, attrs = '') =>
  `<img src="${asset(`assets/img/packs/${file}.webp`)}" alt="" width="580" height="840" draggable="false" ${attrs}>`;

export function packHtml(key, { lazy = false } = {}) {
  const attrs = lazy ? 'loading="lazy" decoding="async"' : 'decoding="async"';
  const face = (name, file) =>
    `<span class="${name}">${file ? packImage(`${key}-${file}`, attrs) : ''}</span>`;

  if (key === 'mixed') {
    return `<div class="box3d pouch">${face('front', 'front')}${face('back', 'back')}</div>`;
  }
  return `<div class="box3d" style="--lid:${LID_COLOUR[key]}">
    ${face('front', 'front')}${face('back', 'back')}
    ${face('right', 'side')}${face('left', 'side')}
    ${face('lid')}${face('base')}
  </div>`;
}

/** Distance from the viewer to the pack, in px. Smaller is more dramatic. */
const VIEW = 1100;
const RADIANS = Math.PI / 180;

/** Pack sizes, remembered so turning never forces a re-layout. */
let sizes = new WeakMap();
addEventListener('resize', () => (sizes = new WeakMap()));

const even = (n) => Math.round(n / 2) * 2;

/**
 * Whole, even pixel sizes keep the edges of neighbouring faces touching.
 * Returns null while the pack is not on screen yet.
 */
function sizeOf(box) {
  const known = sizes.get(box);
  if (known) return known;

  for (const name of ['--w', '--h', '--d']) box.style.removeProperty(name);
  const w = even(box.offsetWidth);
  if (!w) return null;
  const h = even(w * 1.448);
  const d = box.classList.contains('pouch') ? 2 : even(w * 0.414);
  box.style.setProperty('--w', `${w}px`);
  box.style.setProperty('--h', `${h}px`);
  box.style.setProperty('--d', `${d}px`);

  // where each face sits on the box before the box is turned
  const size = {
    depth: d / 2,
    side: w / 2,
    height: h / 2,
    place: {
      front: `translateZ(${d / 2}px)`,
      back: `rotateY(180deg) translateZ(${d / 2}px)`,
      right: `rotateY(90deg) translateZ(${w / 2 - 0.5}px) scaleX(1.02)`,
      left: `rotateY(-90deg) translateZ(${w / 2 - 0.5}px) scaleX(1.02)`,
      lid: `rotateX(90deg) translateZ(${h / 2 - 0.5}px) scaleY(1.02)`,
      base: `rotateX(-90deg) translateZ(${h / 2 - 0.5}px) scaleY(1.02)`,
    },
  };
  sizes.set(box, size);
  return size;
}

/**
 * Turn a pack and relight it.
 *
 * Every face gets its own finished position, and faces pointing away are hidden here.
 * The browser never has to sort depth (preserve-3d), which some phones get wrong.
 *
 * @param {HTMLElement} box
 * @param {number} turn   degrees around the upright axis
 * @param {number} tilt   degrees forward or back
 * @param {string} move   transform for the whole pack (move, scale)
 */
export function turnPack(box, turn, tilt = -6, move = '') {
  if (!box) return;
  if (move) box.style.transform = move;

  const size = sizeOf(box);
  if (!size) return;
  const pouch = box.classList.contains('pouch');
  const cosTurn = Math.cos(turn * RADIANS);
  const sinTurn = Math.sin(turn * RADIANS);
  const cosTilt = Math.cos(tilt * RADIANS);
  const sinTilt = Math.sin(tilt * RADIANS);
  // how much each face points at the viewer, and how far it is from the middle of the pack
  const facing = {
    front: [cosTurn * cosTilt, size.depth],
    back: [-cosTurn * cosTilt, size.depth],
    right: [-sinTurn * cosTilt, size.side],
    left: [sinTurn * cosTilt, size.side],
    lid: [-sinTilt, size.height],
    base: [sinTilt, size.height],
  };
  const turned = `perspective(${VIEW}px) rotateX(${tilt.toFixed(2)}deg) rotateY(${turn.toFixed(2)}deg)`;

  for (const side of box.children) {
    const name = side.className;
    const [towards, distance] = facing[name];
    const visible = towards * VIEW > distance;
    side.style.visibility = visible ? '' : 'hidden';
    if (!visible) continue;
    side.style.transform = `${turned} ${size.place[name]}`;
    // the light sits front-left, so a side darkens as it turns away
    const angle = FACE_ANGLE[name];
    if (angle === undefined || pouch) continue;
    const light = Math.cos((angle + turn + 14) * RADIANS);
    side.style.setProperty('--shade', clamp(0, 0.5 - 0.52 * light, 0.62).toFixed(3));
  }
}

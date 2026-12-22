/**
 * The 3D packs. Each one is a CSS box whose faces are the client's own pack photos,
 * straightened flat. A pouch has two faces, a box has six.
 */
import { asset, clamp } from './util.js?v=p20261223b';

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

/**
 * Turn a pack and relight it. The light sits front-left, so a side darkens as it turns away.
 * @param {HTMLElement} box
 * @param {number} turn   degrees around the upright axis
 * @param {number} tilt   degrees forward or back
 * @param {string} before extra transform applied first (move, scale)
 */
export function turnPack(box, turn, tilt = -6, before = '') {
  if (!box) return;
  box.style.transform = `${before} rotateX(${tilt.toFixed(2)}deg) rotateY(${turn.toFixed(2)}deg)`;
  for (const side of box.children) {
    const angle = FACE_ANGLE[side.className];
    if (angle === undefined) continue;
    const facing = Math.cos(((angle + turn + 14) * Math.PI) / 180);
    side.style.setProperty('--shade', clamp(0, 0.5 - 0.52 * facing, 0.62).toFixed(3));
  }
}

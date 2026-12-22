/** Loose nuts, cut out of the client's own photos. */
import { asset } from './util.js?v=p20261223b';

export function nut(name, size, style = '') {
  const img = new Image();
  img.src = asset(`assets/img/nuts/${name}.webp`);
  img.alt = '';
  img.decoding = 'async';
  img.style.cssText = `--size:${size};${style}`;
  return img;
}

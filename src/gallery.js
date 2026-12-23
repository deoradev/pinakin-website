/**
 * The product gallery. First slide is the 3D pack, then every photo of the product.
 * Swipe with a finger, tap a thumbnail, use the arrows or the keyboard.
 */
import { packHtml, packImage, REST, turnPack } from './pack3d.js';
import { $, $$, asset, calm, clamp, esc, icon, perFrame } from './util.js';

const photo = (file, alt, lazy) =>
  `<img src="${asset(`assets/img/gallery/${file}.webp`)}" alt="${esc(alt)}" width="1000" height="1000" ${lazy ? 'loading="lazy"' : ''} decoding="async" draggable="false">`;

export function galleryHtml(product, { compact = false } = {}) {
  const total = product.photos.length + 1;
  const slides = product.photos.map(
    ([file, alt], i) =>
      `<div class="slide" role="group" aria-label="Photo ${i + 2} of ${total}">${photo(file, alt, i > 0)}</div>`,
  );
  const thumbs = product.photos.map(
    ([file], i) =>
      `<button type="button" data-slide="${i + 1}" aria-label="Photo ${i + 2}">${photo(file, '', true)}</button>`,
  );
  return `<div class="gal ${compact ? 'compact' : ''}">
    <div class="track-wrap">
      <div class="gtrack" tabindex="0" role="region" aria-label="Photos of ${esc(product.name)}">
        <div class="slide three" role="group" aria-label="3D pack, 1 of ${total}">
          <div class="scene as-box">${packHtml(product.key)}</div>
          ${product.sizes.some((s) => s.pack === 'carton') ? `<div class="scene as-carton off">${packImage(`${product.key}-100`, 'class="carton"')}</div>` : ''}
          <button class="spin-btn" type="button">${icon('turn')}Spin</button>
        </div>
        ${slides.join('')}
      </div>
      <button class="garr prev" type="button" aria-label="Previous photo">${icon('left')}</button>
      <button class="garr next" type="button" aria-label="Next photo">${icon('right')}</button>
      <span class="gcount" aria-hidden="true">1 / ${total}</span>
    </div>
    <div class="thumbs">
      <button type="button" data-slide="0" aria-label="3D pack">${packImage(product.key === 'mixed' ? 'mixed-front' : `${product.key}-front`)}</button>${thumbs.join('')}
    </div>
  </div>`;
}

/** @returns {{ showSize: (size?: object) => void }} */
export function startGallery(root) {
  const track = $('.gtrack', root);
  const slides = $$('.slide', track);
  const thumbs = $$('[data-slide]', root);
  const counter = $('.gcount', root);
  const [previous, next] = $$('.garr', root);
  const pack = $('.box3d', track);
  const boxScene = $('.as-box', track);
  const cartonScene = $('.as-carton', track);

  let current = 0;
  let spin = 0; // extra turn from the Spin button or the mouse
  let spinTo = 0;

  const offsetOf = (i) => slides[i].offsetLeft - (track.clientWidth - slides[i].offsetWidth) / 2;

  function goTo(i) {
    const target = clamp(0, i, slides.length - 1);
    track.scrollTo({ left: offsetOf(target), behavior: calm ? 'auto' : 'smooth' });
  }

  function follow() {
    const middle = track.scrollLeft + track.clientWidth / 2;
    let nearest = 0;
    slides.forEach((s, i) => {
      if (
        Math.abs(s.offsetLeft + s.offsetWidth / 2 - middle) <
        Math.abs(slides[nearest].offsetLeft + slides[nearest].offsetWidth / 2 - middle)
      )
        nearest = i;
    });
    if (nearest === current && counter.dataset.ready) return;
    counter.dataset.ready = 1;
    current = nearest;
    counter.textContent = `${current + 1} / ${slides.length}`;
    previous.disabled = current === 0;
    next.disabled = current === slides.length - 1;
    thumbs.forEach((t, i) => {
      t.classList.toggle('on', i === current);
      if (i === current) t.setAttribute('aria-current', 'true');
      else t.removeAttribute('aria-current');
    });
    const strip = thumbs[current].parentElement;
    strip.scrollTo({
      left: thumbs[current].offsetLeft - strip.clientWidth / 2 + thumbs[current].offsetWidth / 2,
      behavior: calm ? 'auto' : 'smooth',
    });
  }

  // the pack sways gently, and turns as it is swiped away
  function draw(time) {
    if (!track.isConnected) return;
    const away = track.scrollLeft / track.clientWidth;
    if (away < 1.1) {
      spin += (spinTo - spin) * 0.07;
      const sway = calm ? 0 : Math.sin(time / 1500) * 10;
      turnPack(pack, REST + sway + spin - away * 110, -6);
    }
    if (!calm) requestAnimationFrame(draw);
  }
  draw(0);
  if (calm) track.addEventListener('scroll', () => draw(0), { passive: true });

  track.addEventListener('scroll', perFrame(follow), { passive: true });
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') goTo(current + 1);
    else if (e.key === 'ArrowLeft') goTo(current - 1);
    else return;
    e.preventDefault();
  });
  previous.addEventListener('click', () => goTo(current - 1));
  next.addEventListener('click', () => goTo(current + 1));
  thumbs.forEach((t) => t.addEventListener('click', () => goTo(Number(t.dataset.slide))));
  $('.spin-btn', track).addEventListener('click', () => {
    boxScene.classList.remove('off');
    cartonScene?.classList.add('off');
    spinTo -= 360;
    if (calm) {
      spin = spinTo += 180;
      draw(0);
    }
  });

  // with a mouse, drag the pack to turn it
  let dragX = null;
  slides[0].addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && !e.target.closest('button')) dragX = e.clientX;
  });
  slides[0].addEventListener('pointermove', (e) => {
    if (dragX === null) return;
    spinTo += (e.clientX - dragX) * 0.8;
    spin = spinTo;
    dragX = e.clientX;
    if (calm) draw(0);
  });
  for (const end of ['pointerup', 'pointerleave', 'pointercancel'])
    slides[0].addEventListener(end, () => (dragX = null));

  follow();

  return {
    /** Show the pack that belongs to the chosen size. */
    showSize(size) {
      const carton = size?.pack === 'carton';
      boxScene.classList.toggle('off', carton);
      cartonScene?.classList.toggle('off', !carton);
      if (size) goTo(0);
    },
  };
}

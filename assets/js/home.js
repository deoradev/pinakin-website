(() => {
  // src/catalogue.js
  var { products, site } = window.PINAKIN;
  var findProduct = (key) => products.find((p) => p.key === key);
  var inStock = (product) => product.sizes.some((s) => s.stock);
  var isSingleSize = (product) => product.sizes.length === 1;
  var reducedSize = (product) => product.sizes.find((s) => s.was && s.stock);
  function findByVariant(id) {
    for (const product of products) {
      const size2 = product.sizes.find((s) => s.id === id);
      if (size2) return { product, size: size2 };
    }
    return null;
  }
  var inCategory = (product, category) => {
    if (category === "all") return true;
    if (category === "sale") return Boolean(reducedSize(product));
    return product.category === category;
  };

  // src/util.js
  var $ = (selector, root = document) => root.querySelector(selector);
  var $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  var clamp = (min, value, max) => Math.max(min, Math.min(max, value));
  var rupees = (amount) => `\u20B9${Math.round(amount).toLocaleString("en-IN")}`;
  var esc = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  var icon = (name) => `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function perFrame(fn) {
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
  var toastTimer;
  function toast(message, link) {
    const el = $("#toast");
    el.textContent = message;
    if (link) {
      const a = document.createElement("a");
      a.href = link.href;
      a.textContent = link.label;
      el.append(a);
    }
    el.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("on"), link ? 4500 : 2200);
  }
  var asset = (path) => {
    var _a;
    return ((_a = window.PINAKIN_ASSETS) == null ? void 0 : _a[path]) || path;
  };

  // src/nuts.js
  function nut(name, size2, style = "") {
    const img = new Image();
    img.src = asset(`assets/img/nuts/${name}.webp`);
    img.alt = "";
    img.decoding = "async";
    img.style.cssText = `--size:${size2};${style}`;
    return img;
  }

  // src/pack3d.js
  var LID_COLOUR = {
    walnut: "#20224f",
    almond: "#6a2f26",
    cashew: "#c8641c",
    raisin: "#241c12",
    pistachio: "#123a1c",
    turmeric: "#d99a10",
    chilli: "#b5131b",
    coriander: "#7fa02e",
    cumin: "#8a6148"
  };
  var FACE_ANGLE = { front: 0, right: 90, back: 180, left: -90 };
  var REST = -26;
  var packImage = (file, attrs = "") => `<img src="${asset(`assets/img/packs/${file}.webp`)}" alt="" width="580" height="840" draggable="false" ${attrs}>`;
  function packHtml(key, { lazy = false } = {}) {
    const attrs = lazy ? 'loading="lazy" decoding="async"' : 'decoding="async"';
    const face = (name, file) => `<span class="${name}">${file ? packImage(`${key}-${file}`, attrs) : ""}</span>`;
    if (key === "mixed") {
      return `<div class="box3d pouch">${face("front", "front")}${face("back", "back")}</div>`;
    }
    return `<div class="box3d" style="--lid:${LID_COLOUR[key]}">
    ${face("front", "front")}${face("back", "back")}
    ${face("right", "side")}${face("left", "side")}
    ${face("lid")}${face("base")}
  </div>`;
  }
  var VIEW = 1100;
  var RADIANS = Math.PI / 180;
  var sizes = /* @__PURE__ */ new WeakMap();
  addEventListener("resize", () => sizes = /* @__PURE__ */ new WeakMap());
  var even = (n) => Math.round(n / 2) * 2;
  function sizeOf(box) {
    const known = sizes.get(box);
    if (known) return known;
    for (const name of ["--w", "--h", "--d"]) box.style.removeProperty(name);
    const w = even(box.offsetWidth);
    if (!w) return null;
    const h = even(w * 1.448);
    const d = box.classList.contains("pouch") ? 2 : even(w * 0.414);
    box.style.setProperty("--w", `${w}px`);
    box.style.setProperty("--h", `${h}px`);
    box.style.setProperty("--d", `${d}px`);
    const size2 = {
      depth: d / 2,
      side: w / 2,
      height: h / 2,
      place: {
        front: `translateZ(${d / 2}px)`,
        back: `rotateY(180deg) translateZ(${d / 2}px)`,
        right: `rotateY(90deg) translateZ(${w / 2 - 0.5}px) scaleX(1.02)`,
        left: `rotateY(-90deg) translateZ(${w / 2 - 0.5}px) scaleX(1.02)`,
        lid: `rotateX(90deg) translateZ(${h / 2 - 0.5}px) scaleY(1.02)`,
        base: `rotateX(-90deg) translateZ(${h / 2 - 0.5}px) scaleY(1.02)`
      }
    };
    sizes.set(box, size2);
    return size2;
  }
  function turnPack(box, turn, tilt = -6, move = "") {
    if (!box) return;
    if (move) box.style.transform = move;
    const size2 = sizeOf(box);
    if (!size2) return;
    const pouch = box.classList.contains("pouch");
    const cosTurn = Math.cos(turn * RADIANS);
    const sinTurn = Math.sin(turn * RADIANS);
    const cosTilt = Math.cos(tilt * RADIANS);
    const sinTilt = Math.sin(tilt * RADIANS);
    const facing = {
      front: [cosTurn * cosTilt, size2.depth],
      back: [-cosTurn * cosTilt, size2.depth],
      right: [-sinTurn * cosTilt, size2.side],
      left: [sinTurn * cosTilt, size2.side],
      lid: [-sinTilt, size2.height],
      base: [sinTilt, size2.height]
    };
    const turned = `perspective(${VIEW}px) rotateX(${tilt.toFixed(2)}deg) rotateY(${turn.toFixed(2)}deg)`;
    for (const side of box.children) {
      const name = side.className;
      const [towards, distance] = facing[name];
      const visible = towards * VIEW > distance;
      side.style.visibility = visible ? "" : "hidden";
      if (!visible) continue;
      side.style.transform = `${turned} ${size2.place[name]}`;
      const angle = FACE_ANGLE[name];
      if (angle === void 0 || pouch) continue;
      const light = Math.cos((angle + turn + 14) * RADIANS);
      side.style.setProperty("--shade", clamp(0, 0.5 - 0.52 * light, 0.62).toFixed(3));
    }
  }

  // src/hero.js
  var NUTS = [
    ["walnut1", -1.02, -0.36, 0.8, 0.36, 20],
    ["almond2", 0.96, -0.52, 0.75, 0.27, -20],
    ["cashew3", -0.72, 0.74, 1.25, 0.4, 30],
    ["cashew1", 1.12, -0.12, 0.9, 0.25, 10],
    ["walnut2", 0.74, 0.84, 1.4, 0.46, -14],
    ["almond4", -1.16, 0.28, 0.65, 0.24, 50],
    ["raisin1", -1.3, 0.74, 0.7, 0.22, 0],
    ["almond3", 0.98, 0.46, 1.15, 0.24, 70],
    ["cashew2", -1.32, -0.62, 0.55, 0.22, 0],
    ["almond1", 1.36, 0.1, 0.6, 0.24, 24],
    ["walnut1", 1.46, -0.86, 0.5, 0.24, 90],
    ["cashew4", -0.2, 1.02, 0.85, 0.22, 0]
  ];
  var section = $("#home");
  var handle = $("#heroBox");
  var hint = $("#hint");
  var ghost = $(".ghost", section);
  var amberOrb = $(".o1", section);
  var glassOrb = $(".o2", section);
  handle.innerHTML = packHtml("walnut");
  var pack = $(".box3d", handle);
  var nuts = NUTS.map(([name, x, y, depth, size2, angle], i) => {
    const near = depth > 1.3;
    const blur = near ? "filter:blur(2.5px)" : depth < 0.58 ? "filter:blur(1.5px)" : "";
    const el = nut(name, `calc(var(--w) * ${size2})`, blur);
    $(depth > 1 ? ".nuts.front" : ".nuts.back", section).append(el);
    return { el, x, y, depth, angle, phase: i * 1.7 };
  });
  var scene = calm ? { burst: 1, turn: REST, drop: 0 } : { burst: 0, turn: REST - 374, drop: -1 };
  var dragged = 0;
  var spinSpeed = 0;
  var size = { pack: 0, height: 1 };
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
      `translateY(${scene.drop * 90}vh)`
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
  var dragX = null;
  var travelled = 0;
  function nudge(degrees) {
    dragged += degrees;
    if (calm) draw(0);
  }
  handle.addEventListener("pointerdown", (e) => {
    var _a;
    dragX = e.clientX;
    travelled = 0;
    spinSpeed = 0;
    (_a = handle.setPointerCapture) == null ? void 0 : _a.call(handle, e.pointerId);
  });
  handle.addEventListener("pointermove", (e) => {
    if (dragX === null) return;
    const moved = e.clientX - dragX;
    dragX = e.clientX;
    travelled += Math.abs(moved);
    spinSpeed = moved * 0.6;
    if (travelled > 14) hint.classList.add("gone");
    nudge(spinSpeed);
  });
  for (const end of ["pointerup", "pointercancel"]) {
    handle.addEventListener(end, () => dragX = null);
  }
  handle.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") nudge(-30);
    else if (e.key === "ArrowRight") nudge(30);
    else return;
    e.preventDefault();
  });
  if (!calm) {
    const noise = document.getElementById("clothNoise");
    const disp = document.getElementById("clothDisp");
    if (noise && disp) {
      const tick = (t) => {
        const s = t / 1e3;
        noise.setAttribute("baseFrequency", `${0.01 + 3e-3 * Math.sin(s * 1.7)} ${0.055 + 0.02 * Math.sin(s * 2.3)}`);
        disp.setAttribute("scale", String(4.2 + 1.6 * Math.sin(s * 2.3 + 0.8)));
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }
  function startHero() {
    measure();
    addEventListener("resize", measure);
    draw(0);
    if (calm) {
      addEventListener("resize", () => draw(0));
      return;
    }
    let visible = true;
    new IntersectionObserver(([entry]) => visible = entry.isIntersecting).observe(section);
    gsap.ticker.add((time) => visible && draw(time));
    handle.addEventListener("click", () => {
      if (travelled > 8) return;
      gsap.fromTo(
        scene,
        { burst: 0.05 },
        { burst: 1, duration: 1.3, ease: "elastic.out(1,.55)", overwrite: "auto" }
      );
    });
  }
  function playHero() {
    if (calm) return;
    gsap.timeline().to(scene, { drop: 0, duration: 1.1, ease: "back.out(1.3)" }).to(scene, { turn: REST, duration: 1.7, ease: "power3.out" }, 0).to(scene, { burst: 1, duration: 1.5, ease: "elastic.out(1,.6)" }, 0.75);
  }

  // src/loader.js
  var SEEN_KEY = "pinakin-seen";
  function seenBefore() {
    try {
      const seen = sessionStorage.getItem(SEEN_KEY);
      sessionStorage.setItem(SEEN_KEY, "1");
      return Boolean(seen);
    } catch {
      return false;
    }
  }
  var MIN_MS = seenBefore() ? 350 : 1400;
  var MAX_MS = 9e3;
  var screen = $("#loader");
  var fill = $("#loaderFill");
  var wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  var loadImage = (src) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => img.decode ? img.decode().catch(() => {
    }).then(resolve) : resolve();
    img.onerror = resolve;
    img.src = src;
  });
  function filesToWaitFor() {
    const opening = $$("#home img").map((img) => img.getAttribute("src"));
    const shelf = products.flatMap((p) => {
      const files = [`${p.key}-front`];
      if (p.key !== "mixed") files.push(`${p.key}-side`);
      if (p.sizes.some((s) => s.pack === "carton" && s.stock)) files.push(`${p.key}-100`);
      return files.map((f) => asset(`assets/img/packs/${f}.webp`));
    });
    return [.../* @__PURE__ */ new Set([...opening, ...shelf])];
  }
  async function loadEverything() {
    var _a;
    const jobs = [
      ...filesToWaitFor().map(loadImage),
      (_a = document.fonts) == null ? void 0 : _a.ready,
      document.readyState === "complete" || new Promise((r) => addEventListener("load", r, { once: true }))
    ];
    const started = performance.now();
    let done = 0;
    let shown = 0;
    let finished = false;
    jobs.forEach((job) => Promise.resolve(job).then(() => done += 1));
    const drawn = new Promise((resolve) => {
      const step = () => {
        const elapsed = performance.now() - started;
        const real = finished ? 1 : Math.min(done / jobs.length, elapsed / MIN_MS);
        shown += (real - shown) * 0.12;
        if (real === 1 && shown > 0.985) shown = 1;
        fill.style.setProperty("--level", shown.toFixed(3));
        screen.setAttribute("aria-valuenow", Math.round(shown * 100));
        if (shown === 1) resolve();
        else requestAnimationFrame(step);
      };
      step();
    });
    await Promise.race([Promise.all(jobs), wait(MAX_MS)]);
    finished = true;
    await Promise.race([drawn, wait(MIN_MS + 1500)]);
  }
  async function hideLoader() {
    screen.classList.add("done");
    document.documentElement.classList.remove("loading");
    if (!calm) await wait(260);
    setTimeout(() => screen.remove(), 1200);
  }

  // src/bag.js
  var STORAGE_KEY = "pinakin-bag-v1";
  var MAX_QUANTITY = 20;
  var items = load();
  function read() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return saved;
    } catch {
    }
    return window.name.startsWith(STORAGE_KEY) ? window.name.slice(STORAGE_KEY.length) : null;
  }
  function load() {
    try {
      const saved = JSON.parse(read());
      if (!Array.isArray(saved)) return [];
      return saved.filter((i) => {
        var _a;
        return ((_a = findByVariant(i.id)) == null ? void 0 : _a.size.stock) && i.q > 0;
      }).map((i) => ({ id: i.id, q: clamp(1, Math.floor(i.q), MAX_QUANTITY) }));
    } catch {
      return [];
    }
  }
  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
    }
    window.name = STORAGE_KEY + JSON.stringify(items);
    showCount();
  }
  function showCount() {
    const count = items.reduce((sum, i) => sum + i.q, 0);
    $$("[data-count]").forEach((badge) => {
      badge.textContent = count;
      badge.hidden = count === 0;
    });
  }
  function addToBag(id, quantity, { atLeast = false } = {}) {
    const existing = items.find((i) => i.id === id);
    if (existing)
      existing.q = atLeast ? Math.max(existing.q, quantity) : Math.min(MAX_QUANTITY, existing.q + quantity);
    else items.push({ id, q: Math.min(MAX_QUANTITY, quantity) });
    save();
  }

  // src/orders.js
  var whatsappUrl = (message) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;

  // src/sizes.js
  function sizeButtons(product, selected) {
    if (isSingleSize(product)) {
      return `<div class="sizes"><span class="one">${product.sizes[0].grams}<small>One size</small></span></div>`;
    }
    const buttons = product.sizes.map(
      (size2, i) => `<button type="button" data-size="${i}" aria-pressed="${selected === i}">${size2.grams}<small>${rupees(size2.price)}</small></button>`
    );
    return `<div class="sizes" role="group" aria-label="Size">${buttons.join("")}</div>
    <p class="warn" role="alert"></p>`;
  }
  function askForSize(container) {
    container.classList.remove("need");
    void container.offsetWidth;
    container.classList.add("need");
    container.querySelector(".warn").textContent = "Pick your size first";
  }

  // src/buybox.js
  var PAY_NOTE = "UPI, card or cash on delivery";
  var soldOutLink = (product, className = "btn ask") => `<a class="${className}" href="${esc(whatsappUrl(`Hello Pinakin, please tell me when ${product.name} is back in stock.`))}" target="_blank" rel="noopener">${icon("chat")}Tell me when it\u2019s back</a>`;
  function totalHtml(product, size2, quantity) {
    if (!size2)
      return `<b>${rupees(product.sizes[0].price)}</b><span class="note">for ${product.sizes[0].grams}</span>`;
    const old = size2.was ? `<s>${rupees(size2.was * quantity)}</s>` : "";
    const saving = size2.was ? `<em>You save ${rupees((size2.was - size2.price) * quantity)}</em>` : "";
    return `<b>${old}${rupees(size2.price * quantity)}</b>${saving}`;
  }
  function mountBuyBox(root, { product, selected = null, onSize = () => {
  }, onAdded = () => {
  } }) {
    if (!inStock(product)) {
      const [size3] = product.sizes;
      root.innerHTML = `<div class="buybox"><div class="row"><span class="soldtag">Sold out</span><div class="tot"><b>${rupees(size3.price)}</b><span class="note">for ${size3.grams}</span></div></div>${soldOutLink(product, "btn dark wide")}</div>`;
      return { buy() {
      }, add() {
      }, price: () => size3.price };
    }
    const state = { selected: isSingleSize(product) ? 0 : selected, quantity: 1 };
    const size2 = () => product.sizes[state.selected];
    root.innerHTML = `<div class="buybox">
    <div class="pick">${sizeButtons(product, state.selected)}</div>
    <div class="row">
      <div class="step">
        <button type="button" data-step="-1" aria-label="One less">\u2212</button>
        <b aria-live="polite">1</b>
        <button type="button" data-step="1" aria-label="One more">+</button>
      </div>
      <div class="tot"></div>
    </div>
    <button class="btn amber big" type="button" data-now>Buy now<small>${PAY_NOTE}</small></button>
    <button class="btn line add" type="button" data-add>${icon("bag")}Add to bag</button>
    <p class="note">Delivery is ${rupees(site.delivery)} per order.</p>
  </div>`;
    const pick = $(".pick", root);
    function update() {
      $$("[data-size]", root).forEach((b, i) => b.setAttribute("aria-pressed", i === state.selected));
      $(".step b", root).textContent = state.quantity;
      $('[data-step="-1"]', root).disabled = state.quantity === 1;
      $('[data-step="1"]', root).disabled = state.quantity === MAX_QUANTITY;
      $(".tot", root).innerHTML = totalHtml(product, size2(), state.quantity);
    }
    function ready() {
      if (state.selected !== null) return true;
      askForSize(pick);
      pick.scrollIntoView({ block: "center", behavior: "smooth" });
      return false;
    }
    function add() {
      if (!ready()) return;
      addToBag(size2().id, state.quantity);
      toast("Added to your bag", { label: "View bag", href: "bag.html" });
      onAdded();
    }
    function buy() {
      if (!ready()) return;
      addToBag(size2().id, state.quantity, { atLeast: true });
      location.href = "checkout.html";
    }
    root.addEventListener("click", (e) => {
      const sizeButton = e.target.closest("[data-size]");
      const stepButton = e.target.closest("[data-step]");
      if (sizeButton) {
        state.selected = Number(sizeButton.dataset.size);
        pick.classList.remove("need");
        $(".warn", root).textContent = "";
        update();
        onSize(size2());
      } else if (stepButton) {
        state.quantity = clamp(1, state.quantity + Number(stepButton.dataset.step), MAX_QUANTITY);
        update();
      } else if (e.target.closest("[data-now]")) buy();
      else if (e.target.closest("[data-add]")) add();
    });
    update();
    if (selected !== null) onSize(size2());
    return { buy, add };
  }

  // src/gallery.js
  var photo = (file, alt, lazy) => `<img src="${asset(`assets/img/gallery/${file}.webp`)}" alt="${esc(alt)}" width="1000" height="1000" ${lazy ? 'loading="lazy"' : ""} decoding="async" draggable="false">`;
  function galleryHtml(product, { compact = false } = {}) {
    const total = product.photos.length + 1;
    const slides = product.photos.map(
      ([file, alt], i) => `<div class="slide" role="group" aria-label="Photo ${i + 2} of ${total}">${photo(file, alt, i > 0)}</div>`
    );
    const thumbs = product.photos.map(
      ([file], i) => `<button type="button" data-slide="${i + 1}" aria-label="Photo ${i + 2}">${photo(file, "", true)}</button>`
    );
    return `<div class="gal ${compact ? "compact" : ""}">
    <div class="track-wrap">
      <div class="gtrack" tabindex="0" role="region" aria-label="Photos of ${esc(product.name)}">
        <div class="slide three" role="group" aria-label="3D pack, 1 of ${total}">
          <div class="scene as-box">${packHtml(product.key)}</div>
          ${product.sizes.some((s) => s.pack === "carton") ? `<div class="scene as-carton off">${packImage(`${product.key}-100`, 'class="carton"')}</div>` : ""}
          <button class="spin-btn" type="button">${icon("turn")}Spin</button>
        </div>
        ${slides.join("")}
      </div>
      <button class="garr prev" type="button" aria-label="Previous photo">${icon("left")}</button>
      <button class="garr next" type="button" aria-label="Next photo">${icon("right")}</button>
      <span class="gcount" aria-hidden="true">1 / ${total}</span>
    </div>
    <div class="thumbs">
      <button type="button" data-slide="0" aria-label="3D pack">${packImage(product.key === "mixed" ? "mixed-front" : `${product.key}-front`)}</button>${thumbs.join("")}
    </div>
  </div>`;
  }
  function startGallery(root) {
    const track = $(".gtrack", root);
    const slides = $$(".slide", track);
    const thumbs = $$("[data-slide]", root);
    const counter2 = $(".gcount", root);
    const [previous2, next2] = $$(".garr", root);
    const pack2 = $(".box3d", track);
    const boxScene = $(".as-box", track);
    const cartonScene = $(".as-carton", track);
    let current = 0;
    let spin = 0;
    let spinTo = 0;
    const offsetOf = (i) => slides[i].offsetLeft - (track.clientWidth - slides[i].offsetWidth) / 2;
    function goTo(i) {
      const target = clamp(0, i, slides.length - 1);
      track.scrollTo({ left: offsetOf(target), behavior: calm ? "auto" : "smooth" });
    }
    function follow() {
      const middle = track.scrollLeft + track.clientWidth / 2;
      let nearest = 0;
      slides.forEach((s, i) => {
        if (Math.abs(s.offsetLeft + s.offsetWidth / 2 - middle) < Math.abs(slides[nearest].offsetLeft + slides[nearest].offsetWidth / 2 - middle))
          nearest = i;
      });
      if (nearest === current && counter2.dataset.ready) return;
      counter2.dataset.ready = 1;
      current = nearest;
      counter2.textContent = `${current + 1} / ${slides.length}`;
      previous2.disabled = current === 0;
      next2.disabled = current === slides.length - 1;
      thumbs.forEach((t, i) => {
        t.classList.toggle("on", i === current);
        if (i === current) t.setAttribute("aria-current", "true");
        else t.removeAttribute("aria-current");
      });
      const strip = thumbs[current].parentElement;
      strip.scrollTo({
        left: thumbs[current].offsetLeft - strip.clientWidth / 2 + thumbs[current].offsetWidth / 2,
        behavior: calm ? "auto" : "smooth"
      });
    }
    function draw3(time) {
      if (!track.isConnected) return;
      const away = track.scrollLeft / track.clientWidth;
      if (away < 1.1) {
        spin += (spinTo - spin) * 0.07;
        const sway = calm ? 0 : Math.sin(time / 1500) * 10;
        turnPack(pack2, REST + sway + spin - away * 110, -6);
      }
      if (!calm) requestAnimationFrame(draw3);
    }
    draw3(0);
    if (calm) track.addEventListener("scroll", () => draw3(0), { passive: true });
    track.addEventListener("scroll", perFrame(follow), { passive: true });
    track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") goTo(current + 1);
      else if (e.key === "ArrowLeft") goTo(current - 1);
      else return;
      e.preventDefault();
    });
    previous2.addEventListener("click", () => goTo(current - 1));
    next2.addEventListener("click", () => goTo(current + 1));
    thumbs.forEach((t) => t.addEventListener("click", () => goTo(Number(t.dataset.slide))));
    $(".spin-btn", track).addEventListener("click", () => {
      boxScene.classList.remove("off");
      cartonScene == null ? void 0 : cartonScene.classList.add("off");
      spinTo -= 360;
      if (calm) {
        spin = spinTo += 180;
        draw3(0);
      }
    });
    let dragX2 = null;
    slides[0].addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && !e.target.closest("button")) dragX2 = e.clientX;
    });
    slides[0].addEventListener("pointermove", (e) => {
      if (dragX2 === null) return;
      spinTo += (e.clientX - dragX2) * 0.8;
      spin = spinTo;
      dragX2 = e.clientX;
      if (calm) draw3(0);
    });
    for (const end of ["pointerup", "pointerleave", "pointercancel"])
      slides[0].addEventListener(end, () => dragX2 = null);
    follow();
    return {
      /** Show the pack that belongs to the chosen size. */
      showSize(size2) {
        const carton = (size2 == null ? void 0 : size2.pack) === "carton";
        boxScene.classList.toggle("off", carton);
        cartonScene == null ? void 0 : cartonScene.classList.toggle("off", !carton);
        if (size2) goTo(0);
      }
    };
  }

  // src/sheets.js
  var sheet = null;
  function create() {
    sheet = document.createElement("dialog");
    sheet.className = "sheet";
    sheet.id = "sheet";
    sheet.setAttribute("aria-labelledby", "shName");
    sheet.innerHTML = '<div class="body"></div>';
    document.body.append(sheet);
    sheet.addEventListener("close", () => {
      document.documentElement.classList.remove("lock");
      $(".body", sheet).innerHTML = "";
    });
    sheet.addEventListener("click", (e) => {
      if (e.target === sheet || e.target.closest(".x")) sheet.close();
    });
  }
  function openOrder(key, selected = null) {
    const product = findProduct(key);
    if (!product || !inStock(product)) return;
    if (!sheet) create();
    const body = $(".body", sheet);
    body.innerHTML = `<button class="x" type="button" aria-label="Close">${icon("x")}</button>
    ${galleryHtml(product, { compact: true })}
    <h3 id="shName">${esc(product.name)}</h3>
    <div class="buy-here"></div>
    <a class="full" href="${product.url}.html">See full details</a>`;
    sheet.showModal();
    document.documentElement.classList.add("lock");
    body.scrollTop = 0;
    const gallery = startGallery(body);
    mountBuyBox($(".buy-here", body), {
      product,
      selected,
      onSize: gallery.showSize,
      onAdded: () => sheet.close()
    });
  }

  // src/shelf.js
  var CATEGORIES = { all: "All", dry: "Dry fruits", spice: "Spices", sale: "Price drops" };
  var CARD_GAP = 14;
  var rail = $("#rail");
  var chips = $("#chips");
  var counter = $("#count");
  var progress = $("#bar");
  var previous = $('[data-go="-1"]');
  var next = $('[data-go="1"]');
  var picked = {};
  var cards = [];
  var layout = { step: 1, end: 0, visible: 1 };
  function priceHtml(product, selected) {
    const size2 = product.sizes[selected != null ? selected : 0];
    const chosen = selected !== null || isSingleSize(product);
    const old = size2.was && chosen ? `<s>${rupees(size2.was)}</s>` : "";
    return `${rupees(size2.price)}${old}<small>for ${size2.grams}</small>`;
  }
  function badgeText(product) {
    if (!inStock(product)) return "Sold out";
    const size2 = reducedSize(product);
    if (!size2) return "";
    const saving = `Save ${rupees(size2.was - size2.price)}`;
    return isSingleSize(product) ? saving : `${saving}<small>on ${size2.grams}</small>`;
  }
  function buyArea(product, selected) {
    if (inStock(product)) {
      return `${sizeButtons(product, selected)}
      <button class="btn amber" type="button" data-buy="${product.key}" aria-label="Buy now: ${esc(product.name)}">Buy now</button>`;
    }
    return soldOutLink(product);
  }
  function cardHtml(product) {
    var _a;
    const selected = (_a = picked[product.key]) != null ? _a : null;
    const badge = badgeText(product);
    const hasCarton = product.sizes.some((s) => s.pack === "carton") && inStock(product);
    const cartonOn = selected !== null && product.sizes[selected].pack === "carton";
    const carton = hasCarton ? `<div class="scene as-carton ${cartonOn ? "" : "off"}">${packImage(`${product.key}-100`, 'class="carton" loading="lazy"')}</div>` : "";
    return `<article class="card ${inStock(product) ? "" : "sold"}" data-key="${product.key}">
    <a class="viz" href="${product.url}.html" tabindex="-1" aria-hidden="true" style="--wave-line:${product.colour}">
      ${badge ? `<span class="tag glass">${badge}</span>` : ""}
      <div class="scene as-box ${cartonOn ? "off" : ""}">${packHtml(product.key, { lazy: true })}</div>
      ${carton}
      <svg class="wave" viewBox="0 0 1000 132" preserveAspectRatio="none" aria-hidden="true"><use href="#wave"/></svg>
    </a>
    <div class="info2">
      <h3><a href="${product.url}.html">${esc(product.name)}</a></h3>
      <p>${esc(product.line)}</p>
      <div class="pr">${priceHtml(product, selected)}</div>
      ${buyArea(product, selected)}
    </div>
  </article>`;
  }
  function showCategory(category) {
    $$("button", chips).forEach(
      (chip) => chip.setAttribute("aria-pressed", chip.dataset.category === category)
    );
    rail.innerHTML = products.filter((p) => inCategory(p, category)).map(cardHtml).join("");
    cards = $$(".card", rail);
    rail.scrollLeft = 0;
    measure2();
  }
  function measure2() {
    if (!cards.length) return;
    const step = cards[0].offsetWidth + CARD_GAP;
    layout = {
      step,
      end: rail.scrollWidth - rail.clientWidth,
      visible: Math.max(1, Math.floor((rail.clientWidth - cards[0].offsetLeft) / step))
    };
    followSwipe();
  }
  function followSwipe() {
    const { step, end, visible } = layout;
    const x = rail.scrollLeft;
    const between = Math.sin(x / step % 1 * Math.PI);
    cards.forEach((card, i) => {
      const place = i - x / step;
      if (place < -1.6 || place > visible + 2) return;
      const outside = place < 0 ? place : Math.max(0, place - (visible - 1));
      const sway = visible > 1 && !outside ? between * 46 : 0;
      turnPack($(".box3d", card), calm ? REST : REST - clamp(-1.4, outside, 2) * 78 - sway);
    });
    const current = end > 4 && x >= end - 4 ? cards.length : Math.round(x / step) + 1;
    counter.textContent = `${current} / ${cards.length}`;
    progress.style.transform = `scaleX(${current / cards.length})`;
    previous.disabled = x < 4;
    next.disabled = x >= end - 4;
  }
  var slide = (direction) => rail.scrollBy({ left: direction * layout.step, behavior: calm ? "auto" : "smooth" });
  function sizeFromCard(card) {
    var _a;
    const product = findProduct(card.dataset.key);
    const selected = (_a = picked[product.key]) != null ? _a : null;
    if (selected === null && !isSingleSize(product)) {
      askForSize(card);
      return false;
    }
    return selected;
  }
  function pickSize(button) {
    var _a;
    const card = button.closest(".card");
    const product = findProduct(card.dataset.key);
    const selected = Number(button.dataset.size);
    const cartonOn = product.sizes[selected].pack === "carton";
    picked[product.key] = selected;
    card.classList.remove("need");
    $(".warn", card).textContent = "";
    $$("[data-size]", card).forEach((b, i) => b.setAttribute("aria-pressed", i === selected));
    $(".pr", card).innerHTML = priceHtml(product, selected);
    $(".as-box", card).classList.toggle("off", cartonOn);
    (_a = $(".as-carton", card)) == null ? void 0 : _a.classList.toggle("off", !cartonOn);
  }
  function startShelf() {
    chips.innerHTML = Object.entries(CATEGORIES).map(
      ([key, label]) => `<button type="button" data-category="${key}" aria-pressed="false">${label}</button>`
    ).join("");
    showCategory("all");
    rail.addEventListener("scroll", perFrame(followSwipe), { passive: true });
    addEventListener("resize", perFrame(measure2));
    previous.addEventListener("click", () => slide(-1));
    next.addEventListener("click", () => slide(1));
    rail.addEventListener("keydown", (e) => {
      if (e.target !== rail || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
      e.preventDefault();
      slide(e.key === "ArrowLeft" ? -1 : 1);
    });
    rail.addEventListener("click", (e) => {
      const button = e.target.closest("[data-size]");
      if (button) pickSize(button);
    });
  }

  // src/showcase.js
  var SHOWN = ["cashew", "almond", "chilli"];
  var RAIN = [
    ["cashew3", 8, 1.3, 88],
    ["almond2", 82, 0.9, 64],
    ["walnut2", 68, 1.6, 104],
    ["cashew1", 22, 0.7, 52],
    ["almond3", 92, 1.4, 84],
    ["raisin1", 4, 0.8, 46],
    ["cashew4", 50, 0.6, 44],
    ["walnut1", 34, 1.15, 74]
  ];
  var LINES = [
    [0.4, "Look through the window. That\u2019s what you get."],
    [0.7, "Turn it over. Every detail is printed."],
    [Infinity, "Like it? Take it home."]
  ];
  var section2 = $("#show");
  var caption = $("#say");
  var easeOut = (x) => 1 - (1 - x) ** 3;
  var packs = [];
  var names = [];
  var rain = [];
  var screen2 = { width: 0, height: 0 };
  var activeIndex = -1;
  var activeLine = "";
  function build() {
    $(".boxes", section2).innerHTML = SHOWN.map((key) => packHtml(key, { lazy: true })).join("");
    $(".names", section2).innerHTML = SHOWN.map((key) => `<span>${findProduct(key).short}</span>`).join("");
    packs = $$(".box3d", section2);
    names = $$(".names span", section2).map((el) => ({ el, width: 0 }));
    rain = RAIN.map(([name, left, speed, size2], i) => {
      const el = nut(name, `${size2}px`, `left:${left}%;top:0`);
      el.loading = "lazy";
      $(".rain", section2).append(el);
      return { el, speed, offset: i * 0.29, angle: i * 50 };
    });
  }
  function measure3() {
    screen2 = { width: innerWidth, height: innerHeight };
    names.forEach((n) => n.width = n.el.offsetWidth);
  }
  function drawPack(pack2, i, local) {
    const last = i === SHOWN.length - 1;
    const visible = local > -0.13 && (local < 1.02 || last);
    pack2.style.visibility = visible ? "" : "hidden";
    if (!visible) return;
    const arrived = i === 0 ? 1 : easeOut(clamp(0, (local + 0.13) / 0.3, 1));
    const left = last ? 0 : clamp(0, (local - 0.84) / 0.16, 1) ** 2;
    const round = clamp(0, (local - 0.16) / 0.68, 1);
    const y = (1 - arrived - left) * screen2.height * 1.05;
    const scale = 1 + 0.14 * Math.sin(round * Math.PI);
    turnPack(
      pack2,
      REST - 360 * round - (1 - arrived) * 200 - left * 120,
      -7,
      `translateY(${y.toFixed(1)}px) scale(${scale.toFixed(3)})`
    );
  }
  function drawName({ el, width }, local) {
    const t = clamp(-0.2, local, 1.2);
    el.style.visibility = t > -0.2 && t < 1.15 ? "" : "hidden";
    el.style.transform = `translate(${(screen2.width * 0.9 - t * (width + screen2.width * 0.75)).toFixed(1)}px,-50%)`;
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
    const [size2] = product.sizes;
    $("#sname").textContent = product.name;
    $("#sprice").textContent = `${rupees(size2.price)} for ${size2.grams}`;
    $("#sbtn").dataset.buy = product.key;
  }
  function draw2(progress2) {
    const at = progress2 * SHOWN.length;
    const index = Math.min(SHOWN.length - 1, Math.floor(at));
    packs.forEach((pack2, i) => drawPack(pack2, i, at - i));
    names.forEach((name, i) => drawName(name, at - i));
    for (const r of rain) {
      const fall = (progress2 * r.speed * 1.7 + r.offset) % 1;
      r.el.style.transform = `translate3d(0,${(fall * (screen2.height + 260) - 130).toFixed(1)}px,0) rotate(${(progress2 * 900 * r.speed + r.angle).toFixed(1)}deg)`;
    }
    say(LINES.find(([until]) => at - index < until)[1]);
    offer(index);
  }
  function startShowcase() {
    var _a;
    build();
    measure3();
    draw2(0);
    (_a = document.fonts) == null ? void 0 : _a.ready.then(measure3);
    if (calm) return;
    const state = { progress: 0 };
    gsap.to(state, {
      progress: 1,
      ease: "none",
      onUpdate: () => draw2(state.progress),
      scrollTrigger: {
        trigger: section2,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.4,
        onRefresh: measure3
      }
    });
  }

  // src/site.js
  function startAnnouncement() {
    const bar = $("#ann");
    if (!bar) return;
    const { code, text, product: key } = site.offer;
    if (code) {
      bar.innerHTML = `${esc(text)} <u>Copy ${esc(code)}</u>`;
      bar.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(code);
          toast(`Code copied: ${code}`);
        } catch {
          toast(`Your code: ${code}`);
        }
      });
      return;
    }
    const product = findProduct(key);
    const size2 = product && reducedSize(product);
    if (!size2) {
      bar.hidden = true;
      return;
    }
    bar.innerHTML = `${product.short} ${size2.grams} is now ${rupees(size2.price)}, was ${rupees(size2.was)} <u>Buy</u>`;
    bar.addEventListener("click", () => location.href = `${product.url}.html`);
  }
  function startHeader() {
    const head = $("#head");
    let lastY = scrollY;
    addEventListener(
      "scroll",
      perFrame(() => {
        if (Math.abs(scrollY - lastY) < 7) return;
        head.classList.toggle("slim", scrollY > lastY && scrollY > 160);
        lastY = scrollY;
      }),
      { passive: true }
    );
  }
  function fillLinks() {
    $$("[data-loop]").forEach((track) => {
      const words = track.dataset.loop.split("|").map((w) => `<span>${esc(w)}</span>`).join("");
      track.innerHTML = calm ? words : words.repeat(4);
    });
    $$("[data-wa]").forEach((a) => a.href = whatsappUrl(a.dataset.wa));
    $$("[data-phone]").forEach((a) => {
      const number = site.phones[a.dataset.phone];
      a.href = `tel:+91${number}`;
      $("span", a).textContent = `${number.slice(0, 5)} ${number.slice(5)}`;
    });
  }
  function watchInput() {
    const root = document.documentElement;
    addEventListener("pointerdown", () => root.classList.add("tap"), { passive: true });
    addEventListener("keydown", () => root.classList.remove("tap"));
  }
  function startSite() {
    startAnnouncement();
    startHeader();
    fillLinks();
    watchInput();
    showCount();
    addEventListener("pageshow", (e) => e.persisted && location.reload());
  }
  function addSearchData(data) {
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = JSON.stringify({ "@context": "https://schema.org", ...data });
    document.head.append(script);
  }

  // src/entry/home.js
  var BEST_PHOTOS = {
    walnut: ["walnuts", "Walnut kernels and whole walnuts on a wooden board"],
    cashew: ["nuts-dark", "Cashews, almonds, walnuts and raisins"],
    almond: ["almonds", "Almonds spilling from a wooden bowl"]
  };
  function showBestSellers() {
    $("#bestGrid").innerHTML = products.filter((p) => p.best).map((p) => {
      const [photo2, alt] = BEST_PHOTOS[p.key];
      const [size2] = p.sizes;
      return `<article class="bs">
        <a href="${p.url}.html" tabindex="-1" aria-hidden="true"><img class="bg" src="${asset(`assets/img/photo/${photo2}.webp`)}" alt="${alt}" width="1000" height="1000" loading="lazy" decoding="async"></a>
        <div class="ps glass"><b>${rupees(size2.price)}</b>for ${size2.grams}</div>
        <div class="lo">
          <h3><a href="${p.url}.html">${esc(p.name)}</a></h3>
          <button class="btn amber" type="button" data-buy="${p.key}" aria-label="Buy now: ${esc(p.name)}">Buy now</button>
        </div>
      </article>`;
    }).join("");
  }
  function startTaps() {
    document.addEventListener("click", (e) => {
      const buy = e.target.closest("[data-buy]");
      const category = e.target.closest("[data-category]");
      if (buy) {
        const card = buy.closest(".card");
        const selected = card ? sizeFromCard(card) : null;
        if (selected !== false) openOrder(buy.dataset.buy, selected);
      } else if (category) showCategory(category.dataset.category);
    });
  }
  function startParallax() {
    if (calm) return;
    const drift = (target, trigger, from, to) => gsap.fromTo(target, from, { ...to, ease: "none", scrollTrigger: { trigger, scrub: true } });
    drift(".spice .ph", ".spice", { yPercent: -7 }, { yPercent: 7 });
    drift(".bowl img", ".proc", { y: 60, rotate: -7 }, { y: -40, rotate: 5 });
    drift(".o3", ".help", { y: 120 }, { y: -140 });
    $$(".bs").forEach((card) => drift($(".bg", card), card, { yPercent: -7 }, { yPercent: 7 }));
  }
  if (!calm) {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
  }
  startSite();
  showBestSellers();
  startShelf();
  startTaps();
  startHero();
  startShowcase();
  startParallax();
  addSearchData({
    "@type": "Store",
    name: site.name,
    url: site.store,
    email: site.email,
    telephone: site.phones.map((n) => `+91${n}`),
    address: {
      "@type": "PostalAddress",
      streetAddress: "Shop LG-14, Orbit Mall 305-306, PU-4, Scheme No. 54, Vijay Nagar",
      addressLocality: "Indore",
      addressRegion: "Madhya Pradesh",
      postalCode: "452010",
      addressCountry: "IN"
    },
    makesOffer: products.flatMap(
      (p) => p.sizes.map((s) => ({
        "@type": "Offer",
        price: s.price,
        priceCurrency: "INR",
        availability: `https://schema.org/${s.stock ? "InStock" : "OutOfStock"}`,
        url: `${site.store}/products/${p.url}?variant=${s.id}`,
        itemOffered: { "@type": "Product", name: `${p.name}, ${s.grams}` }
      }))
    )
  });
  window.PINAKIN.started = true;
  loadEverything().then(hideLoader).then(() => {
    playHero();
    if (!calm) ScrollTrigger.refresh();
  });
})();

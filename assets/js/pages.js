(() => {
  // src/catalogue.js
  var { products, site } = window.PINAKIN;
  var findProduct = (key) => products.find((p) => p.key === key);
  var inStock = (product) => product.sizes.some((s) => s.stock);
  var isSingleSize = (product) => product.sizes.length === 1;
  var reducedSize = (product) => product.sizes.find((s) => s.was && s.stock);
  function findByVariant(id) {
    for (const product of products) {
      const size = product.sizes.find((s) => s.id === id);
      if (size) return { product, size };
    }
    return null;
  }
  function packPhoto(product, size) {
    if (size.pack === "carton") return `${product.key}-100`;
    return `${product.key}-front`;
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
    var _a2;
    return ((_a2 = window.PINAKIN_ASSETS) == null ? void 0 : _a2[path]) || path;
  };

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
        var _a2;
        return ((_a2 = findByVariant(i.id)) == null ? void 0 : _a2.size.stock) && i.q > 0;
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
  function setQuantity(id, quantity) {
    items = items.map((i) => i.id === id ? { id, q: Math.min(MAX_QUANTITY, quantity) } : i).filter((i) => i.q > 0);
    save();
  }
  function emptyBag() {
    items = [];
    save();
  }
  var bagLines = () => items.map(({ id, q }) => {
    const { product, size } = findByVariant(id);
    return { id, name: product.name, grams: size.grams, price: size.price, quantity: q, product, size };
  });

  // src/orders.js
  var orderTotal = (lines) => lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
  function checkoutUrl(lines, to) {
    const url = `${site.store}/cart/${lines.map((l) => `${l.id}:${l.quantity}`).join(",")}`;
    if (!to) return url;
    const address = {
      first_name: to.first,
      last_name: to.last,
      address1: to.address,
      address2: to.area,
      city: to.city,
      province: to.state,
      zip: to.pin,
      country: "IN",
      phone: `+91${to.phone}`
    };
    const query = Object.entries(address).filter(([, value]) => value).map(([key, value]) => `checkout[shipping_address][${key}]=${encodeURIComponent(value)}`);
    if (to.email) query.push(`checkout[email]=${encodeURIComponent(to.email)}`);
    return `${url}?${query.join("&")}`;
  }
  var whatsappUrl = (message) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
  var addressText = (to, stateName) => [`${to.first} ${to.last}`, to.address, to.area, `${to.city}, ${stateName} ${to.pin}`].filter(Boolean);
  function orderMessage(lines, to, stateName) {
    const items2 = lines.map(
      (l, i) => `${i + 1}. ${l.name}
   Size: ${l.grams}
   Quantity: ${l.quantity}
   Price: ${rupees(l.price * l.quantity)}`
    );
    const subtotal = orderTotal(lines);
    return [
      "Hello Pinakin, I want to order:",
      items2.join("\n"),
      `Items: ${rupees(subtotal)}
Delivery: ${rupees(site.delivery)}
Total: ${rupees(subtotal + site.delivery)}`,
      `Send to:
${addressText(to, stateName).join("\n")}
Mobile: ${to.phone}`
    ].join("\n\n");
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
        base: `rotateX(-90deg) translateZ(${h / 2 - 0.5}px) scaleY(1.02)`
      }
    };
    sizes.set(box, size);
    return size;
  }
  function turnPack(box, turn, tilt = -6, move = "") {
    if (!box) return;
    if (move) box.style.transform = move;
    const size = sizeOf(box);
    if (!size) return;
    const pouch = box.classList.contains("pouch");
    const cosTurn = Math.cos(turn * RADIANS);
    const sinTurn = Math.sin(turn * RADIANS);
    const cosTilt = Math.cos(tilt * RADIANS);
    const sinTilt = Math.sin(tilt * RADIANS);
    const facing = {
      front: [cosTurn * cosTilt, size.depth],
      back: [-cosTurn * cosTilt, size.depth],
      right: [-sinTurn * cosTilt, size.side],
      left: [sinTurn * cosTilt, size.side],
      lid: [-sinTilt, size.height],
      base: [sinTilt, size.height]
    };
    const turned = `perspective(${VIEW}px) rotateX(${tilt.toFixed(2)}deg) rotateY(${turn.toFixed(2)}deg)`;
    for (const side of box.children) {
      const name = side.className;
      const [towards, distance] = facing[name];
      const visible = towards * VIEW > distance;
      side.style.visibility = visible ? "" : "hidden";
      if (!visible) continue;
      side.style.transform = `${turned} ${size.place[name]}`;
      const angle = FACE_ANGLE[name];
      if (angle === void 0 || pouch) continue;
      const light = Math.cos((angle + turn + 14) * RADIANS);
      side.style.setProperty("--shade", clamp(0, 0.5 - 0.52 * light, 0.62).toFixed(3));
    }
  }

  // src/bagpage.js
  var row = (l) => `<li>
  <a class="bpic" href="${l.product.url}.html" tabindex="-1" aria-hidden="true">${packImage(packPhoto(l.product, l.size))}</a>
  <div class="binfo">
    <a href="${l.product.url}.html"><b>${esc(l.name)}</b></a>
    <span>${l.grams}, ${rupees(l.price)} each</span>
    <div class="step">
      <button type="button" data-id="${l.id}" data-to="${l.quantity - 1}" aria-label="One less ${esc(l.name)}">\u2212</button>
      <b>${l.quantity}</b>
      <button type="button" data-id="${l.id}" data-to="${l.quantity + 1}" aria-label="One more ${esc(l.name)}" ${l.quantity === MAX_QUANTITY ? "disabled" : ""}>+</button>
    </div>
  </div>
  <div class="bend">
    <b>${rupees(l.price * l.quantity)}</b>
    <button class="rm" type="button" data-id="${l.id}" data-to="0" aria-label="Remove ${esc(l.name)}">${icon("bin")}</button>
  </div>
</li>`;
  var totalsHtml = (lines) => {
    const subtotal = orderTotal(lines);
    return `<dl class="totals">
    <div><dt>Items</dt><dd>${rupees(subtotal)}</dd></div>
    <div><dt>Delivery</dt><dd>${rupees(site.delivery)}</dd></div>
    <div class="grand"><dt>Total</dt><dd>${rupees(subtotal + site.delivery)}</dd></div>
  </dl>`;
  };
  function startBagPage() {
    const body = $("#bagBody");
    function draw() {
      const lines = bagLines();
      if (!lines.length) {
        body.innerHTML = `<div class="empty-page"><img src="${asset("assets/img/nuts/almond2.webp")}" alt="" width="150" height="240"><p>Your bag is empty. Let\u2019s fix that.</p><a class="btn amber" href="shop.html">See all products</a></div>`;
        return;
      }
      body.innerHTML = `<div class="cols2">
      <ul class="blist">${lines.map(row).join("")}</ul>
      <aside class="sum" aria-label="Total">
        ${totalsHtml(lines)}
        <a class="btn amber big wide" href="checkout.html">Go to checkout<small>UPI, card or cash on delivery</small></a>
        <a class="btn soft wide" href="shop.html">Keep shopping</a>
      </aside>
    </div>`;
    }
    body.addEventListener("click", (e) => {
      var _a2;
      const change = e.target.closest("[data-to]");
      if (!change) return;
      const { id, to } = change.dataset;
      const step = change.closest(".step") ? change === change.parentElement.firstElementChild ? "first" : "last" : null;
      setQuantity(Number(id), Number(to));
      draw();
      if (step) (_a2 = $(`.step button[data-id="${id}"]:${step}-child`, body)) == null ? void 0 : _a2.focus({ preventScroll: true });
    });
    draw();
  }

  // src/states.js
  var STATES = {
    AN: "Andaman and Nicobar Islands",
    AP: "Andhra Pradesh",
    AR: "Arunachal Pradesh",
    AS: "Assam",
    BR: "Bihar",
    CH: "Chandigarh",
    CG: "Chhattisgarh",
    DN: "Dadra and Nagar Haveli",
    DD: "Daman and Diu",
    DL: "Delhi",
    GA: "Goa",
    GJ: "Gujarat",
    HR: "Haryana",
    HP: "Himachal Pradesh",
    JK: "Jammu and Kashmir",
    JH: "Jharkhand",
    KA: "Karnataka",
    KL: "Kerala",
    LA: "Ladakh",
    LD: "Lakshadweep",
    MP: "Madhya Pradesh",
    MH: "Maharashtra",
    MN: "Manipur",
    ML: "Meghalaya",
    MZ: "Mizoram",
    NL: "Nagaland",
    OR: "Odisha",
    PY: "Puducherry",
    PB: "Punjab",
    RJ: "Rajasthan",
    SK: "Sikkim",
    TN: "Tamil Nadu",
    TS: "Telangana",
    TR: "Tripura",
    UP: "Uttar Pradesh",
    UK: "Uttarakhand",
    WB: "West Bengal"
  };
  var BY_THREE = {
    160: "CH",
    194: "LA",
    244: "",
    246: "",
    247: "",
    248: "UK",
    249: "UK",
    262: "",
    263: "UK",
    362: "",
    396: "",
    403: "GA",
    533: "",
    605: "",
    607: "",
    609: "",
    673: "",
    682: "",
    737: "SK",
    744: "AN",
    790: "AR",
    791: "AR",
    792: "AR",
    793: "ML",
    794: "ML",
    795: "MN",
    796: "MZ",
    797: "NL",
    798: "NL",
    799: "TR",
    811: "BR",
    812: "BR",
    813: "",
    814: "",
    815: "JH",
    816: "JH",
    821: "BR",
    822: "JH",
    823: "BR",
    824: "BR",
    825: "JH",
    826: "JH",
    827: "JH",
    828: "JH",
    829: "JH"
  };
  var BY_TWO = [
    [11, 11, "DL"],
    [12, 13, "HR"],
    [14, 16, "PB"],
    [17, 17, "HP"],
    [18, 19, "JK"],
    [20, 28, "UP"],
    [30, 34, "RJ"],
    [36, 39, "GJ"],
    [40, 44, "MH"],
    [45, 48, "MP"],
    [49, 49, "CG"],
    [50, 50, "TS"],
    [51, 53, "AP"],
    [56, 59, "KA"],
    [60, 64, "TN"],
    [67, 69, "KL"],
    [70, 74, "WB"],
    [75, 77, "OR"],
    [78, 78, "AS"],
    [80, 80, "BR"],
    [83, 83, "JH"],
    [84, 85, "BR"]
  ];
  function stateFromPin(pin) {
    var _a2, _b;
    const three = pin.slice(0, 3);
    if (three in BY_THREE) return BY_THREE[three];
    const two = Number(pin.slice(0, 2));
    return (_b = (_a2 = BY_TWO.find(([from, to]) => two >= from && two <= to)) == null ? void 0 : _a2[2]) != null ? _b : "";
  }

  // src/checkout.js
  var ADDRESS_KEY = "pinakin-address-v1";
  var SENT_KEY = "pinakin-sent-v1";
  var FIELDS = ["phone", "first", "last", "address", "area", "pin", "city", "state", "email"];
  var digits = (text) => text.replace(/\D/g, "");
  var CHECKS = {
    phone: (v) => /^[6-9]\d{9}$/.test(v) ? "" : "Enter a 10-digit mobile number",
    first: (v) => v ? "" : "Enter your first name",
    last: (v) => v ? "" : "Enter your last name",
    address: (v) => v.length > 4 ? "" : "Enter your house number and street",
    pin: (v) => /^[1-9]\d{5}$/.test(v) ? "" : "Enter the 6-digit PIN code",
    city: (v) => v ? "" : "Enter your city",
    state: (v) => v ? "" : "Choose your state",
    email: (v) => !v || /^\S+@\S+\.\S+$/.test(v) ? "" : "Check the email address"
  };
  var PAY = {
    online: {
      label: "UPI, card or net banking",
      button: "Pay",
      note: "Opens the secure payment page. Your address is already filled in."
    },
    cod: {
      label: "Cash on delivery",
      button: "Continue to confirm",
      note: "On the next page, choose Cash on Delivery and confirm. Your address is already filled in."
    },
    whatsapp: {
      label: "Order on WhatsApp",
      button: "Send order on WhatsApp",
      note: "WhatsApp opens with your order written. Press send, and we reply to confirm."
    }
  };
  function startCheckout() {
    const lines = bagLines();
    const page = $("#checkoutPage");
    if (!lines.length) {
      page.innerHTML = `<div class="empty-page"><img src="${asset("assets/img/nuts/almond2.webp")}" alt="" width="150" height="240"><h1>Your bag is empty</h1><p>Add something first, then come back to check out.</p><a class="btn amber" href="shop.html">See all products</a></div>`;
      return;
    }
    const form = $("#form");
    const review = $("#review");
    const field = (name) => $(`#${name}`);
    const total = orderTotal(lines) + site.delivery;
    $("#state").innerHTML = `<option value="">Choose your state</option>${Object.entries(STATES).map(([code, name]) => `<option value="${code}">${name}</option>`).join("")}`;
    const count = lines.reduce((sum, l) => sum + l.quantity, 0);
    const summary = $("#summary");
    summary.innerHTML = `<summary><span>Your order, ${count} ${count === 1 ? "pack" : "packs"}</span><b>${rupees(total)}</b></summary>
    <ul>${lines.map(
      (l) => `<li><span class="spic">${packImage(packPhoto(l.product, l.size))}<i>${l.quantity}</i></span><span><b>${esc(l.name)}</b>${l.grams}</span><b>${rupees(l.price * l.quantity)}</b></li>`
    ).join("")}</ul>
    ${totalsHtml(lines)}
    <a class="edit" href="bag.html">${icon("edit")}Change bag</a>`;
    const wide = matchMedia("(min-width: 760px)");
    const fold = () => summary.open = wide.matches;
    wide.addEventListener("change", fold);
    fold();
    try {
      const saved = JSON.parse(localStorage.getItem(ADDRESS_KEY));
      if (saved) {
        FIELDS.forEach((name) => {
          var _a2;
          return field(name).value = (_a2 = saved[name]) != null ? _a2 : "";
        });
        $("#remember").checked = true;
      }
    } catch {
    }
    function values() {
      const to = Object.fromEntries(FIELDS.map((name) => [name, field(name).value.trim()]));
      to.phone = digits(to.phone).slice(-10);
      to.pin = digits(to.pin);
      return to;
    }
    function showError(name, message) {
      $(`#${name}-err`).textContent = message;
      field(name).toggleAttribute("aria-invalid", Boolean(message));
      if (message) field(name).setAttribute("aria-invalid", "true");
    }
    for (const name of Object.keys(CHECKS)) {
      field(name).addEventListener(
        "blur",
        () => field(name).value && showError(name, CHECKS[name](values()[name]))
      );
      field(name).addEventListener("input", () => {
        if ($(`#${name}-err`).textContent && !CHECKS[name](values()[name])) showError(name, "");
      });
    }
    field("pin").addEventListener("input", () => {
      const { pin } = values();
      const guess = pin.length === 6 && stateFromPin(pin);
      if (!guess) return;
      field("state").value = guess;
      showError("state", "");
    });
    $("#pay").addEventListener("change", () => $("#pay-err").textContent = "");
    function showStep(paying) {
      form.hidden = paying;
      review.hidden = !paying;
      $("#s1").classList.toggle("was", paying);
      $(paying ? "#s1" : "#s2").removeAttribute("aria-current");
      $(paying ? "#s2" : "#s1").setAttribute("aria-current", "step");
      scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
    }
    function drawReview(to, method) {
      const pay = PAY[method];
      const message = orderMessage(lines, to, STATES[to.state]);
      const url = method === "whatsapp" ? whatsappUrl(message) : checkoutUrl(lines, to);
      const label = method === "whatsapp" ? pay.button : `${pay.button} ${rupees(total)}`;
      review.innerHTML = `<h1 tabindex="-1">Check and finish</h1>
      <dl class="check">
        <div><dt>Send to</dt><dd>${addressText(to, STATES[to.state]).map(esc).join("<br>")}<br>+91 ${esc(to.phone)}</dd><button type="button" data-back>Change</button></div>
        <div><dt>Pay by</dt><dd>${pay.label}</dd><button type="button" data-back>Change</button></div>
      </dl>
      <a class="btn amber big wide" id="finish" href="${esc(url)}" ${method === "whatsapp" ? 'target="_blank"' : ""} rel="noopener">${label}</a>
      <p class="secure">${icon(method === "whatsapp" ? "chat" : "lock")}<span>${pay.note}</span></p>`;
      $$("[data-back]", review).forEach((b) => b.addEventListener("click", () => showStep(false)));
      if (method === "whatsapp") {
        $("#finish").addEventListener("click", () => {
          try {
            sessionStorage.setItem(SENT_KEY, url);
          } catch {
          }
          setTimeout(() => location.href = "order-sent.html", 900);
        });
      }
    }
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const to = values();
      const wrong = Object.keys(CHECKS).filter((name) => {
        const message = CHECKS[name](to[name]);
        showError(name, message);
        return message;
      });
      const method = new FormData(form).get("pay");
      $("#pay-err").textContent = method ? "" : "Choose how to pay";
      if (wrong.length || !method) {
        const first = wrong.length ? field(FIELDS.find((name) => wrong.includes(name))) : $("#pay input");
        first.focus({ preventScroll: true });
        first.closest(".field, fieldset").scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
        return;
      }
      try {
        if ($("#remember").checked) localStorage.setItem(ADDRESS_KEY, JSON.stringify(to));
        else localStorage.removeItem(ADDRESS_KEY);
      } catch {
      }
      drawReview(to, method);
      showStep(true);
      $("h1", review).focus({ preventScroll: true });
    });
  }

  // src/help.js
  function startHelp() {
    const name = $("#mname");
    const text = $("#mtext");
    const send = $("#messageSend");
    const check = (input, message) => {
      const missing = !input.value.trim();
      $(`#${input.id}-err`).textContent = missing ? message : "";
      return missing;
    };
    send.addEventListener("click", (e) => {
      const noName = check(name, "Enter your name");
      const noText = check(text, "Write your message");
      if (noName || noText) {
        e.preventDefault();
        (noName ? name : text).focus();
        return;
      }
      send.href = whatsappUrl(`Hello Pinakin, this is ${name.value.trim()}.

${text.value.trim()}`);
    });
    $("#messageForm").addEventListener("submit", (e) => {
      e.preventDefault();
      send.click();
    });
  }

  // src/sizes.js
  function sizeButtons(product, selected) {
    if (isSingleSize(product)) {
      return `<div class="sizes"><span class="one">${product.sizes[0].grams}<small>One size</small></span></div>`;
    }
    const buttons = product.sizes.map(
      (size, i) => `<button type="button" data-size="${i}" aria-pressed="${selected === i}">${size.grams}<small>${rupees(size.price)}</small></button>`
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
  function totalHtml(product, size, quantity) {
    if (!size)
      return `<b>${rupees(product.sizes[0].price)}</b><span class="note">for ${product.sizes[0].grams}</span>`;
    const old = size.was ? `<s>${rupees(size.was * quantity)}</s>` : "";
    const saving = size.was ? `<em>You save ${rupees((size.was - size.price) * quantity)}</em>` : "";
    return `<b>${old}${rupees(size.price * quantity)}</b>${saving}`;
  }
  function mountBuyBox(root, { product, selected = null, onSize = () => {
  }, onAdded = () => {
  } }) {
    if (!inStock(product)) {
      const [size2] = product.sizes;
      root.innerHTML = `<div class="buybox"><div class="row"><span class="soldtag">Sold out</span><div class="tot"><b>${rupees(size2.price)}</b><span class="note">for ${size2.grams}</span></div></div>${soldOutLink(product, "btn dark wide")}</div>`;
      return { buy() {
      }, add() {
      }, price: () => size2.price };
    }
    const state = { selected: isSingleSize(product) ? 0 : selected, quantity: 1 };
    const size = () => product.sizes[state.selected];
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
      $(".tot", root).innerHTML = totalHtml(product, size(), state.quantity);
    }
    function ready() {
      if (state.selected !== null) return true;
      askForSize(pick);
      pick.scrollIntoView({ block: "center", behavior: "smooth" });
      return false;
    }
    function add() {
      if (!ready()) return;
      addToBag(size().id, state.quantity);
      toast("Added to your bag", { label: "View bag", href: "bag.html" });
      onAdded();
    }
    function buy() {
      if (!ready()) return;
      addToBag(size().id, state.quantity, { atLeast: true });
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
        onSize(size());
      } else if (stepButton) {
        state.quantity = clamp(1, state.quantity + Number(stepButton.dataset.step), MAX_QUANTITY);
        update();
      } else if (e.target.closest("[data-now]")) buy();
      else if (e.target.closest("[data-add]")) add();
    });
    update();
    if (selected !== null) onSize(size());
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
    const counter = $(".gcount", root);
    const [previous, next] = $$(".garr", root);
    const pack = $(".box3d", track);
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
      if (nearest === current && counter.dataset.ready) return;
      counter.dataset.ready = 1;
      current = nearest;
      counter.textContent = `${current + 1} / ${slides.length}`;
      previous.disabled = current === 0;
      next.disabled = current === slides.length - 1;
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
    if (calm) track.addEventListener("scroll", () => draw(0), { passive: true });
    track.addEventListener("scroll", perFrame(follow), { passive: true });
    track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") goTo(current + 1);
      else if (e.key === "ArrowLeft") goTo(current - 1);
      else return;
      e.preventDefault();
    });
    previous.addEventListener("click", () => goTo(current - 1));
    next.addEventListener("click", () => goTo(current + 1));
    thumbs.forEach((t) => t.addEventListener("click", () => goTo(Number(t.dataset.slide))));
    $(".spin-btn", track).addEventListener("click", () => {
      boxScene.classList.remove("off");
      cartonScene == null ? void 0 : cartonScene.classList.add("off");
      spinTo -= 360;
      if (calm) {
        spin = spinTo += 180;
        draw(0);
      }
    });
    let dragX = null;
    slides[0].addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && !e.target.closest("button")) dragX = e.clientX;
    });
    slides[0].addEventListener("pointermove", (e) => {
      if (dragX === null) return;
      spinTo += (e.clientX - dragX) * 0.8;
      spin = spinTo;
      dragX = e.clientX;
      if (calm) draw(0);
    });
    for (const end of ["pointerup", "pointerleave", "pointercancel"])
      slides[0].addEventListener(end, () => dragX = null);
    follow();
    return {
      /** Show the pack that belongs to the chosen size. */
      showSize(size) {
        const carton = (size == null ? void 0 : size.pack) === "carton";
        boxScene.classList.toggle("off", carton);
        cartonScene == null ? void 0 : cartonScene.classList.toggle("off", !carton);
        if (size) goTo(0);
      }
    };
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
    const size = product && reducedSize(product);
    if (!size) {
      bar.hidden = true;
      return;
    }
    bar.innerHTML = `${product.short} ${size.grams} is now ${rupees(size.price)}, was ${rupees(size.was)} <u>Buy</u>`;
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

  // src/tiles.js
  function tileHtml(product) {
    const [size] = product.sizes;
    const reduced = reducedSize(product);
    const badge = !inStock(product) ? "Sold out" : reduced ? `Save ${rupees(reduced.was - reduced.price)}${isSingleSize(product) ? "" : ` on ${reduced.grams}`}` : "";
    const old = size.was && isSingleSize(product) ? `<s>${rupees(size.was)}</s>` : "";
    const sizes2 = product.sizes.map((s) => s.grams).join(" or ");
    return `<article class="tile ${inStock(product) ? "" : "sold"}">
    <a href="${product.url}.html">
      <span class="tpic">${badge ? `<i class="tbadge">${badge}</i>` : ""}${packImage(packPhoto(product, size), 'loading="lazy" decoding="async"')}</span>
      <b>${esc(product.name)}</b>
      <span class="tsize">${sizes2}</span>
      <span class="tprice">${isSingleSize(product) ? "" : "<small>From</small> "}${rupees(size.price)}${old}</span>
    </a>
    ${inStock(product) ? `<button class="btn amber" type="button" data-buy="${product.key}" aria-label="Buy now: ${esc(product.name)}">Buy now</button>` : `<a class="btn ask" href="${product.url}.html">See details</a>`}
  </article>`;
  }
  function growOnTap(root) {
    root.addEventListener("click", (e) => {
      var _a2;
      const img = (_a2 = e.target.closest("a")) == null ? void 0 : _a2.querySelector(".tpic img");
      if (img) img.style.viewTransitionName = "pack";
    });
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

  // src/product.js
  var FACTS = (product) => `
  <ul class="ticks">
    <li>${icon("van")}Delivery ${rupees(site.delivery)} per order</li>
    <li>${icon("cash")}Cash on delivery available</li>
    <li>${icon("check")}No preservatives added</li>
  </ul>
  <details open><summary>Pack sizes</summary><p>${product.sizes.map((s) => `${s.grams}: ${rupees(s.price)}`).join("<br>")}</p></details>
  <details><summary>How to store it</summary><p>Keep it in an airtight box, somewhere cool, dry and dark. In hot or humid weather, keep it in the fridge.</p></details>
  <details><summary>Delivery and payment</summary><p>Delivery is ${rupees(site.delivery)} per order. Pay by UPI, card, net banking, wallet or cash on delivery.</p></details>
  <details><summary>Label and licence</summary><p>${product.category === "dry" ? "Nutrition facts are on the back of the pack. Swipe to the last photo to read them." : "The full label is on the back of the pack. Swipe the photos to read it."}<br>FSSAI Lic. No. 13324998000172 (manufacturing), as printed on the pack.</p></details>`;
  function startBuyBar(product, box) {
    const bar = $("#buybar");
    bar.hidden = false;
    if (!inStock(product)) {
      bar.innerHTML = soldOutLink(product, "btn white");
      return;
    }
    bar.innerHTML = `<button class="btn line" type="button" data-bar="add">${icon("bag")}Add to bag</button><button class="btn amber" type="button" data-bar="buy">Buy now</button>`;
    new IntersectionObserver(([entry]) => bar.classList.toggle("away", entry.isIntersecting), {
      rootMargin: "0px 0px -70px"
    }).observe($("[data-now]", $("#buybox")));
    bar.addEventListener("click", (e) => {
      var _a2;
      const action = (_a2 = e.target.closest("[data-bar]")) == null ? void 0 : _a2.dataset.bar;
      if (action) box[action]();
    });
  }
  function startProduct() {
    const product = findProduct($("#product").dataset.key);
    $("#gallery").innerHTML = galleryHtml(product);
    const gallery = startGallery($("#gallery"));
    $(".slide.three .as-box", $("#gallery")).style.viewTransitionName = "pack";
    const box = mountBuyBox($("#buybox"), { product, onSize: gallery.showSize });
    $("#facts").innerHTML = FACTS(product);
    startBuyBar(product, box);
    const others = products.filter((p) => p !== product && inStock(p)).sort((a, b) => (b.category === product.category) - (a.category === product.category));
    const also = $("#also");
    also.innerHTML = others.slice(0, 6).map(tileHtml).join("");
    also.addEventListener("click", (e) => {
      const buy = e.target.closest("[data-buy]");
      if (buy) openOrder(buy.dataset.buy);
    });
    growOnTap(also);
    addSearchData({
      "@type": "Product",
      name: product.name,
      description: product.about,
      brand: { "@type": "Brand", name: site.name },
      image: product.photos.map(([file]) => new URL(`assets/img/gallery/${file}.webp`, location.href).href),
      offers: product.sizes.map((s) => ({
        "@type": "Offer",
        name: s.grams,
        price: s.price,
        priceCurrency: "INR",
        availability: `https://schema.org/${s.stock ? "InStock" : "OutOfStock"}`
      }))
    });
  }

  // src/sent.js
  function startSent() {
    let link = null;
    try {
      link = sessionStorage.getItem(SENT_KEY);
    } catch {
    }
    $("#sentPage").innerHTML = `<span class="bigtick">${icon("chat")}</span>
    <h1>Press send in WhatsApp</h1>
    <p>Your order is written there. Once you press send, Pinakin replies to confirm it.</p>
    ${link ? `<a class="btn amber" href="${esc(link)}" target="_blank" rel="noopener">${icon("chat")}Open WhatsApp again</a>` : ""}
    <button class="btn dark" type="button" id="done">I\u2019ve sent it</button>
    <a class="full" href="checkout.html">Go back to checkout</a>`;
    $("#done").addEventListener("click", () => {
      emptyBag();
      try {
        sessionStorage.removeItem(SENT_KEY);
      } catch {
      }
      $("#sentPage").innerHTML = `<span class="bigtick ok">${icon("check")}</span>
      <h1>Thank you!</h1><p>Watch WhatsApp for the reply. Your bag is empty and ready for next time.</p>
      <a class="btn amber" href="shop.html">Back to the shop</a>`;
    });
  }

  // src/shop.js
  var CATEGORIES = { all: "All", dry: "Dry fruits", spice: "Spices", sale: "Price drops" };
  var SORTS = {
    top: (a, b) => inStock(b) - inStock(a),
    low: (a, b) => a.sizes[0].price - b.sizes[0].price,
    high: (a, b) => b.sizes[0].price - a.sizes[0].price
  };
  function startShop() {
    const grid = $("#grid");
    const chips = $("#chips");
    const search = $("#search");
    const sort = $("#sort");
    const fromAddress = () => {
      const key = location.hash.slice(1);
      return key in CATEGORIES ? key : "all";
    };
    let category = fromAddress();
    chips.innerHTML = Object.entries(CATEGORIES).map(([key, label]) => `<button type="button" data-category="${key}">${label}</button>`).join("");
    function draw() {
      const words = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      const found = products.filter((p) => inCategory(p, category)).filter((p) => {
        const text = `${p.name} ${p.short} ${p.about} ${p.category === "dry" ? "dry fruit nut" : "spice powder masala"}`.toLowerCase();
        return words.every((w) => text.includes(w.replace(/s$/, "")));
      }).sort(SORTS[sort.value]);
      $$("button", chips).forEach((b) => b.setAttribute("aria-pressed", b.dataset.category === category));
      $("#found").textContent = `${found.length} ${found.length === 1 ? "product" : "products"}`;
      grid.innerHTML = found.length ? found.map(tileHtml).join("") : `<div class="none"><p>Nothing matches that search.</p><button class="btn dark" type="button" data-clear>Show all products</button></div>`;
    }
    chips.addEventListener("click", (e) => {
      const chip = e.target.closest("[data-category]");
      if (!chip) return;
      category = chip.dataset.category;
      try {
        history.replaceState(null, "", `#${category}`);
      } catch {
      }
      draw();
    });
    search.addEventListener("input", draw);
    sort.addEventListener("change", draw);
    $("#searchForm").addEventListener("submit", (e) => {
      e.preventDefault();
      search.blur();
    });
    addEventListener("hashchange", () => {
      category = fromAddress();
      draw();
    });
    grid.addEventListener("click", (e) => {
      const buy = e.target.closest("[data-buy]");
      if (buy) openOrder(buy.dataset.buy);
      else if (e.target.closest("[data-clear]")) {
        search.value = "";
        category = "all";
        draw();
      }
    });
    growOnTap(grid);
    draw();
  }

  // src/entry/pages.js
  var PAGES = {
    shop: startShop,
    product: startProduct,
    bag: startBagPage,
    checkout: startCheckout,
    sent: startSent,
    help: startHelp
  };
  startSite();
  var _a;
  (_a = PAGES[document.body.dataset.page]) == null ? void 0 : _a.call(PAGES);
})();

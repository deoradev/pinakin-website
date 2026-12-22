/* All shop data lives here. Change a price, size or phone number in this file only.
   Source: pinakinnaturalfarms.com, checked 23 Dec 2026.

   was      = old price shown with a line through it.
   siteWas  = old price on the current site that we do NOT show, because the same figure is
              used for the 200 g pack too. Confirm the printed MRP, then move it to `was`. */
window.PINAKIN = {};

window.PINAKIN.site = {
  name: 'Pinakin Natural Farms',
  store: 'https://pinakinnaturalfarms.com',
  whatsapp: '919818697036', // confirm this number is on WhatsApp
  phones: ['9818697036', '8178684857'],
  email: 'info@pinakinnaturalfarms.com',
  delivery: 100, // flat rate the live checkout returned
  offer: { code: '', text: '', product: 'cashew' }, // add a code and the top bar becomes tap-to-copy
};

window.PINAKIN.products = [
  {
    key: 'walnut',
    name: 'Premium Walnut Kernels',
    short: 'Walnut',
    category: 'dry',
    best: true,
    colour: '#7f8fd0',
    url: 'premium-walnut-kernels',
    line: 'Shelled walnut kernels, ready to eat.',
    sizes: [
      { grams: '100 g', price: 220, siteWas: 550, id: 54154480812400, stock: true, pack: 'carton' },
      { grams: '200 g', price: 440, was: 550, id: 53002448273776, stock: true, pack: 'box' },
    ],
  },
  {
    key: 'cashew',
    name: 'Premium Cashew',
    short: 'Cashew',
    category: 'dry',
    best: true,
    colour: '#f08a3c',
    url: 'premium-cashew',
    line: 'Whole cashews in a 200 g window box.',
    sizes: [{ grams: '200 g', price: 252, was: 315, id: 53141076771184, stock: true, pack: 'box' }],
  },
  {
    key: 'almond',
    name: 'Premium Almonds',
    short: 'Almond',
    category: 'dry',
    best: true,
    colour: '#c9705c',
    url: 'premium-almonds',
    line: 'Naturally crunchy, for snacking or cooking.',
    sizes: [
      { grams: '100 g', price: 120, siteWas: 300, id: 54152848081264, stock: true, pack: 'carton' },
      { grams: '200 g', price: 240, was: 300, id: 53002451386736, stock: true, pack: 'box' },
    ],
  },
  {
    key: 'turmeric',
    name: 'Turmeric',
    short: 'Turmeric',
    category: 'spice',
    colour: '#f3b229',
    url: 'turmeric',
    line: 'Ground turmeric powder.',
    sizes: [
      { grams: '100 g', price: 100, id: 54162933088624, stock: true, pack: 'carton' },
      { grams: '200 g', price: 200, id: 54162933121392, stock: true, pack: 'box' },
    ],
  },
  {
    key: 'chilli',
    name: 'Red Chilli Powder',
    short: 'Chilli',
    category: 'spice',
    colour: '#e8262d',
    url: 'redchilli',
    line: 'Ground red chilli powder.',
    sizes: [
      { grams: '100 g', price: 100, id: 54162703548784, stock: true, pack: 'carton' },
      { grams: '250 g', price: 200, id: 54162703581552, stock: true, pack: 'box' },
    ],
  },
  {
    key: 'coriander',
    name: 'Coriander',
    short: 'Coriander',
    category: 'spice',
    colour: '#9dc13f',
    url: 'coriander',
    line: 'Ground coriander powder.',
    sizes: [
      { grams: '100 g', price: 100, id: 54162846941552, stock: true, pack: 'carton' },
      { grams: '250 g', price: 200, id: 54162846974320, stock: true, pack: 'box' },
    ],
  },
  {
    key: 'cumin',
    name: 'Cumin seeds',
    short: 'Cumin',
    category: 'spice',
    colour: '#b08a72',
    url: 'cumin-seeds',
    line: 'Whole cumin seeds.',
    sizes: [
      { grams: '100 g', price: 100, id: 54162918834544, stock: true, pack: 'carton' },
      { grams: '250 g', price: 200, id: 54162918867312, stock: true, pack: 'box' },
    ],
  },
  {
    key: 'raisin',
    name: 'Premium Black Raisin',
    short: 'Raisin',
    category: 'dry',
    colour: '#b98a43',
    url: 'premium-black-raisin',
    line: 'Sun-dried, soft and mildly sweet.',
    sizes: [
      { grams: '100 g', price: 65, siteWas: 164, id: 54154336010608, stock: false, pack: 'carton' },
      { grams: '200 g', price: 139.4, was: 164, id: 53002454729072, stock: false, pack: 'box' },
    ],
  },
  {
    key: 'pistachio',
    name: 'Premium Pistachio',
    short: 'Pistachio',
    category: 'dry',
    colour: '#7fb58b',
    url: 'premium-pistachio',
    line: 'Pistachios in the shell.',
    sizes: [{ grams: '200 g', price: 452, id: 53002449224048, stock: false, pack: 'box' }],
  },
  {
    key: 'mixed',
    name: 'Premium Mixed Dry Fruits',
    short: 'Mixed',
    category: 'dry',
    colour: '#a566b5',
    url: 'premium-mixed-dry-fruits',
    line: 'Nuts, raisins and cranberries, mixed.',
    sizes: [{ grams: '200 g', price: 480, id: 52828201189744, stock: false, pack: 'pouch' }],
  },
];

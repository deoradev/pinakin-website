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
    about:
      'Walnuts, already shelled. Snack on them as they are, or add them to breakfast, baking and sweets.',
    photos: [
      ['walnut-2', 'Walnut kernels and whole walnuts on a wooden board'],
      ['walnut-3', 'A bowl of walnut kernels'],
      ['walnut-4', 'Pinakin walnuts with a bowl of kernels'],
      ['walnut-1', 'The 100 g walnut packs'],
      ['walnut-5', 'Front of the 200 g walnut box'],
      ['walnut-6', 'Back of the walnut box with nutrition facts'],
    ],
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
    about:
      'Whole cashews in a window box, so you can see them before you open it. Good for snacking, gravies and sweets.',
    photos: [
      ['cashew-2', 'Pinakin cashew box with loose cashews'],
      ['cashew-3', 'A bowl of cashews'],
      ['cashew-1', 'Front of the 200 g cashew box'],
      ['cashew-4', 'Back of the cashew box with nutrition facts'],
    ],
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
    about: 'Naturally crunchy almonds. Eat them daily, pack them for snacks or use them in the kitchen.',
    photos: [
      ['almond-2', 'Almonds spilling from a wooden bowl'],
      ['almond-3', 'A bowl of almonds'],
      ['almond-4', 'Pinakin almonds with a full bowl'],
      ['almond-1', 'The 100 g almond packs'],
      ['almond-5', 'Front of the 200 g almond box'],
      ['almond-6', 'Back of the almond box with nutrition facts'],
    ],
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
    about: 'Ground turmeric with a deep yellow colour, for everyday cooking.',
    photos: [
      ['turmeric-4', 'A tin of turmeric powder'],
      ['turmeric-1', 'The 100 g turmeric packs'],
      ['turmeric-2', 'Front of the turmeric box'],
      ['turmeric-3', 'Back of the turmeric box'],
    ],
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
    about: 'Ground red chilli for colour and heat. Start small and add to taste.',
    photos: [
      ['chilli-4', 'A tin of red chilli powder'],
      ['chilli-1', 'The 100 g red chilli packs'],
      ['chilli-2', 'Front of the red chilli box'],
      ['chilli-3', 'Back of the red chilli box'],
    ],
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
    about: 'Ground coriander with a fresh, warm smell. A base for curries and lentils.',
    photos: [
      ['coriander-1', 'The 100 g coriander packs'],
      ['coriander-2', 'Front of the coriander box'],
      ['coriander-3', 'Back of the coriander box'],
    ],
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
    about: 'Whole cumin seeds. Drop them in hot oil to start a dish, or roast and crush them.',
    photos: [
      ['cumin-1', 'The 100 g cumin packs'],
      ['cumin-2', 'Front of the cumin box'],
      ['cumin-3', 'Back of the cumin box'],
    ],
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
    about: 'Naturally sun-dried, soft and mildly sweet. No artificial colours or preservatives.',
    photos: [
      ['raisin-2', 'Black raisins spilling from a jute bag'],
      ['raisin-3', 'A bowl of black raisins'],
      ['raisin-4', 'Pinakin black raisins with a full bowl'],
      ['raisin-1', 'The 100 g black raisin packs'],
      ['raisin-5', 'Front of the 200 g black raisin box'],
      ['raisin-6', 'Back of the black raisin box with nutrition facts'],
    ],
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
    about: 'Pistachios in the shell, in a 200 g window box.',
    photos: [
      ['pistachio-1', 'Pistachios in a wooden bowl'],
      ['pistachio-2', 'A bowl of pistachios'],
      ['pistachio-3', 'Front of the pistachio box'],
      ['pistachio-4', 'Back of the pistachio box with nutrition facts'],
    ],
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
    about: 'Almonds, cashews, pistachios, raisins, walnuts and cranberries in one pouch.',
    photos: [
      ['mixed-1', 'Mixed dry fruits in a wooden bowl'],
      ['mixed-2', 'A bowl of mixed dry fruits'],
      ['mixed-3', 'Pinakin mixed dry fruits with a full bowl'],
      ['mixed-4', 'Front of the mixed dry fruits pouch'],
      ['mixed-5', 'Back of the mixed dry fruits pouch with nutrition facts'],
    ],
    sizes: [{ grams: '200 g', price: 480, id: 52828201189744, stock: false, pack: 'pouch' }],
  },
];

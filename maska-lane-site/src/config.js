// Everything client-specific lives here. To reuse this site for a real cafe,
// edit this file, swap the images in /public/img, and redeploy.

export const site = {
  name: 'MASKA LANE',
  tagline: 'Bun maska, cutting chai, and a seat till midnight.',
  area: 'Ghatkopar East',
  openUntil: '11:30 PM',
  address: ['Shop no. [__], Pant Nagar', 'Ghatkopar East, Mumbai 400077'],
  hours: [
    ['Mon to Fri', '9:00 AM to 11:30 PM'],
    ['Sat and Sun', '10:00 AM to 11:30 PM'],
  ],
  costForTwo: 'About ₹400',
  mapQuery: 'Ghatkopar East, Mumbai',
  // Digits only with country code, e.g. 919876543210. Leave empty in demos.
  whatsappNumber: '',
  whatsappText: 'Hi Maska Lane, I would like to book a table.',
  credit: 'Concept design by iambey0nd. Not a real business.',
};

export const chapters = [
  { clock: '7 AM', title: 'First tray of buns', text: 'Sun comes through the window, the butter softens, and the first batch of pav is out.' },
  { clock: '1 PM', title: 'Lunch at the counter', text: 'Kheema pav on the tava, steam on the glass, a queue that moves fast.' },
  { clock: '6 PM', title: "Chai o'clock", text: 'The sky goes orange, the lamps come on, and the cutting chai does not stop.' },
  { clock: '10 PM', title: 'Neon on, slow tea', text: 'Quiet tables, a warm sign over the counter, and a seat till 11:30.' },
];

export const features = [
  { tone: 'orange', badge: "CHEF'S PICK", name: 'BUN MASKA', text: 'Soft pav, toasted, buttered thick. The reason we exist.', price: 90, art: 'bun' },
  { tone: 'cream', badge: 'ALL DAY', name: 'CUTTING CHAI', text: 'Half a glass, full kick. Most people order two.', price: 40, art: 'chai' },
  { tone: 'brown', badge: 'EVENINGS', name: 'KHEEMA PAV', text: 'Spiced mince on a hot tava, with pav to mop it up.', price: 180, art: 'kheema' },
];

export const gallery = [
  [
    { img: 'bun', label: 'BUN MASKA', flex: 2, pos: 'center' },
    { img: 'chai', label: 'CHAI, POURED', flex: 1, pos: 'center' },
    { img: 'coldcoffee', label: 'COLD COFFEE', flex: 1, pos: 'center' },
  ],
  [
    { img: 'counter', label: 'THE COUNTER', flex: 2, pos: 'center' },
    { img: 'kheema', label: 'KHEEMA ON THE TAVA', flex: 1.4, pos: 'center' },
    { img: 'window', label: 'WINDOW SEAT', flex: 1, pos: 'center 40%' },
  ],
  [
    { img: 'exterior', label: 'FROM THE STREET', flex: 2, pos: 'center' },
    { img: 'flatlay', label: 'THE USUAL ORDER', flex: 1, pos: 'center' },
  ],
];

export const menu = {
  cats: [
    { id: 'chai', label: 'Chai and coffee', img: 'chai' },
    { id: 'bakery', label: 'Bun and bakery', img: 'bun' },
    { id: 'savoury', label: 'Savoury', img: 'kheema' },
    { id: 'cold', label: 'Cold and sweet', img: 'coldcoffee' },
  ],
  items: {
    chai: [
      ['CUTTING CHAI', 'Half a glass, full kick.', true, 'BESTSELLER', 40],
      ['IRANI CHAI', 'Milky, sweet and slow-brewed.', true, '', 60],
      ['MASALA CHAI', 'Ginger and elaichi, no apologies.', true, '', 60],
      ['ADRAK CHAI', 'Fresh ginger, strong tea, a proper wake-up.', true, '', 55],
      ['KESAR ELAICHI CHAI', 'Saffron and cardamom in creamy milk.', true, '', 90],
      ['FILTER COFFEE', 'Strong and frothy, in a steel tumbler.', true, '', 80],
      ['HOT COFFEE', 'Milky and sweet, the street-cafe way.', true, '', 90],
      ['HOT CHOCOLATE', 'Thick, dark and not too sweet.', true, '', 170],
    ],
    bakery: [
      ['BUN MASKA', 'Soft pav, toasted, buttered thick.', true, "CHEF'S PICK", 90],
      ['BRUN MASKA', 'Hard crust, soft middle, made for dunking.', true, '', 100],
      ['JAM BUN MASKA', 'Butter and strawberry jam in a warm bun.', true, '', 100],
      ['NUTELLA BUN', 'Toasted bun with a thick chocolate spread.', true, '', 120],
      ['MAWA CAKE', 'Dense, buttery and a little crumbly.', true, '', 80],
      ['BUTTER KHARI', 'Flaky and crisp, made for dipping.', true, '', 70],
      ['JAM ROLL', 'Soft sponge rolled with jam and cream.', true, '', 60],
      ['CHOCO CHIP COOKIES', 'Baked in small batches. Two to a plate.', true, '', 90],
    ],
    savoury: [
      ['KHEEMA PAV', 'Spiced mince on a hot tava with pav.', false, 'EVENINGS', 180],
      ['EGG BHURJI PAV', 'Soft scramble with onion and green chilli.', false, '', 140],
      ['OMELETTE BUN MASKA', 'Masala omelette tucked into a buttered bun.', false, '', 130],
      ['SAMOSA PAV', 'Crushed samosa, chutney and a soft bun.', true, '', 70],
      ['RAGDA PATTICE', 'Crisp potato patties over warm white peas.', true, '', 120],
      ['VEG GRILLED SANDWICH', 'Grilled, crisp edges, melted inside.', true, '', 150],
      ['CHILLI CHEESE SANDWICH', 'Green chilli and cheese, pressed hot.', true, '', 170],
      ['MASALA MAGGI', 'Late-night Maggi with extra masala.', true, '', 110],
    ],
    cold: [
      ['COLD COFFEE', 'Thick, sweet and properly cold.', true, '', 150],
      ['LEMON ICED TEA', 'Sharp, light and over ice.', true, '', 110],
      ['ROSE MILK', 'Chilled milk with rose syrup.', true, '', 90],
      ['THANDAI', 'Almond, fennel and cardamom, served cold.', true, '', 130],
      ['CHOCOLATE SHAKE', 'Thick enough for a spoon.', true, '', 160],
      ['MANGO SHAKE', 'Ripe mango, milk and nothing else.', true, '', 150],
      ['FRESH LIME SODA', 'Sweet, salty or mixed. Your call.', true, '', 70],
      ['CRANBERRY MOJITO', 'Mint, lime and cranberry over crushed ice.', true, '', 140],
    ],
  },
};

export const reviews = {
  // Demo placeholders. For a real client, paste their real Google reviews here
  // and set sample to false.
  sample: true,
  rating: '4.7',
  count: '350+',
  list: [
    { stars: 5, text: 'The bun maska came out warm with the butter still melting. We went back the next evening for the kheema pav.' },
    { stars: 5, text: 'Strong chai, a window seat and no one rushing us. Easy place to sit for an hour after work.' },
    { stars: 4, text: 'Small place, big flavour. The mawa cake with a cutting chai is the order.' },
  ],
};

export const marquee = ['BUN MASKA', 'CUTTING CHAI', 'KHEEMA PAV', 'MAWA CAKE', 'IRANI CHAI', 'EGG BHURJI PAV', 'BRUN MASKA', 'COLD COFFEE'];

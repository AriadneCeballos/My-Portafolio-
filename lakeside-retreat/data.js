(function () {
  'use strict';

  const KEY = 'lakeside-retreat-state';
  const VERSION = 5;
  const CDN = 'https://images.squarespace-cdn.com/content/v1/633a0918b2c8935a3cb4146d/';

  const PHOTOS = {
    hero: CDN + '4c0739b1-1365-4d36-8bcf-80eaa72d0192/JAN_3154WSH.jpg?format=2500w',
    lakeA: CDN + 'c5c9351c-0eab-4b90-b29a-ecb650b0798d/JAN_0646.jpg?format=1500w',
    lakeB: CDN + '95c7ef94-c0e8-4381-960b-13f2b1b33fb6/JAN_0688.jpg?format=1500w',
    dock: CDN + '6b555519-7f3a-4ab8-9a5b-dec8e4bf5bd9/20231014_091536.jpg?format=1500w',
    studio: CDN + 'bfcf0cc8-268c-4a91-a641-bc46657dfa81/IMG_6506.jpg?format=1500w',
    sound: CDN + '6fd724d6-8167-4302-ba31-aa467ebdd263/20240209_190537+%281%29.jpg?format=1500w',
    galleryA: CDN + '1733006715361-W0RNNFNW0SY19GM9KEFB/3F6670A0-6905-4E45-8633-3709727AB2D2.jpeg?format=1500w',
    galleryB: CDN + '1733006618155-JFJABAN6KV22G5YIP7MA/F8EC699B-450B-4933-AF4B-7EF95F1089DC.jpeg?format=1500w',
    galleryC: CDN + '1733006593882-1YQC8ZVAHYU4X4FR7DFM/692A43D0-40D0-4967-83A0-040184551C79.jpeg?format=1500w',
    galleryD: CDN + '1733006576739-6PCHE6UKI023JI0IGNWX/72DA6B4E-86ED-458D-8983-05D19EC35219.jpeg?format=1500w',
    janis: CDN + 'c8e0417f-1c97-4da4-9081-b1e2b593bfcf/TAJ+2.jpg?format=1000w',
    angie: CDN + 'd9a1418b-0834-47e7-b514-248e1a49fef8/Messenger_creation_73232D4F-51D9-4635-9A1E-5A2673200170.jpeg?format=1000w',
    willow: CDN + '1794170921260-SLR0VIAC5QJLQYW62N1G/image-asset.jpeg?format=1500w',
    cedar: CDN + 'a636429f-ed87-439d-ac25-249fcd671996/JAN_5917W.jpg?format=1500w',
    twin: CDN + '1794171056936-N24QFYL66HLWNTSDTRQ1/image-asset.jpeg?format=1500w',
    logo: CDN + '8710187e-7d88-49bb-a03f-55cdb767c80d/main+logo+large+white.png?format=750w'
  };

  const BUSINESS = {
    name: 'Lakeside Retreat',
    street: '2619 Savory Road',
    city: 'Langford, BC V9B 5Y4',
    country: 'Canada',
    phone: '+1 250-858-1002',
    phoneHref: 'tel:+12508581002',
    email: 'info.lakesideretreat@gmail.com',
    facebook: 'https://www.facebook.com/lakesideretreatvictoria',
    instagram: 'https://www.instagram.com/_lakesideretreat/',
    instagramHandle: '@_lakesideretreat',
    maps: 'https://www.google.com/maps/search/?api=1&query=Lakeside+Retreat+2619+Savory+Road+Langford+BC+V9B+5Y4',
    reviewUrl: 'https://g.page/r/CRidwoVk2TSTEB0/review',
    rating: '5.0',
    reviews: 77
  };

  const HOURS = [
    { day: 'Monday', hours: 'Closed' },
    { day: 'Tuesday', hours: '9 AM – 7 PM' },
    { day: 'Wednesday', hours: '9 AM – 7 PM' },
    { day: 'Thursday', hours: '9 AM – 5 PM' },
    { day: 'Friday', hours: '9 AM – 5 PM' },
    { day: 'Saturday', hours: '10 AM – 1 PM' },
    { day: 'Sunday', hours: 'Closed' }
  ];

  const HEALING = [
    { id: 'group-sound-bath', name: 'Group Sound Bath', from: 30, duration: '60 min', description: 'A shared sound journey in a small group, held by the resonance of crystal and singing bowls.' },
    { id: 'sound-initial', name: 'Sound Healing Initial', from: 90, duration: 'One-on-one', description: 'Your first private session: a conversation about your intentions, followed by a full sound treatment.' },
    { id: 'sound-subsequent', name: 'Sound Healing Subsequent', from: 75, duration: 'One-on-one', description: 'Follow-up private sessions that build on the work begun in your initial treatment.' },
    { id: 'chakra', name: 'Chakra Balancing', from: 165, duration: '2 hours', description: 'Two hours with tuning forks, crystal bowls and soft drumming, working through all seven chakras.', chakra: true }
  ];

  const PASSES = [
    { id: 'flexi-4', name: 'Flexi 4 Pass', price: 60, visits: 4, description: 'Four visits to any group class. Share the rhythm of your week with the lake.' },
    { id: 'flexi-8', name: 'Flexi 8 Pass', price: 110, visits: 8, description: 'Eight visits to any group class. Our best value for a steady practice.' }
  ];

  const DROP_IN = 30;

  const STAY = {
    id: 'retreat-for-2',
    name: 'Retreat for 2',
    nights: 2,
    price: 599,
    perNight: 299.5,
    units: 3,
    guests: 2,
    maxGuests: 4,
    extraGuestPerNight: 75,
    checkIn: '3:00 PM',
    checkOut: '11:00 AM',
    minNights: 2,
    maxNights: 7,
    includedOptions: [
      { id: 'private-yoga', name: 'Private yoga class with Janis' },
      { id: 'sound-healing', name: 'Private sound healing session' }
    ],
    includedTimes: ['Afternoon of arrival', 'Second morning', 'Second afternoon', 'Morning of departure'],
    includes: [
      'One private yoga class or one healing session',
      'Private hot tub on the deck',
      'Dock and lake access'
    ],
    houses: [
      { id: 'willow', name: 'Willow Suite', photo: PHOTOS.willow, description: 'A calm, light-filled suite framed by the trees, a few steps from the water.' },
      { id: 'cedar', name: 'Cedar House', photo: PHOTOS.cedar, description: 'Warm wood, quiet corners and a deck made for slow mornings by the lake.' },
      { id: 'twin', name: 'Twin Pines', photo: PHOTOS.twin, description: 'Tucked beneath tall pines, a peaceful hideaway for two to rest and reconnect.' }
    ]
  };

  const TESTIMONIALS = [
    { name: 'Marialejandra Faria', text: 'It opened my sinuses, and by the second half my allergies were gone!' },
    { name: 'Valerie Nieuwenhout', text: 'Janis’s knowledge and kind, gentle demeanour make you feel so comfortable.' },
    { name: 'Darren Cole', text: 'Pure bliss.' },
    { name: 'Alba Avalos', text: 'It’s so unique, I can’t wait to do it again.' }
  ];

  const POLICY = 'Free cancellation up to 24 hours before your session. Passes are non-refundable.';

  const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  function pad(n) { return String(n).padStart(2, '0'); }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseISO(s) { const p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
  function addDays(s, n) { const d = parseISO(s); d.setDate(d.getDate() + n); return iso(d); }
  function todayISO() { return iso(new Date()); }
  function dayOf(s) { return parseISO(s).getDay(); }
  function uid(prefix) { return prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

  function nextOccurrence(day, fromISO) {
    let d = fromISO;
    for (let i = 0; i < 7; i++) {
      if (dayOf(d) === day) return d;
      d = addDays(d, 1);
    }
    return fromISO;
  }

  function sessionStart(date, time) {
    const d = parseISO(date);
    const t = (time || '00:00').split(':').map(Number);
    d.setHours(t[0], t[1], 0, 0);
    return d;
  }

  function isPast(date, time) { return sessionStart(date, time).getTime() <= Date.now(); }

  function fmtTime(t) {
    if (!t) return '';
    const p = t.split(':').map(Number);
    const h = p[0] % 12 === 0 ? 12 : p[0] % 12;
    return h + ':' + pad(p[1]) + ' ' + (p[0] < 12 ? 'AM' : 'PM');
  }

  function fmtDate(s, long) {
    if (!s) return '';
    return parseISO(s).toLocaleDateString('en-US', long
      ? { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }
      : { weekday: 'short', month: 'short', day: 'numeric' });
  }

  function money(n) {
    const v = Number(n) || 0;
    return 'CA$' + v.toLocaleString('en-US', { minimumFractionDigits: v % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 });
  }

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  function randomChars(n) {
    const out = [];
    const buf = new Uint32Array(n);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(buf);
    else for (let i = 0; i < n; i++) buf[i] = Math.floor(Math.random() * 4294967295);
    for (let i = 0; i < n; i++) out.push(CODE_CHARS[buf[i] % CODE_CHARS.length]);
    return out.join('');
  }

  function generateCode(s) {
    let code;
    do { code = 'LX-' + randomChars(4) + '-' + randomChars(4); }
    while (s.passes.some(p => p.code === code));
    return code;
  }

  function makeRef(s) {
    let ref;
    do { ref = 'LR-' + randomChars(6); }
    while (s.bookings.some(b => b.ref === ref));
    return ref;
  }

  function seed() {
    const t = todayISO();
    const now = new Date().toISOString();
    const classes = [
      { id: 'yin', name: 'Yin Yoga', instructor: 'Angie Grey', schedule: [{ day: 2, time: '18:15' }], duration: 60, capacity: 8, price: 30, passEligible: true, image: PHOTOS.studio, description: 'Long, quiet holds that soften deep connective tissue and settle the nervous system. Suitable for every body.' },
      { id: 'restorative', name: 'Restorative Yoga', instructor: 'Janis Hernandez', schedule: [{ day: 3, time: '18:15' }], duration: 60, capacity: 8, price: 30, passEligible: true, image: PHOTOS.galleryB, description: 'Fully supported postures with bolsters and blankets, inviting deep rest and gentle recovery.' },
      { id: 'gentle', name: 'Gentle Flow', instructor: 'Janis Hernandez', schedule: [{ day: 6, time: '10:00' }, { day: 6, time: '11:30' }], duration: 75, capacity: 8, price: 30, passEligible: true, image: PHOTOS.lakeB, description: 'A soft, breath-led flow that builds strength and mobility at an easy, unhurried pace.' },
      { id: 'private', name: 'Private Yoga', instructor: 'Janis Hernandez', schedule: [{ day: 2, time: '10:00' }, { day: 3, time: '10:00' }, { day: 4, time: '10:00' }, { day: 4, time: '13:00' }, { day: 5, time: '10:00' }, { day: 5, time: '13:00' }], duration: 60, capacity: 1, price: 65, passEligible: false, image: PHOTOS.galleryA, description: 'One-on-one practice shaped around your body, your goals and your pace.' },
      { id: 'sound', name: 'Sound Healing Session', instructor: 'Janis Hernandez', schedule: [{ day: 5, time: '19:00' }], duration: 60, capacity: 8, price: 30, passEligible: true, image: PHOTOS.sound, description: 'Rest on the mat as singing bowls and gentle vibration guide you into deep stillness.' }
    ];

    const passes = [
      { code: 'LX-7QK4-M2PD', passId: 'flexi-8', name: 'Flexi 8 Pass', visitsTotal: 8, visitsLeft: 7, holder: 'Hannah Moreau', email: 'hannah.moreau@example.com', purchasedAt: addDays(t, -12), status: 'active', bookingId: 'b_seed_pass1' },
      { code: 'LX-R8TW-3HNC', passId: 'flexi-4', name: 'Flexi 4 Pass', visitsTotal: 4, visitsLeft: 4, holder: 'Owen Clarke', email: 'owen.clarke@example.com', purchasedAt: addDays(t, -3), status: 'active', bookingId: 'b_seed_pass2' }
    ];

    const fri = nextOccurrence(5, t);
    const tue = nextOccurrence(2, t);
    const wed = nextOccurrence(3, t);
    const sat = nextOccurrence(6, t);
    const thu = nextOccurrence(4, t);

    const people = [
      ['Hannah Moreau', 'hannah.moreau@example.com', '250-555-0141'],
      ['Owen Clarke', 'owen.clarke@example.com', '250-555-0178'],
      ['Priya Natarajan', 'priya.n@example.com', '250-555-0112'],
      ['Liam Baptiste', 'liam.baptiste@example.com', '778-555-0190'],
      ['Sofia Lindqvist', 'sofia.l@example.com', '250-555-0163'],
      ['Marcus Bell', 'marcus.bell@example.com', '778-555-0127'],
      ['Chloe Tanaka', 'chloe.tanaka@example.com', '250-555-0105'],
      ['Isabel Duarte', 'isabel.duarte@example.com', '778-555-0154']
    ];

    const bookings = [];
    let n = 0;
    function add(kind, itemId, date, time, person, extra) {
      n += 1;
      const b = Object.assign({
        id: 'b_seed_' + n,
        ref: 'LR-' + ['K7Q2MA', 'P4X9TD', 'H2N6WB', 'Z8C3LR', 'M5V7QE', 'T9J4KS', 'D3R8NF', 'W6B2HP', 'Q8L5YC', 'F2M9GA', 'C7T3VD', 'N4K8RX', 'B9P2JE', 'X5H7LM', 'G3W6TQ', 'R2D9NB', 'V8F4KC', 'J6Q3XP', 'E4N7WZ', 'S9C2MH'][n % 20],
        kind: kind, itemId: itemId, date: date, time: time, houseId: '', checkout: '',
        name: person[0], email: person[1], phone: person[2], notes: '',
        price: 30, passCode: '', issuedCode: '', paidWith: 'card', status: 'confirmed', createdAt: now
      }, extra || {});
      bookings.push(b);
    }

    add('class', 'sound', fri, '19:00', people[2]);
    add('class', 'sound', fri, '19:00', people[3]);
    add('class', 'sound', fri, '19:00', people[4], { status: 'new' });
    add('class', 'sound', fri, '19:00', people[5]);
    add('class', 'sound', fri, '19:00', people[6], { status: 'new', notes: 'First time at a sound session.' });
    add('class', 'yin', tue, '18:15', people[0], { price: 0, passCode: 'LX-7QK4-M2PD', paidWith: 'pass' });
    add('class', 'yin', tue, '18:15', people[7]);
    add('class', 'yin', tue, '18:15', people[3], { status: 'new' });
    add('class', 'restorative', wed, '18:15', people[4]);
    add('class', 'restorative', wed, '18:15', people[6]);
    add('class', 'gentle', sat, '10:00', people[1]);
    add('class', 'gentle', sat, '10:00', people[2]);
    add('class', 'gentle', sat, '10:00', people[5], { status: 'new' });
    add('class', 'gentle', sat, '11:30', people[7]);
    add('class', 'private', thu, '10:00', people[3], { price: 65, notes: 'Lower back focus, please.' });
    add('stay', 'retreat-for-2', addDays(fri, 7), '', people[5], {
      houseId: 'willow', checkout: addDays(fri, 9), price: 779, guests: 2, nights: 2,
      included: { id: 'sound-healing', name: 'Private sound healing session', when: 'Second morning' },
      extras: [{ id: 'breakfast', name: 'Breakfast basket for two', qty: 2, unitPrice: 45, total: 90 }, { id: 'dinner', name: 'Lakeside dinner for two', qty: 1, unitPrice: 90, total: 90 }],
      classes: [],
      lines: [
        { label: 'Retreat for 2, 2 nights for two guests', qty: 2, amount: 599 },
        { label: 'Private sound healing session (included)', qty: 1, amount: 0 },
        { label: 'Breakfast basket for two × 2', qty: 2, amount: 90 },
        { label: 'Lakeside dinner for two', qty: 1, amount: 90 }
      ],
      notes: 'Celebrating our anniversary. Vegetarian dinner, please.'
    });
    add('pass', 'flexi-8', addDays(t, -12), '', people[0], { id: 'b_seed_pass1', price: 110, issuedCode: 'LX-7QK4-M2PD' });
    add('pass', 'flexi-4', addDays(t, -3), '', people[1], { id: 'b_seed_pass2', price: 60, issuedCode: 'LX-R8TW-3HNC' });

    return {
      version: VERSION,
      classes: classes,
      passes: passes,
      bookings: bookings,
      messages: [
        { id: 'm_seed_1', name: 'Rebecca Holt', email: 'rebecca.holt@example.com', subject: 'Chakra Balancing', message: 'Hello Janis, I would love to book a Chakra Balancing session for my birthday next month. Do you have any Saturday availability?', createdAt: addDays(t, -1) + 'T10:24:00', read: false },
        { id: 'm_seed_2', name: 'Daniel Ruiz', email: 'daniel.ruiz@example.com', subject: 'Retreat for 2', message: 'We are planning an anniversary weekend. Is the hot tub available year-round?', createdAt: addDays(t, -2) + 'T16:02:00', read: true }
      ],
      subscribers: [
        { id: 's_seed_1', name: 'Emma Fraser', email: 'emma.fraser@example.com', createdAt: addDays(t, -6) },
        { id: 's_seed_2', name: 'Noah Kim', email: 'noah.kim@example.com', createdAt: addDays(t, -4) },
        { id: 's_seed_3', name: 'Grace Okafor', email: 'grace.okafor@example.com', createdAt: addDays(t, -1) }
      ],
      closures: { dates: [], weekdays: [0, 1], sessions: [] },
      extras: [
        { id: 'breakfast', name: 'Breakfast basket for two', description: 'Fresh local breakfast left at your door each morning.', price: 45, unit: 'per morning', max: 1, perNight: true, active: true },
        { id: 'dinner', name: 'Lakeside dinner for two', description: 'A seasonal home-style dinner served at your house.', price: 90, unit: 'per evening', max: 1, perNight: true, active: true },
        { id: 'picnic', name: 'Dock picnic for two', description: 'A packed lunch to enjoy on the dock by the water.', price: 55, unit: 'each', max: 2, active: true },
        { id: 'extra-private', name: 'Extra private yoga class', description: 'Another one-on-one class with Janis during your stay.', price: 65, unit: 'per class', max: 2, active: true },
        { id: 'chakra', name: 'Chakra Balancing', description: 'Two hours with tuning forks, crystal bowls and soft drumming.', price: 165, unit: 'per session', max: 1, active: true }
      ],
      notices: [
        { id: 'n_seed_1', kind: 'announcement', title: 'Friday evening sound healing', text: 'Join Janis every Friday at 7:00 PM for a restful group sound healing session by the lake. Eight mats per session, so reserve yours early.', author: '', visible: true },
        { id: 'n_seed_2', kind: 'quote', title: '', text: 'Saying you’re not flexible enough for yoga is like saying you’re too dirty to take a bath.', author: 'Unknown', visible: true },
        { id: 'n_seed_3', kind: 'quote', title: '', text: 'I’ve learned that home isn’t a place, it’s a feeling.', author: 'Cecelia Ahern', visible: true }
      ]
    };
  }

  function readRaw() {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (!raw) return null;
      const s = JSON.parse(raw);
      return s && s.version === VERSION ? s : null;
    } catch (e) {
      return null;
    }
  }

  function persist(s) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(s));
    } catch (e) {
      throw new Error('The browser storage is full. Try a smaller photo or reset the data.');
    }
  }

  function load() {
    const s = readRaw();
    if (s) return s;
    const fresh = seed();
    try { persist(fresh); } catch (e) { return fresh; }
    return fresh;
  }

  function update(fn) {
    const s = load();
    const result = fn(s);
    persist(s);
    return result;
  }

  function reset() {
    const s = seed();
    persist(s);
    return s;
  }

  function subscribe(cb) {
    window.addEventListener('storage', function (e) {
      if (e.key === KEY || e.key === null) cb(load());
    });
  }

  function classById(s, id) { return s.classes.find(c => c.id === id); }
  function passById(id) { return PASSES.find(p => p.id === id); }
  function houseById(id) { return STAY.houses.find(h => h.id === id); }

  function isClosed(s, classId, date, time) {
    const c = s.closures;
    if (c.dates.indexOf(date) !== -1) return true;
    if (c.weekdays.indexOf(dayOf(date)) !== -1) return true;
    return c.sessions.some(x => x.classId === classId && x.date === date && x.time === time);
  }

  function seatsTaken(s, classId, date, time) {
    return s.bookings.filter(b => b.kind === 'class' && b.status !== 'cancelled' && b.itemId === classId && b.date === date && b.time === time)
      .reduce((n, b) => n + (b.guests || 1), 0);
  }

  function upcomingSessions(s, cls, days) {
    const out = [];
    const t = todayISO();
    for (let i = 0; i < days; i++) {
      const d = addDays(t, i);
      const wd = dayOf(d);
      cls.schedule.filter(x => x.day === wd).sort((a, b) => a.time.localeCompare(b.time)).forEach(x => {
        if (isPast(d, x.time)) return;
        const taken = seatsTaken(s, cls.id, d, x.time);
        out.push({ classId: cls.id, date: d, time: x.time, taken: taken, capacity: cls.capacity, left: Math.max(0, cls.capacity - taken), closed: isClosed(s, cls.id, d, x.time) });
      });
    }
    return out;
  }

  function sessionsOn(s, date) {
    const wd = dayOf(date);
    const out = [];
    s.classes.forEach(c => {
      c.schedule.filter(x => x.day === wd).forEach(x => {
        out.push({ cls: c, date: date, time: x.time, taken: seatsTaken(s, c.id, date, x.time), closed: isClosed(s, c.id, date, x.time) });
      });
    });
    return out.sort((a, b) => a.time.localeCompare(b.time));
  }

  function stayNights(n) { return Math.max(STAY.minNights, Math.min(STAY.maxNights, Math.round(Number(n) || STAY.nights))); }
  function stayPrice(n) { return Math.round(STAY.perNight * stayNights(n) * 100) / 100; }
  function stayGuests(n) { const v = Number(n); return Math.max(1, Math.min(STAY.maxGuests, Math.round(isNaN(v) ? STAY.guests : v))); }
  function extraGuestCost(guests, nights) { return Math.max(0, stayGuests(guests) - STAY.guests) * stayNights(nights) * STAY.extraGuestPerNight; }
  function extraMax(e, nights, guests) { return e.perNight ? e.max * stayNights(nights) * Math.ceil(stayGuests(guests) / 2) : e.max; }

  function stayAvailability(s, checkin, nights) {
    const n = stayNights(nights);
    const checkout = addDays(checkin, n);
    const overlapping = s.bookings.filter(b => b.kind === 'stay' && b.status !== 'cancelled' && b.date < checkout && b.checkout > checkin);
    const free = Math.max(0, STAY.units - overlapping.length);
    let closed = false;
    for (let i = 0; i < n; i++) {
      if (s.closures.dates.indexOf(addDays(checkin, i)) !== -1) closed = true;
    }
    const houses = {};
    STAY.houses.forEach(h => {
      houses[h.id] = !closed && free > 0 && !overlapping.some(b => b.houseId === h.id);
    });
    return { checkout: checkout, free: closed ? 0 : free, closed: closed, houses: houses };
  }

  function fail(msg) { const e = new Error(msg); e.userFacing = true; return e; }

  function checkPass(s, code, cls) {
    const c = String(code || '').trim().toUpperCase();
    const p = s.passes.find(x => x.code === c);
    if (!p) throw fail('We couldn’t find that pass code. Please check it and try again.');
    if (p.status !== 'active') throw fail('This pass is no longer active.');
    if (p.visitsLeft <= 0) throw fail('This pass has no visits left.');
    if (cls && cls.passEligible === false) throw fail('Flexi passes can be used for group classes only.');
    return p;
  }

  function createBooking(s, input) {
    const email = String(input.email || '').trim().toLowerCase();
    const b = {
      id: uid('b'), ref: makeRef(s), kind: input.kind, itemId: input.itemId,
      date: input.date || '', time: input.time || '', houseId: input.houseId || '', checkout: '',
      name: String(input.name || '').trim(), email: email, phone: String(input.phone || '').trim(), notes: String(input.notes || '').trim(),
      price: 0, passCode: '', issuedCode: '', paidWith: 'card', status: 'new', createdAt: new Date().toISOString()
    };
    if (input.kind === 'class') {
      const c = classById(s, input.itemId);
      if (!c) throw fail('This class is no longer available.');
      if (!c.schedule.some(x => x.day === dayOf(b.date) && x.time === b.time)) throw fail('This session is no longer on the schedule.');
      if (isPast(b.date, b.time)) throw fail('This session has already started. Please choose another date.');
      if (isClosed(s, c.id, b.date, b.time)) throw fail('This session is closed. Please choose another date.');
      if (seatsTaken(s, c.id, b.date, b.time) >= c.capacity) throw fail('This session has just filled up. Please choose another date.');
      if (s.bookings.some(o => o.kind === 'class' && o.status !== 'cancelled' && o.itemId === c.id && o.date === b.date && o.time === b.time && o.email === email)) {
        throw fail('You already have a booking for this session.');
      }
      b.price = c.price;
      if (input.passCode) {
        const p = checkPass(s, input.passCode, c);
        p.visitsLeft -= 1;
        b.passCode = p.code;
        b.price = 0;
        b.paidWith = 'pass';
      }
    } else if (input.kind === 'pass') {
      const p = passById(input.itemId);
      if (!p) throw fail('This pass is no longer available.');
      b.price = p.price;
      b.date = todayISO();
      const code = generateCode(s);
      b.issuedCode = code;
      s.passes.push({ code: code, passId: p.id, name: p.name, visitsTotal: p.visits, visitsLeft: p.visits, holder: b.name, email: email, purchasedAt: b.date, status: 'active', bookingId: b.id });
    } else if (input.kind === 'stay') {
      if (!b.date || b.date <= todayISO()) throw fail('Please choose a check-in date from tomorrow onward.');
      const o = input.stay || {};
      b.nights = stayNights(o.nights);
      const a = stayAvailability(s, b.date, b.nights);
      if (a.closed) throw fail('The retreat is closed on these dates. Please choose other dates.');
      if (a.free <= 0) throw fail('All retreat houses are booked for these dates. Please choose other dates.');
      if (!a.houses[b.houseId]) throw fail('That house is already booked for these dates. Please choose another house.');
      b.checkout = a.checkout;
      b.guests = stayGuests(o.guests);
      const inc = STAY.includedOptions.find(x => x.id === o.included) || STAY.includedOptions[0];
      b.included = { id: inc.id, name: inc.name, when: STAY.includedTimes.indexOf(o.includedWhen) !== -1 ? o.includedWhen : STAY.includedTimes[1] };
      b.lines = [{ label: STAY.name + ', ' + b.nights + ' nights, ' + b.guests + (b.guests === 1 ? ' guest' : ' guests'), qty: b.nights, amount: stayPrice(b.nights) }];
      if (b.guests > STAY.guests) b.lines.push({ label: (b.guests - STAY.guests === 1 ? 'Extra guest' : 'Extra guests') + ' × ' + (b.guests - STAY.guests) + ' (CA$' + STAY.extraGuestPerNight + ' per guest, per night)', qty: b.guests - STAY.guests, amount: extraGuestCost(b.guests, b.nights) });
      b.lines.push({ label: inc.name + ' (included)', qty: 1, amount: 0 });
      b.extras = [];
      (o.extras || []).forEach(x => {
        const e = (s.extras || []).find(y => y.id === x.id && y.active);
        const qty = Math.max(0, Math.min(e ? extraMax(e, b.nights, b.guests) : 0, Math.round(Number(x.qty) || 0)));
        if (!e || !qty) return;
        b.extras.push({ id: e.id, name: e.name, qty: qty, unitPrice: e.price, total: e.price * qty });
        b.lines.push({ label: e.name + (qty > 1 ? ' × ' + qty : ''), qty: qty, amount: e.price * qty });
      });
      b.classes = [];
      (o.classes || []).forEach(key => {
        const p = String(key).split('|');
        const c = classById(s, p[0]);
        if (!c || c.capacity < b.guests) throw fail('One of the selected classes is no longer available.');
        if (p[1] < b.date || p[1] > b.checkout || isPast(p[1], p[2])) throw fail('A selected class is outside your stay dates.');
        if (isClosed(s, c.id, p[1], p[2])) throw fail(c.name + ' on ' + fmtDate(p[1]) + ' is closed. Please remove it.');
        if (seatsTaken(s, c.id, p[1], p[2]) + b.guests > c.capacity) throw fail(c.name + ' on ' + fmtDate(p[1]) + ' no longer has room for ' + b.guests + (b.guests === 1 ? ' guest' : ' guests') + '. Please remove it.');
        const child = {
          id: uid('b'), ref: makeRef(s), kind: 'class', itemId: c.id, date: p[1], time: p[2], houseId: '', checkout: '',
          name: b.name, email: email, phone: b.phone, notes: 'Part of ' + STAY.name + ' ' + b.ref,
          price: c.price * b.guests, guests: b.guests, parentId: b.id, passCode: '', issuedCode: '', paidWith: 'card', status: 'new', createdAt: b.createdAt
        };
        s.bookings.push(child);
        b.classes.push({ classId: c.id, name: c.name, date: p[1], time: p[2], guests: b.guests, total: child.price, bookingId: child.id });
        b.lines.push({ label: c.name + ', ' + fmtDate(p[1]) + ' at ' + fmtTime(p[2]) + ' (' + b.guests + (b.guests === 1 ? ' guest)' : ' guests)'), qty: b.guests, amount: child.price });
      });
      b.price = Math.round(b.lines.reduce((sum, l) => sum + l.amount, 0) * 100) / 100;
    } else {
      throw fail('Please choose what you would like to book.');
    }
    s.bookings.push(b);
    return b;
  }

  function cancelBooking(s, id) {
    const b = s.bookings.find(x => x.id === id);
    if (!b || b.status === 'cancelled') return b;
    b.status = 'cancelled';
    b.cancelledAt = new Date().toISOString();
    if (b.passCode) {
      const p = s.passes.find(x => x.code === b.passCode);
      if (p && p.status === 'active') p.visitsLeft = Math.min(p.visitsTotal, p.visitsLeft + 1);
    }
    s.bookings.forEach(x => {
      if (x.parentId === b.id && x.status !== 'cancelled') { x.status = 'cancelled'; x.cancelledAt = b.cancelledAt; }
    });
    if (b.kind === 'pass' && b.issuedCode) {
      const p = s.passes.find(x => x.code === b.issuedCode);
      if (p) p.status = 'void';
    }
    return b;
  }

  function customerCanCancel(b) {
    if (!b || b.status === 'cancelled' || b.kind === 'pass') return false;
    const start = sessionStart(b.date, b.kind === 'stay' ? '15:00' : b.time);
    return start.getTime() - Date.now() > 24 * 3600 * 1000;
  }

  function extrasText(b) {
    if (b.kind !== 'stay') return '';
    const parts = [];
    if (b.included) parts.push(b.included.name + ', ' + b.included.when.toLowerCase());
    (b.extras || []).forEach(e => parts.push(e.name + (e.qty > 1 ? ' × ' + e.qty : '')));
    (b.classes || []).forEach(c => parts.push(c.name + ' ' + fmtDate(c.date) + ' ' + fmtTime(c.time)));
    return parts.join('; ');
  }

  function itemName(s, b) {
    if (b.kind === 'class') { const c = classById(s, b.itemId); return (c ? c.name : 'Class') + ((b.guests || 1) > 1 ? ' (' + b.guests + ' guests)' : ''); }
    if (b.kind === 'pass') { const p = passById(b.itemId); return p ? p.name : 'Flexi Pass'; }
    if (b.kind === 'stay') { const h = houseById(b.houseId); return STAY.name + (h ? ', ' + h.name : ''); }
    return '';
  }

  function whenText(b) {
    if (b.kind === 'class') return fmtDate(b.date) + ' at ' + fmtTime(b.time);
    if (b.kind === 'stay') return fmtDate(b.date) + ' – ' + fmtDate(b.checkout);
    return 'Purchased ' + fmtDate(b.date);
  }

  function csv(headers, rows) {
    const q = v => {
      const t = String(v == null ? '' : v);
      return /[",\r\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
    };
    return '﻿' + [headers].concat(rows).map(r => r.map(q).join(',')).join('\r\n');
  }

  function download(filename, content) {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function guardImages(root) {
    (root || document).querySelectorAll('img[data-photo]').forEach(img => {
      if (img.dataset.guarded) return;
      img.dataset.guarded = '1';
      const failImg = () => { img.classList.add('is-missing'); img.removeAttribute('src'); };
      if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) failImg();
      img.addEventListener('error', failImg, { once: true });
    });
  }

  window.LX = {
    KEY, PHOTOS, BUSINESS, HOURS, HEALING, PASSES, DROP_IN, STAY, TESTIMONIALS, POLICY, DAY_NAMES, DAY_SHORT,
    iso, parseISO, addDays, todayISO, dayOf, uid, fmtTime, fmtDate, money, esc, isPast, sessionStart,
    load, update, reset, subscribe, classById, passById, houseById, isClosed, seatsTaken,
    upcomingSessions, sessionsOn, stayAvailability, stayNights, stayPrice, stayGuests, extraGuestCost, extraMax, checkPass, createBooking, cancelBooking,
    customerCanCancel, itemName, whenText, extrasText, csv, download, guardImages, fail
  };
})();

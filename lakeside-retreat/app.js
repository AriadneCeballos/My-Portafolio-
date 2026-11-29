(function () {
  'use strict';

  const L = window.LX;
  const esc = L.esc;
  let state = L.load();

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const ICON = {
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    user: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    users: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5.5 6.5-5.5s5.5 2 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5c2 .6 3.3 2.4 4 5.5"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5"/></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3.5h3.5l1.5 4.5-2.2 1.4a12 12 0 0 0 6.8 6.8l1.4-2.2 4.5 1.5V19a2 2 0 0 1-2 2A16.5 16.5 0 0 1 3 5.5a2 2 0 0 1 2-2z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5l8.5 7 8.5-7"/></svg>',
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-7.5H16l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7.3A4.7 4.7 0 1 0 12 16.7 4.7 4.7 0 0 0 12 7.3zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm6-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0zM21 8.1c-.1-1.6-.4-3-1.6-4.1S16.9 2.5 15.3 2.4c-1.6-.1-5.1-.1-6.6 0-1.6.1-3 .4-4.1 1.6S3.1 6.5 3 8.1c-.1 1.6-.1 6.2 0 7.8.1 1.6.4 3 1.6 4.1s2.5 1.5 4.1 1.6c1.6.1 5.1.1 6.6 0 1.6-.1 3-.4 4.1-1.6s1.5-2.5 1.6-4.1c.1-1.6.1-6.2 0-7.8zM19.1 17.6a2.9 2.9 0 0 1-1.6 1.6c-1.1.4-3.8.3-5.5.3s-4.4.1-5.5-.3a2.9 2.9 0 0 1-1.6-1.6c-.4-1.1-.3-3.8-.3-5.6s-.1-4.5.3-5.6a2.9 2.9 0 0 1 1.6-1.6C7.6 4.4 10.3 4.5 12 4.5s4.4-.1 5.5.3a2.9 2.9 0 0 1 1.6 1.6c.4 1.1.3 3.8.3 5.6s.1 4.5-.3 5.6z"/></svg>',
    map: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4L3.5 6v14L9 18l6 2 5.5-2V4L15 6z"/><path d="M9 4v14M15 6v14"/></svg>'
  };

  const CHAKRA = ['#C0392B', '#E07B39', '#E9C046', '#4E9A62', '#3E7CB1', '#4B4A9C', '#8A5AA8'];

  function toast(msg, isError) {
    const t = document.createElement('div');
    t.className = 'toast' + (isError ? ' toast--error' : '');
    t.textContent = msg;
    $('#toasts').appendChild(t);
    setTimeout(() => t.remove(), 4200);
  }

  function smoothTo(el) {
    el.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
  }

  function photo(src, alt, lazy) {
    return '<div class="photo"><img data-photo src="' + esc(src) + '" alt="' + esc(alt) + '"' + (lazy === false ? '' : ' loading="lazy"') + '></div>';
  }

  function setupStatic() {
    const P = L.PHOTOS;
    const B = L.BUSINESS;
    $('#hero-img').src = P.hero;
    $('#stay-img').src = P.dock;
    $('#janis-img').src = P.janis;
    $('#angie-img').src = P.angie;
    $('#healing-img').src = P.sound;

    const logo = $('#footer-logo');
    logo.addEventListener('error', () => { logo.hidden = true; $('#footer-logo-text').hidden = false; }, { once: true });
    logo.src = P.logo;

    const rating = $('#rating-link');
    rating.href = B.maps;
    $('#rating-stars').innerHTML = ICON.star.repeat(5);
    $('#rating-text').textContent = B.rating + ' from ' + B.reviews + ' reviews on Google';
    rating.setAttribute('aria-label', 'Rated ' + B.rating + ' out of 5 from ' + B.reviews + ' Google reviews, opens Google Maps in a new tab');

    $('#healing-grid').innerHTML = L.HEALING.map(h => (
      '<li class="menu-item">' +
        '<div class="menu-line"><h3>' + esc(h.name) + '</h3><span class="menu-price"><small>from</small>' + L.money(h.from) + '</span></div>' +
        '<p class="menu-meta">' + esc(h.duration) +
          (h.chakra ? '<span class="chakra-strip" role="img" aria-label="The seven chakra colours, root to crown">' + CHAKRA.map(c => '<span style="background:' + c + '"></span>').join('') + '</span>' : '') + '</p>' +
        '<p>' + esc(h.description) + '</p>' +
        '<button class="btn btn--line btn--sm" type="button" data-enquire="' + esc(h.name) + '">Ask about this session<span class="sr-only">: ' + esc(h.name) + '</span></button>' +
      '</li>'
    )).join('');

    $('#pass-grid').innerHTML =
      '<article class="pass"><h3>Drop-in</h3><div class="price">' + L.money(L.DROP_IN) + '</div>' +
        '<p>One group class, booked when it suits you.</p>' +
        '<button class="btn btn--line" type="button" data-book>Book a class</button></article>' +
      L.PASSES.map((p, i) => (
        '<article class="pass' + (i === 1 ? ' pass--best' : '') + '">' +
          '<h3>' + esc(p.name) + '</h3>' +
          '<div class="price">' + L.money(p.price) + '</div>' +
          '<p>' + p.visits + ' group classes, ' + L.money(Math.round(p.price / p.visits * 100) / 100) + ' each.</p>' +
          '<button class="btn" type="button" data-book-pass="' + p.id + '">Buy the ' + esc(p.name) + '</button>' +
        '</article>'
      )).join('');

    const S = L.STAY;
    $('#stay-price').textContent = L.money(S.perNight);
    $('#stay-sub').textContent = 'a night for two guests, up to four. Extra guests CA$' + S.extraGuestPerNight + ' per guest, per night. ' + L.money(S.price) + ' for the ' + S.minNights + '-night minimum.';
    $('#stay-includes').innerHTML = S.includes.map(i => '<li>' + ICON.check + '<span>' + esc(i) + '</span></li>').join('');
    $('#house-grid').innerHTML = S.houses.map(h => (
      '<article class="house">' + photo(h.photo, h.name + ' at Lakeside Retreat') +
      '<h3>' + esc(h.name) + '</h3><p>' + esc(h.description) + '</p>' +
      '<button class="btn btn--line btn--sm" type="button" data-book-house="' + h.id + '">Reserve ' + esc(h.name) + '</button></article>'
    )).join('');
    $('#gallery').innerHTML = [
      [P.lakeA, 'The lake at Lakeside Retreat'],
      [P.galleryC, 'A quiet corner of the retreat'],
      [P.galleryD, 'The grounds at Lakeside Retreat'],
      [P.lakeB, 'Morning light over the water']
    ].map(g => photo(g[0], g[1])).join('');

    $('#reviews-number').textContent = B.rating;
    $('#reviews-stars').innerHTML = ICON.star.repeat(5);
    $('#reviews-count').textContent = 'Average rating from ' + B.reviews + ' reviews on Google';
    const all = $('#reviews-all');
    all.href = B.maps;
    all.innerHTML = 'Read all ' + B.reviews + ' reviews<span class="sr-only"> on Google Maps (opens in a new tab)</span>';
    $('#reviews-write').href = B.reviewUrl;
    $('#testimonial-grid').innerHTML = L.TESTIMONIALS.map(t => (
      '<figure class="review-card">' +
        '<div class="stars" role="img" aria-label="5 out of 5 stars">' + ICON.star.repeat(5) + '</div>' +
        '<blockquote>“' + esc(t.text) + '”</blockquote>' +
        '<figcaption><span class="review-avatar" aria-hidden="true">' + esc(t.name.charAt(0)) + '</span><span><strong>' + esc(t.name) + '</strong><span>Google review</span></span></figcaption>' +
      '</figure>'
    )).join('');

    const today = L.DAY_NAMES[new Date().getDay()];
    $('#hours-body').innerHTML = L.HOURS.map(h => (
      '<tr' + (h.day === today ? ' class="is-today"' : '') + '><th scope="row">' + h.day + (h.day === today ? ' <span class="sr-only">(today)</span>' : '') + '</th><td>' + esc(h.hours) + '</td></tr>'
    )).join('');

    $('#contact-list').innerHTML =
      '<li><strong>Address</strong><div>' + esc(B.street) + '<br>' + esc(B.city) + '<br><a href="' + esc(B.maps) + '" target="_blank" rel="noopener">Open in Google Maps<span class="sr-only"> (opens in a new tab)</span></a></div></li>' +
      '<li><strong>Phone</strong><div><a href="' + B.phoneHref + '">' + esc(B.phone) + '</a></div></li>' +
      '<li><strong>Email</strong><div><a href="mailto:' + esc(B.email) + '">' + esc(B.email) + '</a></div></li>' +
      '<li><strong>Follow</strong><div><a href="' + esc(B.instagram) + '" target="_blank" rel="noopener">Instagram ' + esc(B.instagramHandle) + '</a><br><a href="' + esc(B.facebook) + '" target="_blank" rel="noopener">Facebook</a></div></li>';

    $('#social').innerHTML =
      '<a href="' + esc(B.instagram) + '" target="_blank" rel="noopener" aria-label="Instagram, opens in a new tab">' + ICON.instagram + '</a>' +
      '<a href="' + esc(B.facebook) + '" target="_blank" rel="noopener" aria-label="Facebook, opens in a new tab">' + ICON.facebook + '</a>' +
      '<a href="' + esc(B.maps) + '" target="_blank" rel="noopener" aria-label="Google Maps, opens in a new tab"><svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:1.8"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg></a>';

    $('#footer-visit').innerHTML =
      '<li>' + esc(B.street) + '<br>' + esc(B.city) + '</li>' +
      '<li><a href="' + B.phoneHref + '">' + esc(B.phone) + '</a></li>' +
      '<li><a href="mailto:' + esc(B.email) + '">' + esc(B.email) + '</a></li>';

    $('#footer-copy').textContent = '© ' + new Date().getFullYear() + ' Lakeside Retreat, Langford, BC, Canada';
    $('#footer-policy').textContent = L.POLICY;
    $('#policy-contact').textContent = L.POLICY;

    L.guardImages();
  }

  function scheduleText(c) {
    if (c.capacity === 1) return 'By appointment, Tuesday to Friday';
    const days = {};
    c.schedule.forEach(s => { (days[s.day] = days[s.day] || []).push(s.time); });
    return Object.keys(days).map(Number).sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7))
      .map(d => L.DAY_NAMES[d] + 's at ' + days[d].sort().map(L.fmtTime).join(' and ')).join('; ');
  }

  function spotsText(left, closed) {
    if (closed) return '<span class="spots spots--none">Closed</span>';
    if (left === 0) return '<span class="spots spots--none">Full</span>';
    return '<span class="spots' + (left <= 2 ? ' spots--low' : '') + '">' + left + (left === 1 ? ' spot' : ' spots') + ' left</span>';
  }

  function renderWeek() {
    const rows = [];
    state.classes.filter(c => c.capacity > 1).forEach(c => {
      L.upcomingSessions(state, c, 7).forEach(s => rows.push({ c: c, s: s }));
    });
    rows.sort((a, b) => (a.s.date + a.s.time).localeCompare(b.s.date + b.s.time));
    $('#week-list').innerHTML = rows.length ? rows.map(r => {
      const d = L.parseISO(r.s.date);
      const open = !r.s.closed && r.s.left > 0;
      return '<li class="week-row">' +
        '<div class="week-date"><b>' + d.getDate() + '</b><span>' + esc(d.toLocaleDateString('en-US', { weekday: 'short', month: 'short' })) + '</span></div>' +
        '<div class="week-class">' + esc(r.c.name) + '<span>' + L.fmtTime(r.s.time) + ' with ' + esc(r.c.instructor) + '</span></div>' +
        '<div class="week-side">' + spotsText(r.s.left, r.s.closed) +
          (open ? '<button class="btn btn--sm" type="button" data-book-session="' + esc(r.c.id + '|' + r.s.date + '|' + r.s.time) + '">Book<span class="sr-only"> ' + esc(r.c.name) + ', ' + esc(L.fmtDate(r.s.date, true)) + ' at ' + L.fmtTime(r.s.time) + '</span></button>' : '') +
        '</div></li>';
    }).join('') : '<li class="week-empty">No group classes in the next seven days. Private classes can still be booked.</li>';
  }

  function renderClasses() {
    $('#class-grid').innerHTML = state.classes.map(c => {
      const next = L.upcomingSessions(state, c, 28).find(x => !x.closed && x.left > 0);
      const nextText = next ? 'Next opening ' + L.fmtDate(next.date) + ' at ' + L.fmtTime(next.time) + (c.capacity > 1 ? ', ' + next.left + (next.left === 1 ? ' spot' : ' spots') + ' left' : '') : 'Fully booked for the coming weeks';
      return '<article class="class-row">' + photo(c.image, c.name + ' at Lakeside Retreat') +
        '<div>' +
          '<h3>' + esc(c.name) + '</h3>' +
          '<p class="class-facts"><strong>' + esc(scheduleText(c)) + '</strong><br>' + c.duration + ' minutes with ' + esc(c.instructor) + ', ' + (c.capacity === 1 ? 'one-on-one' : 'up to ' + c.capacity + ' people') + '</p>' +
          '<p class="class-desc">' + esc(c.description) + '</p>' +
          '<p class="class-next">' + esc(nextText) + '</p>' +
        '</div>' +
        '<div class="class-aside"><div class="price">' + L.money(c.price) + '</div>' +
          '<button class="btn" type="button" data-book-class="' + esc(c.id) + '">Book<span class="sr-only"> ' + esc(c.name) + '</span></button></div>' +
      '</article>';
    }).join('');
    renderWeek();
    L.guardImages();
  }

  function renderNotices() {
    const anns = state.notices.filter(n => n.kind === 'announcement' && n.visible);
    const band = $('#announcements');
    band.hidden = anns.length === 0;
    $('#notice-list').innerHTML = anns.map(n => (
      '<article class="notice-card">' + (n.title ? '<h2>' + esc(n.title) + '</h2>' : '') + '<p>' + esc(n.text) + '</p></article>'
    )).join('');
    renderQuotes();
  }

  let quoteIndex = 0;
  let quoteTimer = null;
  let quotePaused = false;

  function renderQuotes() {
    const quotes = state.notices.filter(n => n.kind === 'quote' && n.visible);
    const band = $('#quotes');
    band.hidden = quotes.length === 0;
    if (!quotes.length) return;
    if (quoteIndex >= quotes.length) quoteIndex = 0;
    const q = quotes[quoteIndex];
    $('#quote-text').textContent = '“' + q.text + '”';
    $('#quote-author').textContent = q.author || '';
    $('#quote-dots').innerHTML = quotes.length > 1 ? quotes.map((_, i) => (
      '<button type="button" data-quote="' + i + '" aria-label="Show quote ' + (i + 1) + ' of ' + quotes.length + '"' + (i === quoteIndex ? ' aria-current="true"' : '') + '></button>'
    )).join('') : '';
    clearInterval(quoteTimer);
    if (quotes.length > 1 && !reduceMotion.matches) {
      quoteTimer = setInterval(() => {
        if (quotePaused) return;
        quoteIndex = (quoteIndex + 1) % quotes.length;
        renderQuotes();
      }, 9000);
    }
  }

  const FLOWS = {
    class: ['choose', 'date', 'details', 'checkout'],
    pass: ['choose', 'details', 'checkout'],
    stay: ['choose', 'date', 'extras', 'details', 'checkout']
  };
  const STEP_LABELS = { choose: 'Choose', date: 'Date', extras: 'Personalize', details: 'Your details', checkout: 'Checkout' };

  const bk = {};
  function resetBooking() {
    Object.assign(bk, {
      step: 'choose', kind: 'class', itemId: null, date: null, time: null, houseId: null,
      details: { name: '', email: '', phone: '', notes: '' },
      passCode: '', passInfo: null, passError: '',
      stay: { nights: L.STAY.nights, guests: L.STAY.guests, included: L.STAY.includedOptions[0].id, includedWhen: L.STAY.includedTimes[1], extras: {}, classes: [] },
      result: null, error: '', errorStep: null
    });
  }
  resetBooking();

  const modal = $('#booking-modal');

  function flow() { return FLOWS[bk.kind]; }
  function nextStep() { const f = flow(); return f[f.indexOf(bk.step) + 1]; }
  function prevStep() { const f = flow(); return f[f.indexOf(bk.step) - 1]; }

  function openBooking(opts) {
    resetBooking();
    state = L.load();
    if (opts.kind) bk.kind = opts.kind;
    if (opts.itemId) bk.itemId = opts.itemId;
    if (bk.kind === 'stay') bk.itemId = L.STAY.id;
    if (opts.houseId) bk.houseId = opts.houseId;
    if (bk.itemId && opts.skip) bk.step = flow()[1];
    renderBooking();
    if (typeof modal.showModal === 'function') modal.showModal();
    else modal.setAttribute('open', '');
    focusStep();
  }

  function closeBooking() {
    if (typeof modal.close === 'function') modal.close();
    else modal.removeAttribute('open');
  }

  function focusStep() {
    const h = $('#booking-body [data-step-title]');
    if (h) h.focus();
  }

  function currentItem() {
    if (bk.kind === 'class') return L.classById(state, bk.itemId);
    if (bk.kind === 'pass') return L.passById(bk.itemId);
    if (bk.kind === 'stay') return L.STAY;
    return null;
  }

  function activeExtras() { return (state.extras || []).filter(e => e.active); }

  function staySessions() {
    if (!bk.date) return [];
    const checkout = L.addDays(bk.date, bk.stay.nights);
    const out = [];
    state.classes.filter(c => c.capacity > 1).forEach(c => {
      L.upcomingSessions(state, c, 400).forEach(s => {
        if (s.date >= bk.date && s.date <= checkout) out.push({ c: c, s: s, key: c.id + '|' + s.date + '|' + s.time });
      });
    });
    return out.sort((a, b) => (a.s.date + a.s.time).localeCompare(b.s.date + b.s.time));
  }

  function lineItems() {
    const it = currentItem();
    if (!it) return [];
    if (bk.kind === 'class') {
      const lines = [{ label: it.name + (bk.date ? ', ' + L.fmtDate(bk.date) + ' at ' + L.fmtTime(bk.time) : ''), amount: it.price }];
      if (bk.passInfo) lines.push({ label: 'Flexi pass ' + bk.passInfo.code, amount: -it.price });
      return lines;
    }
    if (bk.kind === 'pass') return [{ label: it.name + ', ' + it.visits + ' visits', amount: it.price }];
    const S = L.STAY;
    const g = L.stayGuests(bk.stay.guests);
    const lines = [{ label: S.name + ', ' + bk.stay.nights + ' nights, ' + g + (g === 1 ? ' guest' : ' guests'), amount: L.stayPrice(bk.stay.nights) }];
    if (g > S.guests) lines.push({ label: (g - S.guests === 1 ? 'Extra guest' : 'Extra guests') + ' × ' + (g - S.guests) + ' (CA$' + S.extraGuestPerNight + ' per guest, per night)', amount: L.extraGuestCost(g, bk.stay.nights) });
    const inc = S.includedOptions.find(x => x.id === bk.stay.included);
    if (inc) lines.push({ label: inc.name, amount: 0, note: 'Included' });
    activeExtras().forEach(e => {
      const q = bk.stay.extras[e.id] || 0;
      if (q) lines.push({ label: e.name + (q > 1 ? ' × ' + q : ''), amount: e.price * q });
    });
    const sessions = staySessions();
    bk.stay.classes.forEach(k => {
      const x = sessions.find(s => s.key === k);
      if (x) lines.push({ label: x.c.name + ', ' + L.fmtDate(x.s.date) + ' at ' + L.fmtTime(x.s.time) + ', ' + g + (g === 1 ? ' guest' : ' guests'), amount: x.c.price * g });
    });
    return lines;
  }

  function total() { return Math.round(lineItems().reduce((n, l) => n + l.amount, 0) * 100) / 100; }

  function stepsBar() {
    const f = flow();
    const cur = f.indexOf(bk.step);
    return '<ol class="steps" style="grid-template-columns:repeat(' + f.length + ',1fr)" aria-label="Booking progress">' + f.map((n, i) => {
      const cls = i < cur ? 'is-done' : i === cur ? 'is-current' : '';
      return '<li class="' + cls + '"' + (i === cur ? ' aria-current="step"' : '') + '>' + STEP_LABELS[n] + '</li>';
    }).join('') + '</ol>';
  }

  function stepTitle(t) { return '<h3 tabindex="-1" data-step-title style="outline-offset:4px">' + esc(t) + '</h3>'; }

  function option(name, value, checked, disabled, title, sub, side, type) {
    const id = 'opt-' + name + '-' + String(value).replace(/[^a-z0-9]/gi, '');
    return '<div class="option"><input type="' + (type || 'radio') + '" id="' + id + '" name="' + name + '" value="' + esc(value) + '"' + (checked ? ' checked' : '') + (disabled ? ' disabled' : '') + '>' +
      '<label class="option-card" for="' + id + '"><div><strong>' + esc(title) + '</strong>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</div>' +
      (side ? '<div class="opt-side">' + side + '</div>' : '') + '</label></div>';
  }

  const NEXT_LABELS = { choose: 'Continue', date: 'Continue', extras: 'Continue to your details', details: 'Continue to checkout' };

  function foot(nextDisabled) {
    const back = prevStep();
    const isCheckout = bk.step === 'checkout';
    const t = total();
    const label = isCheckout ? (t > 0 ? 'Pay ' + L.money(t) : 'Confirm booking') : NEXT_LABELS[bk.step];
    return '<div>' + (back ? '<button class="btn btn--line btn--sm" type="button" data-back>Back</button>' : '') + '</div>' +
      '<div class="foot-right">' +
      (!isCheckout && bk.itemId ? '<span class="total">Total<strong>' + L.money(t) + '</strong></span>' : '') +
      '<button class="btn" type="button" data-next' + (nextDisabled ? ' disabled' : '') + '>' + label + '</button></div>';
  }

  function stepReady() {
    if (bk.step === 'choose') return !!bk.itemId;
    if (bk.step === 'date') return bk.kind === 'class' ? !!(bk.date && bk.time) : !!(bk.date && bk.houseId);
    return true;
  }

  function refreshFoot() { $('#booking-foot').innerHTML = foot(!stepReady()); }

  function renderChoose() {
    const tabs = [['class', 'Classes'], ['pass', 'Flexi passes'], ['stay', 'Retreat stay']];
    let list = '';
    if (bk.kind === 'class') {
      list = state.classes.map(c => option('item', c.id, bk.itemId === c.id, false, c.name, scheduleText(c) + ', ' + c.duration + ' min with ' + c.instructor, '<strong>' + L.money(c.price) + '</strong>')).join('');
    } else if (bk.kind === 'pass') {
      list = L.PASSES.map(p => option('item', p.id, bk.itemId === p.id, false, p.name, p.visits + ' visits to any group class', '<strong>' + L.money(p.price) + '</strong>')).join('');
    } else {
      list = option('item', L.STAY.id, true, false, L.STAY.name + ': a lakeside stay for up to four guests', 'Choose your dates, guests and number of nights next (' + L.STAY.minNights + ' nights minimum). A private yoga class or healing session is included, and you can add meals and classes.', '<strong>' + L.money(L.STAY.perNight) + '</strong><span>a night</span>');
    }
    return stepTitle('What would you like to book?') +
      '<div class="segmented" role="group" aria-label="Booking type">' + tabs.map(t => '<button type="button" data-kind="' + t[0] + '" aria-pressed="' + (bk.kind === t[0]) + '">' + t[1] + '</button>').join('') + '</div>' +
      '<fieldset class="options"><legend class="sr-only">Choose an option</legend>' + list + '</fieldset>';
  }

  function renderDate() {
    if (bk.kind === 'class') {
      const c = currentItem();
      const sessions = L.upcomingSessions(state, c, 42);
      const groups = {};
      sessions.forEach(s => { (groups[s.date] = groups[s.date] || []).push(s); });
      const dates = Object.keys(groups).slice(0, c.capacity === 1 ? 10 : 8);
      return stepTitle('Choose a date for ' + c.name) +
        (dates.length ? '<fieldset class="options session-groups"><legend class="sr-only">Available sessions</legend>' + dates.map(d => (
          '<div class="session-group"><h4>' + esc(L.fmtDate(d, true)) + '</h4><div class="options">' +
          groups[d].map(s => {
            const disabled = s.closed || s.left === 0;
            const side = s.closed ? '<span class="chip chip--slate">Closed</span>' : s.left === 0 ? '<span class="chip chip--peach">Full</span>' : '<span class="chip chip--ok">' + s.left + (s.left === 1 ? ' spot' : ' spots') + ' left</span>';
            return option('session', s.date + '|' + s.time, bk.date === s.date && bk.time === s.time, disabled, L.fmtTime(s.time), c.duration + ' min with ' + c.instructor, side);
          }).join('') + '</div></div>'
        )).join('') + '</fieldset>' : '<div class="empty">There are no upcoming sessions for this class right now. Please choose another class.</div>');
    }
    const S = L.STAY;
    const min = L.addDays(L.todayISO(), 1);
    const max = L.addDays(L.todayISO(), 365);
    let houses = '';
    if (bk.date) {
      const a = L.stayAvailability(state, bk.date, bk.stay.nights);
      if (bk.houseId && !a.houses[bk.houseId]) bk.houseId = null;
      houses = '<p style="margin:1rem 0 .4rem"><strong>Check-in:</strong> ' + esc(L.fmtDate(bk.date, true)) + ' from ' + esc(S.checkIn) + '<br><strong>Check-out:</strong> ' + esc(L.fmtDate(a.checkout, true)) + ' by ' + esc(S.checkOut) + '</p>' +
        (a.free === 0 ? '<div class="alert alert--error">' + (a.closed ? 'The retreat is closed on these dates.' : 'All retreat houses are booked for these dates.') + ' Please try another check-in date.</div>' :
          '<fieldset class="options"><legend>Choose your house</legend>' + L.STAY.houses.map(h => option('house', h.id, bk.houseId === h.id, !a.houses[h.id], h.name, h.description, a.houses[h.id] ? '<span class="chip chip--ok">Available</span>' : '<span class="chip chip--peach">Booked</span>')).join('') + '</fieldset>');
    }
    const nightOpts = [];
    for (let n = L.STAY.minNights; n <= L.STAY.maxNights; n++) nightOpts.push('<option value="' + n + '"' + (n === bk.stay.nights ? ' selected' : '') + '>' + n + ' nights, ' + L.money(L.stayPrice(n)) + '</option>');
    const guestOpts = [];
    for (let g = 1; g <= L.STAY.maxGuests; g++) guestOpts.push('<option value="' + g + '"' + (g === L.stayGuests(bk.stay.guests) ? ' selected' : '') + '>' + g + (g === 1 ? ' guest' : ' guests') + '</option>');
    return stepTitle('Choose your dates') +
      '<div class="form-row"><div class="field"><label for="stay-date">Check-in date</label><input type="date" id="stay-date" min="' + min + '" max="' + max + '" value="' + esc(bk.date || '') + '"></div>' +
      '<div class="field"><label for="stay-nights">Nights</label><select id="stay-nights" aria-describedby="stay-nights-hint">' + nightOpts.join('') + '</select><span class="hint" id="stay-nights-hint">' + L.money(L.STAY.perNight) + ' a night for two guests (extra guests CA$' + L.STAY.extraGuestPerNight + ' per guest, per night), ' + L.STAY.minNights + ' nights minimum.</span></div>' +
      '<div class="field"><label for="stay-guests">Guests</label><select id="stay-guests">' + guestOpts.join('') + '</select><span class="hint">Up to four guests. The price covers two; extra guests CA$' + L.STAY.extraGuestPerNight + ' per guest, per night.</span></div></div>' + houses;
  }

  function renderExtras() {
    const S = L.STAY;
    const g = L.stayGuests(bk.stay.guests);
    const sessions = staySessions();
    bk.stay.classes = bk.stay.classes.filter(k => sessions.some(s => s.key === k));
    const included = '<fieldset class="options extras-block"><legend>Your included session</legend>' +
      S.includedOptions.map(o => option('included', o.id, bk.stay.included === o.id, false, o.name, 'Included in your stay', '<span class="chip chip--ok">Included</span>')).join('') +
      '<div class="field" style="margin-top:.4rem"><label for="included-when">Preferred time</label><select id="included-when">' +
      S.includedTimes.map(t => '<option' + (t === bk.stay.includedWhen ? ' selected' : '') + '>' + esc(t) + '</option>').join('') + '</select></div></fieldset>';

    const classes = '<fieldset class="options extras-block"><legend>Join a group class during your stay</legend>' +
      '<p class="hint" style="margin:-.3rem 0 .5rem">Spots are held for your whole party (' + g + (g === 1 ? ' guest' : ' guests') + ').</p>' +
      (sessions.length ? sessions.map(x => {
        const room = !x.s.closed && x.s.left >= g;
        const side = room ? '<strong>' + L.money(x.c.price * g) + '</strong><span>for ' + g + (g === 1 ? ' guest' : ' guests') + '</span>' : '<span class="chip chip--slate">' + (x.s.closed ? 'Closed' : 'Not enough spots') + '</span>';
        return option('stay-class', x.key, bk.stay.classes.indexOf(x.key) !== -1, !room, x.c.name, L.fmtDate(x.s.date) + ' at ' + L.fmtTime(x.s.time) + ' with ' + x.c.instructor, side, 'checkbox');
      }).join('') : '<div class="empty">No group classes fall on these dates. Your included private session is still yours.</div>') + '</fieldset>';

    const extras = activeExtras();
    const food = extras.length ? '<fieldset class="options extras-block"><legend>Food and extra sessions</legend>' + extras.map(e => {
      const q = Math.min(bk.stay.extras[e.id] || 0, L.extraMax(e, bk.stay.nights, g));
      const max = L.extraMax(e, bk.stay.nights, g);
      return '<div class="extra-row' + (q ? ' is-on' : '') + '"><div><strong>' + esc(e.name) + '</strong><span>' + esc(e.description) + '</span><span class="extra-price">' + L.money(e.price) + ' ' + esc(e.unit) + '</span></div>' +
        '<div class="stepper" role="group" aria-label="' + esc(e.name) + ' quantity">' +
          '<button type="button" data-qty="' + esc(e.id) + '" data-delta="-1" aria-label="Remove one ' + esc(e.name) + '"' + (q === 0 ? ' disabled' : '') + '>&minus;</button>' +
          '<output aria-live="polite">' + q + '</output>' +
          '<button type="button" data-qty="' + esc(e.id) + '" data-delta="1" aria-label="Add one ' + esc(e.name) + '"' + (q >= max ? ' disabled' : '') + '>+</button>' +
        '</div></div>';
    }).join('') + '</fieldset>' : '';

    return stepTitle('Personalize your stay') + '<p class="muted" style="margin-top:-.4rem">' + esc(L.houseById(bk.houseId).name) + ', ' + esc(L.fmtDate(bk.date)) + ' to ' + esc(L.fmtDate(L.addDays(bk.date, bk.stay.nights))) + ', ' + bk.stay.nights + ' nights, ' + g + (g === 1 ? ' guest' : ' guests') + '</p>' + included + classes + food;
  }

  function renderDetails() {
    const d = bk.details;
    const c = bk.kind === 'class' ? currentItem() : null;
    if (c && c.passEligible && bk.passCode && !bk.passInfo) {
      try {
        const p = L.checkPass(state, bk.passCode, c);
        bk.passInfo = { code: p.code, visitsLeft: p.visitsLeft, visitsTotal: p.visitsTotal };
        bk.passError = '';
      } catch (err) {
        bk.passError = err.message;
      }
    }
    let passBlock = '';
    if (c && c.passEligible) {
      passBlock = '<fieldset class="summary" style="border:1px solid var(--line)"><legend style="font-weight:700;color:var(--forest);padding:0 .3rem">Have a Flexi pass?</legend>' +
        (bk.passInfo
          ? '<div class="alert alert--ok">Using <span class="mono">' + esc(bk.passInfo.code) + '</span>, ' + bk.passInfo.visitsLeft + ' of ' + bk.passInfo.visitsTotal + ' visits left. This class will be covered.</div><button class="link-btn" type="button" data-remove-pass style="margin-top:.6rem">Pay by card instead</button>'
          : '<div class="inline-form"><div class="field"><label for="bk-pass">Pass code</label><input id="bk-pass" autocomplete="off" spellcheck="false" value="' + esc(bk.passCode) + '"' + (bk.passError ? ' aria-invalid="true" aria-describedby="bk-pass-err"' : '') + '>' + (bk.passError ? '<span class="error-text" id="bk-pass-err">' + esc(bk.passError) + '</span>' : '') + '</div><button class="btn btn--line" type="button" data-apply-pass>Apply pass</button></div>') +
        '</fieldset>';
    }
    const notesLabel = bk.kind === 'stay' ? 'Dietary needs or anything Janis should know (optional)' : 'Notes for Janis (optional)';
    return stepTitle('Your details') +
      '<form class="form" id="details-form" novalidate>' +
        '<div class="form-row">' +
          '<div class="field"><label for="bk-name">Full name</label><input id="bk-name" name="name" autocomplete="name" required value="' + esc(d.name) + '"></div>' +
          '<div class="field"><label for="bk-email">Email</label><input id="bk-email" name="email" type="email" autocomplete="email" required value="' + esc(d.email) + '"></div>' +
        '</div>' +
        '<div class="field"><label for="bk-phone">Phone</label><input id="bk-phone" name="phone" type="tel" autocomplete="tel" required value="' + esc(d.phone) + '"></div>' +
        '<div class="field"><label for="bk-notes">' + notesLabel + '</label><textarea id="bk-notes" name="notes" style="min-height:90px">' + esc(d.notes) + '</textarea></div>' +
        passBlock +
      '</form>';
  }

  function orderSummary() {
    const lines = lineItems();
    let head = '';
    if (bk.kind === 'stay') { const g = L.stayGuests(bk.stay.guests); head = '<p class="order-sub">' + esc(L.houseById(bk.houseId).name) + '<br>' + esc(L.fmtDate(bk.date)) + ' to ' + esc(L.fmtDate(L.addDays(bk.date, bk.stay.nights))) + '<br>' + bk.stay.nights + ' nights, ' + g + (g === 1 ? ' guest' : ' guests') + '</p>'; }
    if (bk.kind === 'class') head = '<p class="order-sub">With ' + esc(currentItem().instructor) + ', ' + currentItem().duration + ' minutes</p>';
    return '<aside class="order" aria-labelledby="order-title"><h4 id="order-title">Your order</h4>' + head +
      '<ul class="order-lines">' + lines.map(l => '<li><span>' + esc(l.label) + '</span><span>' + (l.note ? esc(l.note) : (l.amount < 0 ? '−' + L.money(-l.amount) : L.money(l.amount))) + '</span></li>').join('') + '</ul>' +
      '<div class="order-total"><span>Total</span><strong>' + L.money(total()) + '</strong></div>' +
      '<p class="order-note">Prices in Canadian dollars.</p></aside>';
  }

  function renderCheckout() {
    const t = total();
    const d = bk.details;
    const left =
      (bk.error ? '<div class="alert alert--error" role="alert" style="margin-bottom:1rem">' + esc(bk.error) + (bk.errorStep ? ' <button class="link-btn" type="button" data-goto="' + bk.errorStep + '">Go back and adjust</button>' : '') + '</div>' : '') +
      '<div class="contact-card"><div><strong>' + esc(d.name) + '</strong><span>' + esc(d.email) + '<br>' + esc(d.phone) + '</span></div><button class="link-btn" type="button" data-goto="details">Edit<span class="sr-only"> your details</span></button></div>' +
      (t > 0
        ? '<form class="demo-pay" id="pay-form" novalidate><span class="demo-pay-label">DEMO — no real payment</span>' +
          '<p style="margin:0 0 .9rem;color:var(--muted);font-size:.95rem">A test card is filled in for you. No money is charged and no card details are stored.</p>' +
          '<div class="pay-grid">' +
            '<div class="field"><label for="pay-name">Name on card</label><input id="pay-name" autocomplete="off" required value="' + esc(d.name) + '"></div>' +
            '<div class="field full"><label for="pay-number">Card number</label><input id="pay-number" inputmode="numeric" autocomplete="off" required value="4242 4242 4242 4242"></div>' +
            '<div class="field"><label for="pay-exp">Expiry</label><input id="pay-exp" autocomplete="off" required value="12 / 30"></div>' +
            '<div class="field"><label for="pay-cvc">CVC</label><input id="pay-cvc" inputmode="numeric" autocomplete="off" required value="123"></div>' +
          '</div></form>'
        : '<div class="alert alert--ok">This class is covered by your Flexi pass. One visit will be used from <span class="mono">' + esc(bk.passInfo.code) + '</span>.</div>') +
      '<p class="policy-note">' + esc(L.POLICY) + '</p>';
    return stepTitle('Checkout') + '<div class="checkout"><div>' + left + '</div>' + orderSummary() + '</div>';
  }

  function renderBooking() {
    const body = $('#booking-body');
    const ft = $('#booking-foot');
    modal.classList.toggle('modal--wide', bk.step === 'checkout' || bk.step === 'done');
    if (bk.step === 'done') { renderConfirmation(body, ft); return; }
    const views = { choose: renderChoose, date: renderDate, extras: renderExtras, details: renderDetails, checkout: renderCheckout };
    body.innerHTML = stepsBar() + views[bk.step]();
    ft.innerHTML = foot(!stepReady());
  }

  function bookingLines(b) {
    if (b.lines && b.lines.length) return b.lines.map(l => [l.label, l.amount === 0 && /included/i.test(l.label) ? 'Included' : L.money(l.amount)]);
    const rows = [[L.itemName(state, b), L.money(b.passCode ? 0 : b.price)]];
    return rows;
  }

  function renderConfirmation(body, ft) {
    const b = bk.result;
    const S = state;
    const name = L.itemName(S, b);
    const first = b.name.split(' ')[0];
    const facts = [['Reference', b.ref]];
    if (b.kind === 'class') {
      const c = L.classById(S, b.itemId);
      facts.push(['Date', L.fmtDate(b.date, true)], ['Time', L.fmtTime(b.time)], ['Teacher', c ? c.instructor : '']);
    }
    if (b.kind === 'stay') facts.push(['House', L.houseById(b.houseId).name], ['Check-in', L.fmtDate(b.date, true) + ' from ' + L.STAY.checkIn], ['Check-out', L.fmtDate(b.checkout, true) + ' by ' + L.STAY.checkOut], ['Nights', String(b.nights || 2)], ['Guests', String(b.guests || 2)]);
    if (b.kind === 'pass') facts.push(['Pass code', b.issuedCode], ['Visits', String(L.passById(b.itemId).visits)]);
    if (b.passCode) facts.push(['Paid with', 'Flexi pass ' + b.passCode]);

    const subject = b.kind === 'pass' ? 'Your ' + name + ' is ready' : 'Your Lakeside Retreat booking, ' + b.ref;
    let intro;
    if (b.kind === 'pass') intro = '<p>Thank you for your purchase. Your pass code is below. Use it when you book any group class, and check your balance on our website at any time.</p>';
    else if (b.kind === 'stay') {
      intro = '<p>Your house is reserved and everything below is booked for ' + (b.guests > 1 ? 'all ' + b.guests + ' of you' : 'you') + '.</p>' +
        '<p>Your included ' + esc(b.included.name.toLowerCase()) + ' is planned for the <strong>' + esc(b.included.when.toLowerCase()) + '</strong>. Janis will confirm the exact time a few days before you arrive' + ((b.extras || []).some(e => /breakfast|dinner|picnic/i.test(e.id + e.name)) ? ', along with any dietary needs for your meals' : '') + '.</p>';
    } else intro = '<p>Thank you for booking with us. Your spot is reserved. Please arrive ten minutes early to settle in, and bring water and comfortable clothing.</p>';

    const lines = bookingLines(b);
    body.innerHTML =
      '<div class="confirm-head"><div class="confirm-mark">' + ICON.check + '</div>' +
      '<h3 tabindex="-1" data-step-title>' + (b.kind === 'pass' ? 'Your pass is ready' : 'You’re booked') + '</h3>' +
      '<p style="color:var(--muted);margin:0">Reference <strong class="mono">' + esc(b.ref) + '</strong>. A confirmation has been sent to ' + esc(b.email) + '.</p>' +
      (b.kind === 'pass' ? '<p style="margin:1rem 0 0"><span class="code-box">' + esc(b.issuedCode) + '</span></p>' : '') + '</div>' +
      '<h4 style="margin-top:1rem">Confirmation email</h4>' +
      '<div class="email-preview" aria-label="Confirmation email preview">' +
        '<div class="email-meta"><div><b>From:</b> Lakeside Retreat &lt;' + esc(L.BUSINESS.email) + '&gt;</div><div><b>To:</b> ' + esc(b.name) + ' &lt;' + esc(b.email) + '&gt;</div><div><b>Subject:</b> ' + esc(subject) + '</div></div>' +
        '<div class="email-body"><div class="email-brand">Lakeside Retreat</div>' +
          '<p>Hi ' + esc(first) + ',</p>' + intro +
          '<table class="email-facts">' + facts.map(r => '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td></tr>').join('') + '</table>' +
          '<p class="email-section">' + (b.kind === 'stay' ? 'Your stay' : 'Your order') + '</p>' +
          '<table class="email-lines">' + lines.map(r => '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td></tr>').join('') +
            '<tr class="email-total"><td>Total paid</td><td>' + L.money(b.price) + '</td></tr></table>' +
          (b.notes && b.kind === 'stay' ? '<p><strong>Your note:</strong> ' + esc(b.notes) + '</p>' : '') +
          '<p>' + esc(L.POLICY) + ' To change or cancel, use your reference on our website or reply to this email.</p>' +
          '<p class="email-sign">With warmth,<br>Janis Hernandez<br>Lakeside Retreat<br>' + esc(L.BUSINESS.street) + ', ' + esc(L.BUSINESS.city) + '<br>' + esc(L.BUSINESS.phone) + '</p>' +
        '</div></div>';
    ft.innerHTML = '<div><button class="btn btn--line btn--sm" type="button" data-again>Book something else</button></div><div><button class="btn" type="button" data-close>Done</button></div>';
  }

  function readDetails() {
    const f = $('#details-form');
    if (!f) return;
    bk.details = { name: f.elements.namedItem('name').value.trim(), email: f.elements.namedItem('email').value.trim(), phone: f.elements.namedItem('phone').value.trim(), notes: f.elements.namedItem('notes').value.trim() };
    const pc = $('#bk-pass');
    if (pc) bk.passCode = pc.value.trim();
  }

  function markInvalid(input, msg) {
    input.setAttribute('aria-invalid', 'true');
    const id = input.id + '-err';
    let e = document.getElementById(id);
    if (!e) {
      e = document.createElement('span');
      e.className = 'error-text';
      e.id = id;
      input.insertAdjacentElement('afterend', e);
    }
    e.textContent = msg;
    input.setAttribute('aria-describedby', id);
  }

  function clearInvalid(form) {
    $$('[aria-invalid="true"]', form).forEach(i => { i.removeAttribute('aria-invalid'); i.removeAttribute('aria-describedby'); });
    $$('.error-text', form).forEach(e => e.remove());
  }

  function validateDetails() {
    const f = $('#details-form');
    clearInvalid(f);
    let first = null;
    const check = (input, ok, msg) => { if (!ok) { markInvalid(input, msg); first = first || input; } };
    check(f.elements.namedItem('name'), f.elements.namedItem('name').value.trim().length >= 2, 'Please enter your full name.');
    check(f.elements.namedItem('email'), EMAIL_RE.test(f.elements.namedItem('email').value.trim()), 'Please enter a valid email address.');
    check(f.elements.namedItem('phone'), f.elements.namedItem('phone').value.replace(/\D/g, '').length >= 7, 'Please enter a phone number we can reach you on.');
    if (first) first.focus();
    return !first;
  }

  function goTo(step) {
    bk.step = step;
    renderBooking();
    focusStep();
    const b = $('#booking-body');
    if (b) b.scrollTop = 0;
  }

  function submitBooking() {
    const pay = $('#pay-form');
    if (pay) {
      clearInvalid(pay);
      const bad = $$('input', pay).find(i => !i.value.trim());
      if (bad) { markInvalid(bad, 'This field is required.'); bad.focus(); return; }
    }
    try {
      const input = {
        kind: bk.kind, itemId: bk.itemId, date: bk.date, time: bk.time, houseId: bk.houseId,
        name: bk.details.name, email: bk.details.email, phone: bk.details.phone, notes: bk.details.notes,
        passCode: bk.passInfo ? bk.passInfo.code : '',
        stay: {
          nights: bk.stay.nights, guests: bk.stay.guests, included: bk.stay.included, includedWhen: bk.stay.includedWhen,
          extras: Object.keys(bk.stay.extras).map(id => ({ id: id, qty: bk.stay.extras[id] })),
          classes: bk.stay.classes.slice()
        }
      };
      const result = L.update(s => L.createBooking(s, input));
      state = L.load();
      bk.result = result;
      bk.error = '';
      goTo('done');
      renderClasses();
    } catch (e) {
      state = L.load();
      bk.error = e.userFacing ? e.message : 'We couldn’t complete your booking. Please try again.';
      bk.errorStep = bk.kind === 'pass' ? null : (bk.kind === 'stay' && bk.stay.classes.length && /class|room|closed/i.test(bk.error) && !/house|retreat/i.test(bk.error)) ? 'extras' : 'date';
      renderBooking();
      const a = $('#booking-body [role="alert"]');
      if (a) a.scrollIntoView({ block: 'center' });
    }
  }

  modal.addEventListener('click', e => {
    if (e.target === modal) { closeBooking(); return; }
    const t = e.target.closest('button');
    if (!t) return;
    if (t.hasAttribute('data-close')) { closeBooking(); return; }
    if (t.dataset.kind) {
      bk.kind = t.dataset.kind;
      bk.itemId = bk.kind === 'stay' ? L.STAY.id : null;
      bk.date = bk.time = bk.houseId = null;
      bk.passInfo = null;
      renderBooking();
      const pressed = $('#booking-body [aria-pressed="true"]');
      if (pressed) pressed.focus();
      return;
    }
    if (t.dataset.qty) {
      const ex = activeExtras().find(x => x.id === t.dataset.qty);
      if (!ex) return;
      const q = Math.max(0, Math.min(L.extraMax(ex, bk.stay.nights, bk.stay.guests), (bk.stay.extras[ex.id] || 0) + Number(t.dataset.delta)));
      if (q) bk.stay.extras[ex.id] = q; else delete bk.stay.extras[ex.id];
      const scroll = $('#booking-body').scrollTop;
      renderBooking();
      $('#booking-body').scrollTop = scroll;
      const again = $('#booking-body [data-qty="' + ex.id + '"][data-delta="' + t.dataset.delta + '"]');
      const other = $('#booking-body [data-qty="' + ex.id + '"][data-delta="' + (-Number(t.dataset.delta)) + '"]');
      (again && !again.disabled ? again : other).focus();
      return;
    }
    if (t.hasAttribute('data-back')) {
      if (bk.step === 'details') readDetails();
      bk.error = '';
      goTo(prevStep());
      return;
    }
    if (t.dataset.goto) {
      if (t.dataset.goto === 'date' && bk.kind === 'class') { bk.date = bk.time = null; }
      bk.error = '';
      goTo(t.dataset.goto);
      return;
    }
    if (t.hasAttribute('data-again')) { resetBooking(); state = L.load(); goTo('choose'); return; }
    if (t.hasAttribute('data-apply-pass')) {
      readDetails();
      try {
        state = L.load();
        const p = L.checkPass(state, bk.passCode, currentItem());
        bk.passInfo = { code: p.code, visitsLeft: p.visitsLeft, visitsTotal: p.visitsTotal };
        bk.passError = '';
      } catch (err) {
        bk.passInfo = null;
        bk.passError = err.message;
      }
      renderBooking();
      const focusEl = bk.passInfo ? $('[data-remove-pass]') : $('#bk-pass');
      if (focusEl) focusEl.focus();
      return;
    }
    if (t.hasAttribute('data-remove-pass')) {
      readDetails();
      bk.passInfo = null;
      bk.passCode = '';
      renderBooking();
      const pc = $('#bk-pass');
      if (pc) pc.focus();
      return;
    }
    if (t.hasAttribute('data-next')) {
      if (!stepReady()) return;
      if (bk.step === 'choose' && bk.kind === 'class' && !currentItem().passEligible) bk.passInfo = null;
      if (bk.step === 'details') {
        if (!validateDetails()) return;
        readDetails();
      }
      if (bk.step === 'checkout') { submitBooking(); return; }
      goTo(nextStep());
    }
  });

  modal.addEventListener('change', e => {
    const t = e.target;
    if (t.name === 'item') {
      bk.itemId = t.value;
      bk.date = bk.time = null;
      bk.passInfo = null;
      refreshFoot();
    } else if (t.name === 'session') {
      const p = t.value.split('|');
      bk.date = p[0];
      bk.time = p[1];
      refreshFoot();
    } else if (t.id === 'stay-date') {
      bk.date = t.value && t.value > L.todayISO() ? t.value : null;
      renderBooking();
      const sd = $('#stay-date');
      if (sd) sd.focus();
    } else if (t.id === 'stay-nights') {
      bk.stay.nights = L.stayNights(t.value);
      Object.keys(bk.stay.extras).forEach(id => { const ex = activeExtras().find(x => x.id === id); if (ex) bk.stay.extras[id] = Math.min(bk.stay.extras[id], L.extraMax(ex, bk.stay.nights, bk.stay.guests)); });
      renderBooking();
      const sn = $('#stay-nights');
      if (sn) sn.focus();
    } else if (t.id === 'stay-guests') {
      bk.stay.guests = L.stayGuests(t.value);
      Object.keys(bk.stay.extras).forEach(id => { const ex = activeExtras().find(x => x.id === id); if (ex) bk.stay.extras[id] = Math.min(bk.stay.extras[id], L.extraMax(ex, bk.stay.nights, bk.stay.guests)); });
      if (bk.date) bk.stay.classes = bk.stay.classes.filter(k => { const x = staySessions().find(s => s.key === k); return x && !x.s.closed && x.s.left >= bk.stay.guests; });
      renderBooking();
      const sg = $('#stay-guests');
      if (sg) sg.focus();
    } else if (t.name === 'house') {
      bk.houseId = t.value;
      refreshFoot();
    } else if (t.name === 'included') {
      bk.stay.included = t.value;
      refreshFoot();
    } else if (t.id === 'included-when') {
      bk.stay.includedWhen = t.value;
    } else if (t.name === 'stay-class') {
      const list = bk.stay.classes.filter(k => k !== t.value);
      if (t.checked) list.push(t.value);
      bk.stay.classes = list;
      refreshFoot();
    }
  });

  modal.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.id === 'bk-pass') {
      e.preventDefault();
      const b = $('[data-apply-pass]');
      if (b) b.click();
    }
  });

  modal.addEventListener('submit', e => e.preventDefault());

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-book], [data-book-session], [data-book-class], [data-book-pass], [data-book-house], [data-enquire], [data-quote]');
    if (!t) return;
    if (t.hasAttribute('data-quote')) {
      quoteIndex = Number(t.dataset.quote);
      renderQuotes();
      const btn = $('#quote-dots [data-quote="' + quoteIndex + '"]');
      if (btn) btn.focus();
      return;
    }
    if (t.dataset.enquire) {
      const subj = $('#c-subject');
      subj.value = 'Enquiry: ' + t.dataset.enquire;
      smoothTo($('#contact'));
      setTimeout(() => $('#c-name').focus({ preventScroll: true }), reduceMotion.matches ? 0 : 450);
      return;
    }
    closeNav();
    if (t.dataset.bookSession) {
      const p = t.dataset.bookSession.split('|');
      openBooking({ kind: 'class', itemId: p[0], skip: true });
      bk.date = p[1];
      bk.time = p[2];
      renderBooking();
      focusStep();
    } else if (t.dataset.bookClass) openBooking({ kind: 'class', itemId: t.dataset.bookClass, skip: true });
    else if (t.dataset.bookPass) openBooking({ kind: 'pass', itemId: t.dataset.bookPass, skip: true });
    else if (t.dataset.bookHouse) openBooking({ kind: 'stay', houseId: t.dataset.bookHouse, skip: true });
    else if (t.dataset.book === 'stay') openBooking({ kind: 'stay', skip: true });
    else openBooking({});
  });

  const header = $('.site-header');
  const navToggle = $('.nav-toggle');
  const nav = $('#main-nav');
  function closeNav() { nav.classList.remove('is-open'); navToggle.setAttribute('aria-expanded', 'false'); header.classList.toggle('is-over', window.scrollY < 40); }
  navToggle.addEventListener('click', () => {
    const open = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
  });
  nav.addEventListener('click', e => { if (e.target.closest('a')) closeNav(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { closeNav(); navToggle.focus(); } });

  const quoteBand = $('#quotes');
  quoteBand.addEventListener('mouseenter', () => { quotePaused = true; });
  quoteBand.addEventListener('mouseleave', () => { quotePaused = false; });
  quoteBand.addEventListener('focusin', () => { quotePaused = true; });
  quoteBand.addEventListener('focusout', () => { quotePaused = false; });

  $('#balance-form').addEventListener('submit', e => {
    e.preventDefault();
    const input = $('#balance-code');
    const out = $('#balance-result');
    const code = input.value.trim().toUpperCase();
    if (!code) { out.innerHTML = '<div class="alert alert--error">Please enter your pass code.</div>'; input.focus(); return; }
    state = L.load();
    const p = state.passes.find(x => x.code === code);
    if (!p) { out.innerHTML = '<div class="alert alert--error">We couldn’t find that pass code. Please check it and try again.</div>'; return; }
    if (p.status !== 'active') { out.innerHTML = '<div class="alert alert--error"><span class="mono">' + esc(p.code) + '</span> is no longer active.</div>'; return; }
    out.innerHTML = '<div class="alert alert--ok"><strong>' + esc(p.name) + '</strong>, <span class="mono">' + esc(p.code) + '</span><br>' +
      p.visitsLeft + ' of ' + p.visitsTotal + ' visits left' + (p.visitsLeft > 0 ? '. <button class="link-btn" type="button" data-use-code="' + esc(p.code) + '">Book a class with this pass</button>' : '.') + '</div>';
  });

  $('#balance-result').addEventListener('click', e => {
    const b = e.target.closest('[data-use-code]');
    if (!b) return;
    openBooking({ kind: 'class' });
    bk.passCode = b.dataset.useCode;
  });

  function renderManage(b) {
    const out = $('#manage-result');
    if (!b) { out.innerHTML = '<div class="alert alert--error">We couldn’t find a booking with that reference and email.</div>'; return; }
    const statusChip = b.status === 'cancelled' ? '<span class="chip chip--danger">Cancelled</span>' : b.status === 'confirmed' ? '<span class="chip chip--ok">Confirmed</span>' : '<span class="chip chip--slate">Reserved</span>';
    let action = '';
    if (b.status !== 'cancelled') {
      if (b.kind === 'pass') action = '<p class="policy-note">Passes are non-refundable.</p>';
      else if (L.customerCanCancel(b)) action = '<button class="btn btn--sm btn--ghost" type="button" data-cancel-ask="' + esc(b.id) + '">Cancel this booking</button>';
      else action = '<p class="policy-note">This booking starts within 24 hours, so it can no longer be cancelled online. Please call us at <a href="' + L.BUSINESS.phoneHref + '">' + esc(L.BUSINESS.phone) + '</a>.</p>';
    }
    out.innerHTML = '<div class="summary" style="margin:0"><div style="display:flex;justify-content:space-between;gap:1rem;align-items:center;flex-wrap:wrap;margin-bottom:.6rem"><strong>' + esc(L.itemName(state, b)) + '</strong>' + statusChip + '</div>' +
      '<p style="margin:0 0 .8rem;color:var(--muted)">' + esc(L.whenText(b)) + '<br>Reference <span class="mono">' + esc(b.ref) + '</span>' + (b.passCode ? ', paid with a Flexi pass' : '') + '</p>' + action + '</div>';
  }

  let managed = null;
  $('#manage-form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    clearInvalid(f);
    const ref = f.elements.namedItem('ref').value.trim().toUpperCase();
    const email = f.elements.namedItem('email').value.trim().toLowerCase();
    if (!ref) { markInvalid(f.elements.namedItem('ref'), 'Please enter your booking reference.'); f.elements.namedItem('ref').focus(); return; }
    if (!EMAIL_RE.test(email)) { markInvalid(f.elements.namedItem('email'), 'Please enter the email used for the booking.'); f.elements.namedItem('email').focus(); return; }
    state = L.load();
    const b = state.bookings.find(x => x.ref === ref && x.email === email);
    managed = b ? b.id : null;
    renderManage(b);
  });

  $('#manage-result').addEventListener('click', e => {
    const ask = e.target.closest('[data-cancel-ask]');
    const yes = e.target.closest('[data-cancel-yes]');
    if (ask) {
      ask.outerHTML = '<div class="alert alert--info" style="display:grid;gap:.6rem">Cancel this booking? Your spot will be released.' +
        '<div style="display:flex;gap:.5rem;flex-wrap:wrap"><button class="btn btn--sm btn--danger" type="button" data-cancel-yes="' + esc(ask.dataset.cancelAsk) + '">Yes, cancel it</button><button class="btn btn--sm btn--ghost" type="button" data-cancel-no>Keep my booking</button></div></div>';
      const y = $('[data-cancel-yes]');
      if (y) y.focus();
    } else if (yes) {
      try {
        const id = yes.dataset.cancelYes;
        const b = L.update(s => {
          const target = s.bookings.find(x => x.id === id);
          if (!L.customerCanCancel(target)) throw L.fail('This booking can no longer be cancelled online.');
          return L.cancelBooking(s, id);
        });
        state = L.load();
        renderManage(state.bookings.find(x => x.id === b.id));
        renderClasses();
        toast(b.passCode ? 'Booking cancelled. Your visit has been returned to your pass.' : 'Booking cancelled.');
      } catch (err) {
        toast(err.userFacing ? err.message : 'We couldn’t cancel this booking. Please call us.', true);
      }
    } else if (e.target.closest('[data-cancel-no]')) {
      state = L.load();
      renderManage(state.bookings.find(x => x.id === managed));
    }
  });

  $('#contact-form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    clearInvalid(f);
    let first = null;
    const check = (input, ok, msg) => { if (!ok) { markInvalid(input, msg); first = first || input; } };
    check(f.elements.namedItem('name'), f.elements.namedItem('name').value.trim().length >= 2, 'Please enter your name.');
    check(f.elements.namedItem('email'), EMAIL_RE.test(f.elements.namedItem('email').value.trim()), 'Please enter a valid email address.');
    check(f.elements.namedItem('subject'), f.elements.namedItem('subject').value.trim().length >= 2, 'Please add a subject.');
    check(f.elements.namedItem('message'), f.elements.namedItem('message').value.trim().length >= 5, 'Please write a short message.');
    if (first) { first.focus(); return; }
    try {
      L.update(s => {
        s.messages.unshift({ id: L.uid('m'), name: f.elements.namedItem('name').value.trim(), email: f.elements.namedItem('email').value.trim(), subject: f.elements.namedItem('subject').value.trim(), message: f.elements.namedItem('message').value.trim(), createdAt: new Date().toISOString(), read: false });
      });
      f.reset();
      $('#contact-result').innerHTML = '<div class="alert alert--ok" tabindex="-1">Thank you. Your message has been sent, and Janis will reply soon.</div>';
      $('#contact-result .alert').focus();
    } catch (err) {
      $('#contact-result').innerHTML = '<div class="alert alert--error">Your message couldn’t be sent. Please email us at ' + esc(L.BUSINESS.email) + '.</div>';
    }
  });

  $('#subscribe-form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    clearInvalid(f);
    const email = f.elements.namedItem('email').value.trim().toLowerCase();
    const out = $('#subscribe-result');
    if (!EMAIL_RE.test(email)) { markInvalid(f.elements.namedItem('email'), 'Please enter a valid email address.'); f.elements.namedItem('email').focus(); return; }
    try {
      const added = L.update(s => {
        if (s.subscribers.some(x => x.email.toLowerCase() === email)) return false;
        s.subscribers.unshift({ id: L.uid('s'), name: f.elements.namedItem('name').value.trim(), email: email, createdAt: L.todayISO() });
        return true;
      });
      f.reset();
      out.innerHTML = added ? '<div class="alert alert--ok">You’re on the list. Welcome to the lake.</div>' : '<div class="alert alert--info">You’re already subscribed with this email.</div>';
    } catch (err) {
      out.innerHTML = '<div class="alert alert--error">We couldn’t add you right now. Please try again.</div>';
    }
  });

  L.subscribe(fresh => {
    state = fresh;
    renderClasses();
    renderNotices();
    if (modal.open && (bk.step === 'choose' || bk.step === 'date')) {
      const focused = document.activeElement;
      const key = focused && modal.contains(focused) ? (focused.name ? '[name="' + focused.name + '"][value="' + CSS.escape(focused.value) + '"]' : focused.id ? '#' + CSS.escape(focused.id) : '') : '';
      renderBooking();
      if (key) { const el = $(key, modal); if (el) el.focus(); }
    }
  });

  const syncHeader = () => header.classList.toggle('is-over', window.scrollY < 40 && !nav.classList.contains('is-open'));
  window.addEventListener('scroll', syncHeader, { passive: true });
  navToggle.addEventListener('click', syncHeader);
  syncHeader();

  const fab = $('.fab');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      fab.classList.toggle('is-tucked', entries[0].isIntersecting);
    }, { threshold: 0.35 }).observe($('.hero'));
  }

  setupStatic();
  renderClasses();
  renderNotices();
})();

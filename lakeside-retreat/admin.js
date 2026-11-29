(function () {
  'use strict';

  const L = window.LX;
  const esc = L.esc;
  let state = L.load();

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const view = $('#view');
  const TABS = ['today', 'bookings', 'classes', 'messages', 'notices', 'more'];
  const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
  const MAX_BYTES = 5 * 1024 * 1024;

  const ui = {
    tab: 'today',
    bookingFilter: { q: '', kind: 'all', status: 'all', when: 'upcoming' },
    classesSub: 'classes',
    moreSub: 'subscribers',
    editClass: null,
    addClassOpen: false,
    addClassImage: '',
    editImage: {},
    editSlots: {},
    editNotice: null,
    closureClass: ''
  };

  function toast(msg, isError) {
    const t = document.createElement('div');
    t.className = 'toast' + (isError ? ' toast--error' : '');
    t.textContent = msg;
    $('#toasts').appendChild(t);
    setTimeout(() => t.remove(), 4000);
  }

  function act(fn, okMsg) {
    try {
      const r = L.update(fn);
      state = L.load();
      render();
      if (okMsg) toast(okMsg);
      return r === undefined ? true : r;
    } catch (e) {
      state = L.load();
      keepAndRender();
      toast(e.message || 'Something went wrong. Please try again.', true);
      return false;
    }
  }

  const confirmModal = $('#confirm-modal');
  function confirmDialog(title, text, yesLabel, danger) {
    return new Promise(resolve => {
      $('#confirm-title').textContent = title;
      $('#confirm-text').textContent = text;
      const yes = $('#confirm-yes');
      const no = $('#confirm-no');
      yes.textContent = yesLabel || 'Confirm';
      yes.className = 'btn btn--sm' + (danger ? ' btn--danger' : '');
      const opener = document.activeElement;
      const done = v => {
        yes.removeEventListener('click', onYes);
        no.removeEventListener('click', onNo);
        confirmModal.removeEventListener('cancel', onNo);
        confirmModal.close();
        if (opener && document.contains(opener)) opener.focus();
        resolve(v);
      };
      const onYes = () => done(true);
      const onNo = e => { if (e) e.preventDefault(); done(false); };
      yes.addEventListener('click', onYes);
      no.addEventListener('click', onNo);
      confirmModal.addEventListener('cancel', onNo);
      confirmModal.showModal();
      no.focus();
    });
  }

  function statusChip(b) {
    if (b.status === 'cancelled') return '<span class="chip chip--danger">Cancelled</span>';
    if (b.status === 'confirmed') return '<span class="chip chip--ok">Confirmed</span>';
    return '<span class="chip chip--peach">New</span>';
  }

  function kindLabel(k) { return k === 'class' ? 'Class' : k === 'pass' ? 'Flexi pass' : 'Stay'; }

  function bookingActions(b) {
    if (b.status === 'cancelled') return '';
    return (b.status === 'new' ? '<button class="btn btn--sm" type="button" data-confirm-booking="' + esc(b.id) + '">Confirm<span class="sr-only"> booking ' + esc(b.ref) + '</span></button>' : '') +
      '<button class="btn btn--sm btn--ghost" type="button" data-cancel-booking="' + esc(b.id) + '">Cancel<span class="sr-only"> booking ' + esc(b.ref) + '</span></button>';
  }

  function sessionBookings(classId, date, time) {
    return state.bookings.filter(b => b.kind === 'class' && b.itemId === classId && b.date === date && b.time === time);
  }

  function updateTabs() {
    const newCount = state.bookings.filter(b => b.status === 'new').length;
    const unread = state.messages.filter(m => !m.read).length;
    $$('#admin-tabs [data-tab]').forEach(btn => {
      const t = btn.dataset.tab;
      const label = { today: 'Today', bookings: 'Bookings', classes: 'Classes & passes', messages: 'Messages', notices: 'Notices', more: 'More' }[t];
      const count = t === 'bookings' ? newCount : t === 'messages' ? unread : 0;
      btn.innerHTML = esc(label) + (count ? ' <span class="count" aria-label="' + count + (t === 'bookings' ? ' new' : ' unread') + '">' + count + '</span>' : '');
      btn.setAttribute('aria-selected', String(t === ui.tab));
      btn.tabIndex = t === ui.tab ? 0 : -1;
    });
    $('#admin-main').setAttribute('aria-labelledby', 'tab-' + ui.tab);
  }

  function title(h, sub, tools) {
    return '<div class="admin-title"><div><h1>' + esc(h) + '</h1>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div>' + (tools ? '<div class="toolbar">' + tools + '</div>' : '') + '</div>';
  }

  function attendeeRows(list) {
    if (!list.length) return '<p style="padding:1rem;margin:0;color:var(--muted)">No bookings yet.</p>';
    return '<ul class="rows">' + list.map(b => (
      '<li class="row"><div class="row-main"><strong>' + esc(b.name) + ((b.guests || 1) > 1 ? ' (' + b.guests + ' guests)' : '') + ' ' + statusChip(b) + '</strong>' +
      '<span>' + esc(b.email) + ' · ' + esc(b.phone) + ' · <span class="mono">' + esc(b.ref) + '</span>' + (b.passCode ? ' · Flexi pass' : ' · ' + L.money(b.price)) + '</span>' +
      (b.notes ? '<span style="display:block">Note: ' + esc(b.notes) + '</span>' : '') + '</div>' +
      '<div class="row-actions">' + bookingActions(b) + '</div></li>'
    )).join('') + '</ul>';
  }

  function sessionBlock(s, showDate) {
    const list = sessionBookings(s.cls.id, s.date, s.time).filter(b => b.status !== 'cancelled');
    const filled = list.reduce((n, b) => n + (b.guests || 1), 0);
    const pct = Math.min(100, Math.round(filled / s.cls.capacity * 100));
    return '<section class="session-block"><div class="session-block-head"><div><h3>' + esc(s.cls.name) + ' · ' + L.fmtTime(s.time) + '</h3>' +
      '<p>' + (showDate ? esc(L.fmtDate(s.date)) + ' · ' : '') + esc(s.cls.instructor) + ' · ' + s.cls.duration + ' min</p></div>' +
      '<div style="display:flex;align-items:center;gap:.8rem">' + (s.closed ? '<span class="chip chip--slate">Closed</span>' : '') +
      '<span style="font-weight:600">' + filled + ' / ' + s.cls.capacity + '</span><div class="meter" role="img" aria-label="' + filled + ' of ' + s.cls.capacity + ' spots filled"><span style="width:' + pct + '%"></span></div></div></div>' +
      attendeeRows(list) + '</section>';
  }

  function renderToday() {
    const t = L.todayISO();
    const sessions = L.sessionsOn(state, t).filter(s => s.cls.capacity > 1 || s.taken > 0);
    const todayClassBookings = state.bookings.filter(b => b.kind === 'class' && b.date === t && b.status !== 'cancelled');
    const stays = state.bookings.filter(b => b.kind === 'stay' && b.status !== 'cancelled' && b.date <= t && b.checkout >= t);
    const newOnes = state.bookings.filter(b => b.status === 'new').sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    const unread = state.messages.filter(m => !m.read).length;
    const activePasses = state.passes.filter(p => p.status === 'active' && p.visitsLeft > 0).length;

    const upcoming = [];
    for (let i = 1; i <= 7; i++) {
      const d = L.addDays(t, i);
      L.sessionsOn(state, d).filter(s => s.cls.capacity > 1 || s.taken > 0).forEach(s => upcoming.push(s));
    }

    view.innerHTML = title('Today', L.fmtDate(t, true)) +
      '<div class="stats">' +
        stat('Bookings today', todayClassBookings.length + stays.length) +
        stat('New to confirm', newOnes.length) +
        stat('Unread messages', unread) +
        stat('Active Flexi passes', activePasses) +
      '</div>' +
      '<div class="panel"><h2>Today’s sessions</h2>' +
        (sessions.length ? sessions.map(s => sessionBlock(s, false)).join('') : '<div class="empty">No sessions on the schedule today.</div>') +
      '</div>' +
      '<div class="panel"><h2>Guests staying</h2>' +
        (stays.length ? '<ul class="rows">' + stays.map(b => (
          '<li class="row"><div class="row-main"><strong>' + esc(L.itemName(state, b)) + ' ' + statusChip(b) + '</strong><span>' + esc(b.name) + ', ' + (b.guests || 1) + ((b.guests || 1) === 1 ? ' guest' : ' guests') + ', ' + esc(L.whenText(b)) + (b.date === t ? ', arriving today from ' + esc(L.STAY.checkIn) : b.checkout === t ? ', leaving today by ' + esc(L.STAY.checkOut) : '') + '</span>' +
          (L.extrasText(b) ? '<span style="display:block">Includes: ' + esc(L.extrasText(b)) + '</span>' : '') + (b.notes ? '<span style="display:block">Note: ' + esc(b.notes) + '</span>' : '') + '</div>' +
          '<div class="row-actions">' + bookingActions(b) + '</div></li>'
        )).join('') + '</ul>' : '<div class="empty">No guests staying today.</div>') +
      '</div>' +
      '<div class="panel"><div class="panel-head"><h2>New bookings to confirm</h2>' + (newOnes.length ? '<button class="btn btn--sm btn--ghost" type="button" data-confirm-all>Confirm all</button>' : '') + '</div>' +
        (newOnes.length ? '<ul class="rows">' + newOnes.map(b => (
          '<li class="row"><div class="row-main"><strong>' + esc(b.name) + ' · ' + esc(L.itemName(state, b)) + '</strong><span>' + esc(L.whenText(b)) + ' · <span class="mono">' + esc(b.ref) + '</span></span></div>' +
          '<div class="row-actions">' + bookingActions(b) + '</div></li>'
        )).join('') + '</ul>' : '<div class="empty">Every booking is confirmed.</div>') +
      '</div>' +
      '<div class="panel"><h2>Next 7 days</h2>' +
        (upcoming.length ? '<div class="table-wrap"><table class="data" style="min-width:560px"><thead><tr><th scope="col">Date</th><th scope="col">Time</th><th scope="col">Class</th><th scope="col">Teacher</th><th scope="col">Booked</th></tr></thead><tbody>' +
          upcoming.map(s => '<tr><td>' + esc(L.fmtDate(s.date)) + '</td><td>' + L.fmtTime(s.time) + '</td><td>' + esc(s.cls.name) + (s.closed ? ' <span class="chip chip--slate">Closed</span>' : '') + '</td><td>' + esc(s.cls.instructor) + '</td><td class="num">' + s.taken + ' / ' + s.cls.capacity + '</td></tr>').join('') +
        '</tbody></table></div>' : '<div class="empty">No sessions in the next seven days.</div>') +
      '</div>';
  }

  function stat(label, value) {
    return '<div class="stat"><div class="stat-label">' + esc(label) + '</div><div class="stat-value">' + esc(value) + '</div></div>';
  }

  function filteredBookings() {
    const f = ui.bookingFilter;
    const t = L.todayISO();
    const q = f.q.trim().toLowerCase();
    return state.bookings.filter(b => {
      if (f.kind !== 'all' && b.kind !== f.kind) return false;
      if (f.status !== 'all' && b.status !== f.status) return false;
      const endDate = b.kind === 'stay' ? b.checkout : b.date;
      if (f.when === 'upcoming' && b.kind !== 'pass' && endDate < t) return false;
      if (f.when === 'past' && (b.kind === 'pass' || endDate >= t)) return false;
      if (q && ![b.ref, b.name, b.email, b.phone, L.itemName(state, b), b.passCode, b.issuedCode].join(' ').toLowerCase().includes(q)) return false;
      return true;
    }).sort((a, b) => {
      const ka = (a.kind === 'pass' ? a.createdAt.slice(0, 10) : a.date) + (a.time || '');
      const kb = (b.kind === 'pass' ? b.createdAt.slice(0, 10) : b.date) + (b.time || '');
      return f.when === 'past' ? kb.localeCompare(ka) : ka.localeCompare(kb);
    });
  }

  function sel(id, label, value, opts) {
    return '<div class="field"><label for="' + id + '">' + esc(label) + '</label><select id="' + id + '">' +
      opts.map(o => '<option value="' + esc(o[0]) + '"' + (o[0] === value ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select></div>';
  }

  function renderBookings() {
    const f = ui.bookingFilter;
    const list = filteredBookings();
    view.innerHTML = title('Bookings', state.bookings.length + ' bookings in total', '<button class="btn btn--sm" type="button" data-export="bookings">Export CSV</button>') +
      '<div class="panel"><div class="toolbar" style="margin-bottom:1rem">' +
        '<div class="field" style="flex:1 1 220px"><label for="bf-q">Search</label><input id="bf-q" type="search" value="' + esc(f.q) + '" autocomplete="off"></div>' +
        sel('bf-when', 'When', f.when, [['upcoming', 'Upcoming'], ['past', 'Past'], ['all', 'All dates']]) +
        sel('bf-kind', 'Type', f.kind, [['all', 'All types'], ['class', 'Classes'], ['pass', 'Flexi passes'], ['stay', 'Stays']]) +
        sel('bf-status', 'Status', f.status, [['all', 'All statuses'], ['new', 'New'], ['confirmed', 'Confirmed'], ['cancelled', 'Cancelled']]) +
      '</div>' +
      '<p style="color:var(--muted);margin:0 0 .8rem" aria-live="polite">' + list.length + (list.length === 1 ? ' booking' : ' bookings') + ' shown</p>' +
      (list.length ? '<div class="table-wrap"><table class="data"><thead><tr><th scope="col">Reference</th><th scope="col">Guest</th><th scope="col">Booking</th><th scope="col">When</th><th scope="col">Paid</th><th scope="col">Status</th><th scope="col"><span class="sr-only">Actions</span></th></tr></thead><tbody>' +
        list.map(b => '<tr><td class="mono">' + esc(b.ref) + '</td><td><strong>' + esc(b.name) + '</strong><br><span style="color:var(--muted)">' + esc(b.email) + '</span></td>' +
          '<td>' + esc(L.itemName(state, b)) + '<br><span style="color:var(--muted)">' + kindLabel(b.kind) + (b.issuedCode ? ', <span class="mono">' + esc(b.issuedCode) + '</span>' : '') + (b.parentId ? ', part of a stay' : '') + '</span>' +
          (L.extrasText(b) ? '<br><span style="color:var(--muted);font-size:.88rem">' + esc(L.extrasText(b)) + '</span>' : '') + '</td>' +
          '<td>' + esc(L.whenText(b)) + '</td><td class="num">' + (b.passCode ? 'Pass <span class="mono">' + esc(b.passCode) + '</span>' : L.money(b.price)) + '</td>' +
          '<td>' + statusChip(b) + '</td><td><div class="row-actions">' + bookingActions(b) + '</div></td></tr>').join('') +
      '</tbody></table></div>' : '<div class="empty">No bookings match these filters.</div>') +
      '</div>';
  }

  function slotRows(id, slots) {
    return slots.map((s, i) => (
      '<div class="slot-row" data-slot="' + i + '">' +
        '<div class="field"><label for="' + id + '-day-' + i + '">Day</label><select id="' + id + '-day-' + i + '" data-slot-day>' +
          [1, 2, 3, 4, 5, 6, 0].map(d => '<option value="' + d + '"' + (d === s.day ? ' selected' : '') + '>' + L.DAY_NAMES[d] + '</option>').join('') + '</select></div>' +
        '<div class="field"><label for="' + id + '-time-' + i + '">Time</label><input type="time" id="' + id + '-time-' + i + '" data-slot-time value="' + esc(s.time) + '" required></div>' +
        '<button class="btn btn--sm btn--ghost" type="button" data-remove-slot="' + i + '"' + (slots.length === 1 ? ' disabled' : '') + '>Remove<span class="sr-only"> time ' + (i + 1) + '</span></button>' +
      '</div>'
    )).join('');
  }

  function dropzone(id, preview) {
    return '<div class="field"><span class="label" id="' + id + '-label">Photo</span>' +
      '<div class="dropzone" data-dropzone="' + id + '" role="button" tabindex="0" aria-labelledby="' + id + '-label ' + id + '-help">' +
        '<p><strong>Drag a photo here</strong> or <span style="text-decoration:underline">choose from your computer</span></p>' +
        '<p id="' + id + '-help">JPG, PNG or WebP, up to 5 MB. Resized to 1200 px wide.</p>' +
        '<input type="file" accept="image/jpeg,image/png,image/webp" id="' + id + '-file" class="sr-only" tabindex="-1" aria-hidden="true">' +
        (preview ? '<div class="drop-preview"><img src="' + esc(preview) + '" alt="Selected photo preview"></div>' : '') +
      '</div></div>';
  }

  function classForm(prefix, c, slots, image) {
    return '<div class="form" data-keep>' +
      '<div class="form-row">' +
        '<div class="field"><label for="' + prefix + '-name">Class name</label><input id="' + prefix + '-name" required value="' + esc(c.name) + '"></div>' +
        '<div class="field"><label for="' + prefix + '-instructor">Teacher</label><input id="' + prefix + '-instructor" required value="' + esc(c.instructor) + '"></div>' +
      '</div>' +
      '<div class="form-row">' +
        '<div class="field"><label for="' + prefix + '-price">Price (CA$)</label><input id="' + prefix + '-price" type="number" min="0" step="0.5" required value="' + esc(c.price) + '"></div>' +
        '<div class="field"><label for="' + prefix + '-capacity">Capacity</label><input id="' + prefix + '-capacity" type="number" min="1" max="40" step="1" required value="' + esc(c.capacity) + '"></div>' +
      '</div>' +
      '<div class="form-row">' +
        '<div class="field"><label for="' + prefix + '-duration">Duration (minutes)</label><input id="' + prefix + '-duration" type="number" min="15" max="240" step="5" required value="' + esc(c.duration) + '"></div>' +
        '<div class="field" style="align-content:end"><label class="check" for="' + prefix + '-pass"><input type="checkbox" id="' + prefix + '-pass"' + (c.passEligible !== false ? ' checked' : '') + '> Flexi passes can be used</label></div>' +
      '</div>' +
      '<div class="field"><span class="label">Schedule</span><div data-slots="' + prefix + '">' + slotRows(prefix, slots) + '</div>' +
        '<div><button class="btn btn--sm btn--ghost" type="button" data-add-slot="' + prefix + '">Add a time</button></div></div>' +
      '<div class="field"><label for="' + prefix + '-desc">Description</label><textarea id="' + prefix + '-desc" required style="min-height:100px">' + esc(c.description) + '</textarea></div>' +
      dropzone(prefix + '-photo', image) +
    '</div>';
  }

  function readSlots(prefix) {
    return $$('[data-slots="' + prefix + '"] .slot-row').map(r => ({ day: Number($('[data-slot-day]', r).value), time: $('[data-slot-time]', r).value }));
  }

  function readClassForm(prefix) {
    const v = id => $('#' + prefix + '-' + id).value.trim();
    const data = {
      name: v('name'), instructor: v('instructor'), price: Number(v('price')), capacity: Math.round(Number(v('capacity'))),
      duration: Math.round(Number(v('duration'))), passEligible: $('#' + prefix + '-pass').checked,
      description: v('desc'), schedule: readSlots(prefix)
    };
    const errors = [];
    if (data.name.length < 2) errors.push(['name', 'Please enter a class name.']);
    if (data.instructor.length < 2) errors.push(['instructor', 'Please enter the teacher’s name.']);
    if (!(data.price >= 0) || v('price') === '') errors.push(['price', 'Please enter a price.']);
    if (!(data.capacity >= 1)) errors.push(['capacity', 'Capacity must be at least 1.']);
    if (!(data.duration >= 15)) errors.push(['duration', 'Duration must be at least 15 minutes.']);
    if (data.description.length < 5) errors.push(['desc', 'Please add a short description.']);
    if (data.schedule.some(s => !s.time)) errors.push(['time-0', 'Every time slot needs a time.']);
    const keys = data.schedule.map(s => s.day + s.time);
    if (new Set(keys).size !== keys.length) errors.push(['time-0', 'Two time slots are the same.']);
    return { data: data, errors: errors };
  }

  function showErrors(prefix, errors) {
    $$('.error-text', view).forEach(e => e.remove());
    $$('[aria-invalid="true"]', view).forEach(e => e.removeAttribute('aria-invalid'));
    errors.forEach(err => {
      const input = $('#' + prefix + '-' + err[0]);
      if (!input) return;
      input.setAttribute('aria-invalid', 'true');
      const span = document.createElement('span');
      span.className = 'error-text';
      span.id = input.id + '-err';
      span.textContent = err[1];
      input.setAttribute('aria-describedby', span.id);
      input.insertAdjacentElement('afterend', span);
    });
    if (errors.length) { const first = $('#' + prefix + '-' + errors[0][0]); if (first) first.focus(); }
  }

  function activeBookingsFor(classId) {
    const t = L.todayISO();
    return state.bookings.filter(b => b.kind === 'class' && b.itemId === classId && b.status !== 'cancelled' && b.date >= t);
  }

  function renderClasses() {
    const sub = '<div class="subnav" role="group" aria-label="Show">' +
      '<button type="button" data-classes-sub="classes" aria-pressed="' + (ui.classesSub === 'classes') + '">Classes</button>' +
      '<button type="button" data-classes-sub="passes" aria-pressed="' + (ui.classesSub === 'passes') + '">Pass codes</button>' +
      '<button type="button" data-classes-sub="extras" aria-pressed="' + (ui.classesSub === 'extras') + '">Stay extras</button></div>';

    if (ui.classesSub === 'extras') {
      const list = state.extras || [];
      const row = (e, prefix) => '<div class="form" data-keep>' +
        '<div class="form-row"><div class="field"><label for="' + prefix + '-name">Name</label><input id="' + prefix + '-name" value="' + esc(e.name) + '"></div>' +
        '<div class="field"><label for="' + prefix + '-price">Price (CA$)</label><input id="' + prefix + '-price" type="number" min="0" step="0.5" value="' + esc(e.price) + '"></div></div>' +
        '<div class="form-row"><div class="field"><label for="' + prefix + '-unit">Charged</label><input id="' + prefix + '-unit" value="' + esc(e.unit) + '"></div>' +
        '<div class="field"><label for="' + prefix + '-max">Most a guest can add' + (e.perNight ? ' per night' : '') + '</label><input id="' + prefix + '-max" type="number" min="1" max="10" step="1" value="' + esc(e.max) + '"></div></div>' +
        '<div class="field"><label for="' + prefix + '-desc">Description</label><input id="' + prefix + '-desc" value="' + esc(e.description) + '"></div>' +
        '<label class="check" for="' + prefix + '-pn"><input type="checkbox" id="' + prefix + '-pn"' + (e.perNight ? ' checked' : '') + '> Can be added once for every night of the stay</label>' +
        '<label class="check" for="' + prefix + '-active"><input type="checkbox" id="' + prefix + '-active"' + (e.active ? ' checked' : '') + '> Offer this extra when guests book a stay</label></div>';
      view.innerHTML = title('Classes & passes', 'Meals and sessions guests can add to a Retreat for 2') + sub +
        '<div class="panel"><h2>Add an extra</h2>' + row({ name: '', price: '', unit: 'each', max: 1, description: '', perNight: false, active: true }, 'xn') +
          '<div class="row-actions" style="margin-top:1rem"><button class="btn" type="button" data-add-extra>Add extra</button></div></div>' +
        list.map(e => '<div class="panel"><div class="panel-head"><h2>' + esc(e.name) + '</h2>' + (e.active ? '<span class="chip chip--ok">Offered</span>' : '<span class="chip chip--slate">Not offered</span>') + '</div>' + row(e, 'x-' + e.id) +
          '<div class="row-actions" style="margin-top:1rem"><button class="btn btn--sm" type="button" data-save-extra="' + esc(e.id) + '">Save changes</button><button class="btn btn--sm btn--ghost" type="button" data-delete-extra="' + esc(e.id) + '">Delete<span class="sr-only"> ' + esc(e.name) + '</span></button></div></div>').join('');
      return;
    }

    if (ui.classesSub === 'passes') {
      const passes = state.passes.slice().sort((a, b) => b.purchasedAt.localeCompare(a.purchasedAt));
      view.innerHTML = title('Classes & passes', passes.filter(p => p.status === 'active').length + ' active pass codes') + sub +
        '<div class="panel">' + (passes.length ? '<div class="table-wrap"><table class="data"><thead><tr><th scope="col">Code</th><th scope="col">Pass</th><th scope="col">Holder</th><th scope="col">Balance</th><th scope="col">Status</th><th scope="col">Purchased</th></tr></thead><tbody>' +
          passes.map(p => '<tr><td class="mono">' + esc(p.code) + '</td><td>' + esc(p.name) + '</td><td><strong>' + esc(p.holder) + '</strong><br><span style="color:var(--muted)">' + esc(p.email) + '</span></td>' +
            '<td class="num">' + p.visitsLeft + ' of ' + p.visitsTotal + ' visits left</td>' +
            '<td>' + (p.status === 'void' ? '<span class="chip chip--danger">Void</span>' : p.visitsLeft === 0 ? '<span class="chip chip--slate">Used up</span>' : '<span class="chip chip--ok">Active</span>') + '</td>' +
            '<td>' + esc(L.fmtDate(p.purchasedAt)) + '</td></tr>').join('') +
          '</tbody></table></div>' : '<div class="empty">No pass codes yet.</div>') + '</div>';
      return;
    }

    const blank = { name: '', instructor: 'Janis Hernandez', price: 30, capacity: 8, duration: 60, passEligible: true, description: '' };
    if (!ui.editSlots.add) ui.editSlots.add = [{ day: 2, time: '10:00' }];

    view.innerHTML = title('Classes & passes', state.classes.length + ' classes on the schedule', ui.addClassOpen ? '' : '<button class="btn btn--sm" type="button" data-open-add>Add a class</button>') + sub +
      (ui.addClassOpen ? '<div class="panel" id="add-class-panel"><div class="panel-head"><h2>New class</h2></div>' +
        classForm('add', blank, ui.editSlots.add, ui.addClassImage) +
        '<div class="row-actions" style="margin-top:1rem"><button class="btn" type="button" data-save-add>Add class</button><button class="btn btn--ghost" type="button" data-cancel-add>Close</button></div></div>' : '') +
      '<div class="class-admin">' + state.classes.map(c => {
        const active = activeBookingsFor(c.id).length;
        const editing = ui.editClass === c.id;
        if (editing && !ui.editSlots[c.id]) ui.editSlots[c.id] = c.schedule.map(s => Object.assign({}, s));
        return '<article class="class-item"><div class="class-item-head">' +
          '<div class="photo"><img data-photo src="' + esc(c.image) + '" alt=""></div>' +
          '<div><h3>' + esc(c.name) + '</h3><p>' + esc(c.instructor) + ' · ' + L.money(c.price) + ' · ' + c.capacity + (c.capacity === 1 ? ' spot' : ' spots') + ' · ' + c.duration + ' min</p>' +
          '<p>' + c.schedule.map(s => L.DAY_SHORT[s.day] + ' ' + L.fmtTime(s.time)).join(', ') + ' · ' + active + ' active ' + (active === 1 ? 'booking' : 'bookings') + '</p></div>' +
          '<div class="class-item-actions">' +
            '<button class="btn btn--sm btn--ghost" type="button" data-edit-class="' + esc(c.id) + '" aria-expanded="' + editing + '">' + (editing ? 'Close' : 'Edit') + '<span class="sr-only"> ' + esc(c.name) + '</span></button>' +
            '<button class="btn btn--sm btn--ghost" type="button" data-delete-class="' + esc(c.id) + '">Delete<span class="sr-only"> ' + esc(c.name) + '</span></button>' +
          '</div></div>' +
          (editing ? '<div class="class-edit">' + classForm('edit-' + c.id, c, ui.editSlots[c.id], ui.editImage[c.id] || '') +
            '<div class="row-actions" style="margin-top:1rem"><button class="btn" type="button" data-save-class="' + esc(c.id) + '">Save changes</button></div></div>' : '') +
        '</article>';
      }).join('') + '</div>';
    L.guardImages(view);
  }

  function processImage(file) {
    return new Promise((resolve, reject) => {
      if (!file) return reject(new Error('No file selected.'));
      if (ALLOWED_TYPES.indexOf(file.type) === -1) return reject(new Error('Please choose a JPG, PNG or WebP image.'));
      if (file.size > MAX_BYTES) return reject(new Error('That photo is larger than 5 MB. Please choose a smaller one.'));
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const w = Math.min(1200, img.naturalWidth);
        const scale = w / img.naturalWidth;
        const h = Math.round(img.naturalHeight * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('This image could not be read. Please try another file.')); };
      img.src = url;
    });
  }

  function handleFile(zoneId, file) {
    processImage(file).then(data => {
      keepAndRender(() => {
        if (zoneId === 'add-photo') ui.addClassImage = data;
        else ui.editImage[zoneId.replace(/^edit-/, '').replace(/-photo$/, '')] = data;
      });
      toast('Photo ready. It will be saved with the class.');
    }).catch(err => toast(err.message, true));
  }

  function renderMessages() {
    const msgs = state.messages.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const unread = msgs.filter(m => !m.read).length;
    view.innerHTML = title('Messages', msgs.length + ' messages · ' + unread + ' unread', '<button class="btn btn--sm" type="button" data-export="messages">Export CSV</button>') +
      '<div class="panel" style="padding:0;overflow:hidden">' + (msgs.length ? msgs.map(m => (
        '<article class="message-item' + (m.read ? '' : ' is-unread') + '">' +
          '<div style="display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap;align-items:center"><h3 style="font-size:1.3rem;margin:0">' + esc(m.subject) + '</h3>' + (m.read ? '' : '<span class="chip chip--slate">Unread</span>') + '</div>' +
          '<div class="message-meta"><span><strong style="color:var(--ink)">' + esc(m.name) + '</strong></span><a href="mailto:' + esc(m.email) + '?subject=' + encodeURIComponent('Re: ' + m.subject) + '">' + esc(m.email) + '</a><span>' + esc(new Date(m.createdAt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })) + '</span></div>' +
          '<p>' + esc(m.message) + '</p>' +
          '<div class="row-actions">' +
            '<a class="btn btn--sm" href="mailto:' + esc(m.email) + '?subject=' + encodeURIComponent('Re: ' + m.subject) + '">Reply by email</a>' +
            '<button class="btn btn--sm btn--ghost" type="button" data-toggle-read="' + esc(m.id) + '">' + (m.read ? 'Mark as unread' : 'Mark as read') + '</button>' +
            '<button class="btn btn--sm btn--ghost" type="button" data-delete-message="' + esc(m.id) + '">Delete<span class="sr-only"> message from ' + esc(m.name) + '</span></button>' +
          '</div></article>'
      )).join('') : '<div class="empty" style="border:0">Your inbox is empty.</div>') + '</div>';
  }

  function noticeForm(prefix, n) {
    return '<div class="form" data-keep>' +
      '<div class="form-row">' +
        sel(prefix + '-kind', 'Type', n.kind, [['announcement', 'Announcement'], ['quote', 'Quote']]) +
        '<div class="field"><label for="' + prefix + '-title">Title (announcements)</label><input id="' + prefix + '-title" value="' + esc(n.title) + '"></div>' +
      '</div>' +
      '<div class="field"><label for="' + prefix + '-text">Text</label><textarea id="' + prefix + '-text" required style="min-height:90px">' + esc(n.text) + '</textarea></div>' +
      '<div class="field"><label for="' + prefix + '-author">Author (quotes)</label><input id="' + prefix + '-author" value="' + esc(n.author) + '"></div>' +
      '<label class="check" for="' + prefix + '-visible"><input type="checkbox" id="' + prefix + '-visible"' + (n.visible ? ' checked' : '') + '> Show on the website</label>' +
    '</div>';
  }

  function readNotice(prefix) {
    return {
      kind: $('#' + prefix + '-kind').value,
      title: $('#' + prefix + '-title').value.trim(),
      text: $('#' + prefix + '-text').value.trim(),
      author: $('#' + prefix + '-author').value.trim(),
      visible: $('#' + prefix + '-visible').checked
    };
  }

  function renderNotices() {
    const list = state.notices;
    view.innerHTML = title('Notices', 'Announcements and quotes shown on the home page') +
      '<div class="panel"><h2>Add a notice</h2>' + noticeForm('nn', { kind: 'announcement', title: '', text: '', author: '', visible: true }) +
        '<div class="row-actions" style="margin-top:1rem"><button class="btn" type="button" data-add-notice>Add notice</button></div></div>' +
      '<div class="panel"><h2>All notices</h2><div class="notice-admin">' + (list.length ? list.map(n => {
        if (ui.editNotice === n.id) {
          return '<div class="notice-item">' + noticeForm('en-' + n.id, n) +
            '<div class="row-actions"><button class="btn btn--sm" type="button" data-save-notice="' + esc(n.id) + '">Save</button><button class="btn btn--sm btn--ghost" type="button" data-cancel-notice>Close</button></div></div>';
        }
        return '<div class="notice-item' + (n.visible ? '' : ' is-hidden') + '">' +
          '<div style="display:flex;gap:.5rem;flex-wrap:wrap"><span class="chip' + (n.kind === 'quote' ? ' chip--peach' : '') + '">' + (n.kind === 'quote' ? 'Quote' : 'Announcement') + '</span>' +
          (n.visible ? '<span class="chip chip--ok">Shown</span>' : '<span class="chip chip--slate">Hidden</span>') + '</div>' +
          (n.title ? '<h3 style="margin:0;font-size:1.3rem">' + esc(n.title) + '</h3>' : '') +
          '<p>' + esc(n.text) + (n.author ? ' <span style="color:var(--muted)">· ' + esc(n.author) + '</span>' : '') + '</p>' +
          '<div class="row-actions">' +
            '<button class="btn btn--sm btn--ghost" type="button" data-toggle-notice="' + esc(n.id) + '">' + (n.visible ? 'Hide' : 'Show') + '</button>' +
            '<button class="btn btn--sm btn--ghost" type="button" data-edit-notice="' + esc(n.id) + '">Edit</button>' +
            '<button class="btn btn--sm btn--ghost" type="button" data-delete-notice="' + esc(n.id) + '">Delete</button>' +
          '</div></div>';
      }).join('') : '<div class="empty">No notices yet.</div>') + '</div></div>';
  }

  function renderMore() {
    const subs = [['subscribers', 'Subscribers'], ['closures', 'Closures'], ['export', 'Export'], ['reset', 'Reset data']];
    const nav = '<div class="subnav" role="group" aria-label="More sections">' + subs.map(s => '<button type="button" data-more-sub="' + s[0] + '" aria-pressed="' + (ui.moreSub === s[0]) + '">' + s[1] + '</button>').join('') + '</div>';
    let body = '';
    if (ui.moreSub === 'subscribers') {
      const list = state.subscribers.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      body = '<div class="panel"><div class="panel-head"><h2>Mailing list</h2><button class="btn btn--sm" type="button" data-export="subscribers">Export CSV</button></div>' +
        (list.length ? '<div class="table-wrap"><table class="data" style="min-width:520px"><thead><tr><th scope="col">Name</th><th scope="col">Email</th><th scope="col">Subscribed</th><th scope="col"><span class="sr-only">Actions</span></th></tr></thead><tbody>' +
          list.map(s => '<tr><td>' + esc(s.name || '—') + '</td><td>' + esc(s.email) + '</td><td>' + esc(L.fmtDate(s.createdAt)) + '</td><td><button class="btn btn--sm btn--ghost" type="button" data-delete-sub="' + esc(s.id) + '">Remove<span class="sr-only"> ' + esc(s.email) + '</span></button></td></tr>').join('') +
        '</tbody></table></div>' : '<div class="empty">No subscribers yet.</div>') + '</div>';
    } else if (ui.moreSub === 'closures') {
      const c = state.closures;
      const cls = ui.closureClass || (state.classes[0] && state.classes[0].id) || '';
      const clsObj = L.classById(state, cls);
      const sessions = clsObj ? L.upcomingSessions(state, clsObj, 56).filter(s => !c.sessions.some(x => x.classId === s.classId && x.date === s.date && x.time === s.time)) : [];
      body = '<div class="closure-grid">' +
        '<div class="panel"><h2>Close a date</h2><p style="color:var(--muted)">No classes or stays can be booked on a closed date.</p>' +
          '<div class="inline-form" data-keep><div class="field"><label for="close-date">Date</label><input type="date" id="close-date" min="' + L.todayISO() + '"></div><button class="btn" type="button" data-close-date>Close date</button></div>' +
          (c.dates.length ? '<ul class="tag-list" aria-label="Closed dates">' + c.dates.slice().sort().map(d => '<li>' + esc(L.fmtDate(d)) + ' <button class="btn btn--sm btn--ghost" type="button" data-reopen-date="' + d + '">Reopen<span class="sr-only"> ' + esc(L.fmtDate(d)) + '</span></button></li>').join('') + '</ul>' : '<p style="margin:.8rem 0 0;color:var(--muted)">No dates closed.</p>') +
        '</div>' +
        '<div class="panel"><h2>Closed weekdays</h2><p style="color:var(--muted)">Classes are not offered on checked days.</p>' +
          '<fieldset style="border:0;padding:0;margin:0"><legend class="sr-only">Closed weekdays</legend><div class="weekday-checks">' +
          [1, 2, 3, 4, 5, 6, 0].map(d => '<label><input type="checkbox" data-weekday="' + d + '"' + (c.weekdays.indexOf(d) !== -1 ? ' checked' : '') + '> ' + L.DAY_NAMES[d] + '</label>').join('') +
          '</div></fieldset></div>' +
        '<div class="panel" style="grid-column:1/-1"><h2>Close a single session</h2>' +
          '<div class="toolbar">' + sel('close-class', 'Class', cls, state.classes.map(x => [x.id, x.name])) +
            '<div class="field" style="flex:1 1 240px"><label for="close-session">Session</label><select id="close-session">' +
              (sessions.length ? sessions.map(s => '<option value="' + s.date + '|' + s.time + '">' + esc(L.fmtDate(s.date)) + ', ' + L.fmtTime(s.time) + ' · ' + s.taken + ' booked</option>').join('') : '<option value="">No upcoming sessions</option>') +
            '</select></div><button class="btn" type="button" data-close-session' + (sessions.length ? '' : ' disabled') + '>Close session</button></div>' +
          (c.sessions.length ? '<ul class="tag-list" aria-label="Closed sessions">' + c.sessions.slice().sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).map((s, i) => {
            const co = L.classById(state, s.classId);
            return '<li>' + esc((co ? co.name : 'Class') + ' · ' + L.fmtDate(s.date) + ', ' + L.fmtTime(s.time)) + ' <button class="btn btn--sm btn--ghost" type="button" data-reopen-session="' + esc(s.classId + '|' + s.date + '|' + s.time) + '">Reopen</button></li>';
          }).join('') + '</ul>' : '<p style="margin:.8rem 0 0;color:var(--muted)">No single sessions closed.</p>') +
        '</div></div>';
    } else if (ui.moreSub === 'export') {
      body = '<div class="panel"><h2>Export data</h2><p style="color:var(--muted)">Each file opens directly in Excel, Numbers or Google Sheets.</p>' +
        '<div class="row-actions"><button class="btn" type="button" data-export="bookings">Bookings CSV</button><button class="btn" type="button" data-export="subscribers">Subscribers CSV</button><button class="btn" type="button" data-export="messages">Messages CSV</button></div></div>';
    } else {
      body = '<div class="panel"><h2>Reset demo data</h2><p style="color:var(--muted)">Restore every class, booking, pass, message, subscriber, closure and notice to the original sample data. The website updates straight away.</p>' +
        '<button class="btn btn--danger" type="button" data-reset>Reset all data</button></div>';
    }
    view.innerHTML = title('More', 'Subscribers, closures, exports and data') + nav + body;
  }

  function snapshot() {
    const vals = {};
    $$('[data-keep] input, [data-keep] textarea, [data-keep] select', view).forEach(el => {
      if (!el.id || el.type === 'file') return;
      vals[el.id] = el.type === 'checkbox' ? el.checked : el.value;
    });
    const a = document.activeElement;
    return { vals: vals, focus: a && view.contains(a) && a.id ? a.id : null, scroll: window.scrollY };
  }

  function restore(snap) {
    Object.keys(snap.vals).forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      if (el.type === 'checkbox') el.checked = snap.vals[id];
      else el.value = snap.vals[id];
    });
    if (snap.focus) {
      const el = document.getElementById(snap.focus);
      if (el) el.focus({ preventScroll: true });
    }
    window.scrollTo(0, snap.scroll);
  }

  function keepAndRender(mutate) {
    const snap = snapshot();
    if (mutate) mutate();
    render();
    restore(snap);
  }

  function render() {
    updateTabs();
    if (ui.tab === 'today') renderToday();
    else if (ui.tab === 'bookings') renderBookings();
    else if (ui.tab === 'classes') renderClasses();
    else if (ui.tab === 'messages') renderMessages();
    else if (ui.tab === 'notices') renderNotices();
    else renderMore();
  }

  function setTab(tab, focusMain) {
    if (TABS.indexOf(tab) === -1) tab = 'today';
    ui.tab = tab;
    if (location.hash.slice(1) !== tab) history.replaceState(null, '', tab === 'today' ? 'admin.html' : '#' + tab);
    state = L.load();
    render();
    if (focusMain) $('#admin-main').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  $('#admin-tabs').addEventListener('click', e => {
    const b = e.target.closest('[data-tab]');
    if (b) setTab(b.dataset.tab, false);
  });

  $('#admin-tabs').addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault();
    let i = TABS.indexOf(ui.tab);
    if (e.key === 'ArrowRight') i = (i + 1) % TABS.length;
    else if (e.key === 'ArrowLeft') i = (i - 1 + TABS.length) % TABS.length;
    else if (e.key === 'Home') i = 0;
    else i = TABS.length - 1;
    setTab(TABS[i], false);
    $('#tab-' + TABS[i]).focus();
  });

  function exportCSV(which) {
    state = L.load();
    const stamp = L.todayISO();
    if (which === 'bookings') {
      const rows = state.bookings.slice().sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).map(b => [
        b.ref, b.status === 'new' ? 'New' : b.status === 'confirmed' ? 'Confirmed' : 'Cancelled', kindLabel(b.kind), L.itemName(state, b),
        b.date, b.time ? L.fmtTime(b.time) : '', b.checkout, b.houseId ? (L.houseById(b.houseId) || {}).name : '',
        b.kind === 'stay' ? (b.nights || 2) : '', b.guests || 1, L.extrasText(b),
        b.name, b.email, b.phone, b.price, b.paidWith === 'pass' ? 'Flexi pass' : 'Card', b.passCode, b.issuedCode, b.notes, b.createdAt.slice(0, 10)
      ]);
      L.download('lakeside-bookings-' + stamp + '.csv', L.csv(['Reference', 'Status', 'Type', 'Booking', 'Date', 'Time', 'Check-out', 'House', 'Nights', 'Guests', 'Extras', 'Name', 'Email', 'Phone', 'Price (CAD)', 'Paid with', 'Pass code used', 'Pass code issued', 'Notes', 'Created'], rows));
    } else if (which === 'subscribers') {
      L.download('lakeside-subscribers-' + stamp + '.csv', L.csv(['Name', 'Email', 'Subscribed'], state.subscribers.map(s => [s.name, s.email, s.createdAt])));
    } else {
      L.download('lakeside-messages-' + stamp + '.csv', L.csv(['Date', 'Name', 'Email', 'Subject', 'Message', 'Read'], state.messages.map(m => [m.createdAt.slice(0, 16).replace('T', ' '), m.name, m.email, m.subject, m.message, m.read ? 'Yes' : 'No'])));
    }
    toast('CSV downloaded.');
  }

  view.addEventListener('click', async e => {
    const t = e.target.closest('button, [data-dropzone]');
    if (!t) return;
    const d = t.dataset;

    if (d.dropzone) { const input = $('#' + d.dropzone + '-file'); if (input) input.click(); return; }
    if (d.export) { exportCSV(d.export); return; }

    if (d.confirmBooking) {
      act(s => { const b = s.bookings.find(x => x.id === d.confirmBooking); if (b && b.status === 'new') b.status = 'confirmed'; }, 'Booking confirmed.');
      return;
    }
    if (t.hasAttribute('data-confirm-all')) {
      act(s => { s.bookings.forEach(b => { if (b.status === 'new') b.status = 'confirmed'; }); }, 'All new bookings confirmed.');
      return;
    }
    if (d.cancelBooking) {
      const b = state.bookings.find(x => x.id === d.cancelBooking);
      if (!b) return;
      const extra = b.kind === 'pass' ? ' The pass code ' + b.issuedCode + ' will be voided.' : (b.classes && b.classes.length) ? ' Its group class spots are released too.' : b.passCode ? ' The visit will be returned to pass ' + b.passCode + '.' : ' The spot will be released.';
      if (!(await confirmDialog('Cancel booking ' + b.ref + '?', b.name + ' · ' + L.itemName(state, b) + ' · ' + L.whenText(b) + '.' + extra, 'Cancel booking', true))) return;
      act(s => { L.cancelBooking(s, d.cancelBooking); }, b.kind === 'pass' ? 'Pass purchase cancelled and code voided.' : b.passCode ? 'Booking cancelled. Visit returned to the pass.' : 'Booking cancelled. The spot is free again.');
      return;
    }

    if (d.classesSub) { ui.classesSub = d.classesSub; render(); return; }
    if (t.hasAttribute('data-open-add')) { ui.addClassOpen = true; ui.addClassImage = ''; ui.editSlots.add = [{ day: 2, time: '10:00' }]; render(); $('#add-name').focus(); return; }
    if (t.hasAttribute('data-cancel-add')) { ui.addClassOpen = false; render(); return; }
    if (d.addSlot) {
      const p = d.addSlot;
      const key = p === 'add' ? 'add' : p.replace(/^edit-/, '');
      keepAndRender(() => { ui.editSlots[key] = readSlots(p).concat([{ day: 2, time: '10:00' }]); });
      const rows = $$('[data-slots="' + p + '"] .slot-row');
      const last = rows[rows.length - 1];
      if (last) $('[data-slot-day]', last).focus();
      return;
    }
    if (d.removeSlot !== undefined) {
      const wrap = t.closest('[data-slots]');
      const p = wrap.dataset.slots;
      const key = p === 'add' ? 'add' : p.replace(/^edit-/, '');
      const idx = Number(d.removeSlot);
      const snap = snapshot();
      ui.editSlots[key] = readSlots(p).filter((_, i) => i !== idx);
      Object.keys(snap.vals).forEach(id => { if (id.indexOf(p + '-day-') === 0 || id.indexOf(p + '-time-') === 0) delete snap.vals[id]; });
      snap.focus = null;
      render();
      restore(snap);
      const btn = $('[data-add-slot="' + p + '"]');
      if (btn) btn.focus();
      return;
    }
    if (t.hasAttribute('data-save-add')) {
      const r = readClassForm('add');
      if (r.errors.length) { showErrors('add', r.errors); return; }
      const ok = act(s => {
        const base = r.data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'class';
        let id = base; let n = 2;
        while (s.classes.some(c => c.id === id)) { id = base + '-' + n; n += 1; }
        s.classes.push(Object.assign({ id: id, image: ui.addClassImage || L.PHOTOS.studio }, r.data));
      }, r.data.name + ' added to the schedule.');
      if (ok) { ui.addClassOpen = false; ui.addClassImage = ''; ui.editSlots.add = null; render(); }
      return;
    }
    if (d.editClass) {
      ui.editClass = ui.editClass === d.editClass ? null : d.editClass;
      delete ui.editSlots[d.editClass];
      delete ui.editImage[d.editClass];
      render();
      const first = $('#edit-' + d.editClass + '-name');
      if (first) first.focus();
      else { const b = $('[data-edit-class="' + d.editClass + '"]'); if (b) b.focus(); }
      return;
    }
    if (d.saveClass) {
      const id = d.saveClass;
      const r = readClassForm('edit-' + id);
      if (r.errors.length) { showErrors('edit-' + id, r.errors); return; }
      const ok = act(s => {
        const c = s.classes.find(x => x.id === id);
        if (!c) throw L.fail('This class no longer exists.');
        const taken = s.bookings.filter(b => b.kind === 'class' && b.itemId === id && b.status !== 'cancelled' && b.date >= L.todayISO());
        const maxTaken = taken.reduce((m, b) => { const k = b.date + b.time; m[k] = (m[k] || 0) + (b.guests || 1); return m; }, {});
        const peak = Object.keys(maxTaken).reduce((m, k) => Math.max(m, maxTaken[k]), 0);
        if (r.data.capacity < peak) throw L.fail('A session already has ' + peak + ' bookings. Capacity can’t go below that.');
        Object.assign(c, r.data);
        if (ui.editImage[id]) c.image = ui.editImage[id];
      }, 'Changes saved.');
      if (ok) { ui.editClass = null; delete ui.editSlots[id]; delete ui.editImage[id]; render(); }
      return;
    }
    if (d.deleteClass) {
      const id = d.deleteClass;
      state = L.load();
      const c = L.classById(state, id);
      const active = activeBookingsFor(id).length;
      if (active) {
        await confirmDialog('This class has active bookings', c.name + ' has ' + active + ' active ' + (active === 1 ? 'booking' : 'bookings') + '. Cancel them in Bookings before deleting the class.', 'Go to bookings', false).then(go => {
          if (go) { ui.bookingFilter = { q: c.name, kind: 'class', status: 'all', when: 'upcoming' }; setTab('bookings', true); }
        });
        return;
      }
      if (!(await confirmDialog('Delete ' + c.name + '?', 'The class will be removed from the website and the schedule.', 'Delete class', true))) return;
      act(s => {
        const t2 = L.todayISO();
        if (s.bookings.some(b => b.kind === 'class' && b.itemId === id && b.status !== 'cancelled' && b.date >= t2)) throw L.fail('This class has new active bookings. Cancel them first.');
        s.classes = s.classes.filter(x => x.id !== id);
        s.closures.sessions = s.closures.sessions.filter(x => x.classId !== id);
      }, c.name + ' deleted.');
      return;
    }

    if (t.hasAttribute('data-add-extra') || d.saveExtra) {
      const p = d.saveExtra ? 'x-' + d.saveExtra : 'xn';
      const v = id => $('#' + p + '-' + id);
      const data = { name: v('name').value.trim(), price: Number(v('price').value), unit: v('unit').value.trim() || 'each', max: Math.max(1, Math.round(Number(v('max').value) || 1)), description: v('desc').value.trim(), perNight: v('pn').checked, active: v('active').checked };
      const errs = [];
      if (data.name.length < 2) errs.push(['name', 'Please enter a name.']);
      if (!(data.price >= 0) || v('price').value === '') errs.push(['price', 'Please enter a price.']);
      if (errs.length) { showErrors(p, errs); return; }
      if (d.saveExtra) act(s => { const x = (s.extras || []).find(y => y.id === d.saveExtra); if (!x) throw L.fail('This extra no longer exists.'); Object.assign(x, data); }, 'Extra saved.');
      else act(s => { s.extras = s.extras || []; s.extras.push(Object.assign({ id: L.uid('x') }, data)); }, data.name + ' added.');
      return;
    }
    if (d.deleteExtra) {
      if (!(await confirmDialog('Delete this extra?', 'Guests will no longer be able to add it. Existing bookings keep it.', 'Delete', true))) return;
      act(s => { s.extras = (s.extras || []).filter(x => x.id !== d.deleteExtra); }, 'Extra deleted.');
      return;
    }
    if (d.toggleRead) { act(s => { const m = s.messages.find(x => x.id === d.toggleRead); if (m) m.read = !m.read; }); return; }
    if (d.deleteMessage) {
      if (!(await confirmDialog('Delete this message?', 'It will be removed from the inbox for good.', 'Delete', true))) return;
      act(s => { s.messages = s.messages.filter(x => x.id !== d.deleteMessage); }, 'Message deleted.');
      return;
    }

    if (t.hasAttribute('data-add-notice')) {
      const n = readNotice('nn');
      if (n.text.length < 3) { showErrors('nn', [['text', 'Please write the notice text.']]); return; }
      if (act(s => { s.notices.unshift(Object.assign({ id: L.uid('n') }, n)); }, 'Notice added.')) render();
      return;
    }
    if (d.toggleNotice) { act(s => { const n = s.notices.find(x => x.id === d.toggleNotice); if (n) n.visible = !n.visible; }); const b = $('[data-toggle-notice="' + d.toggleNotice + '"]'); if (b) b.focus(); return; }
    if (d.editNotice) { ui.editNotice = d.editNotice; render(); const f = $('#en-' + d.editNotice + '-text'); if (f) f.focus(); return; }
    if (t.hasAttribute('data-cancel-notice')) { const id = ui.editNotice; ui.editNotice = null; render(); const b = $('[data-edit-notice="' + id + '"]'); if (b) b.focus(); return; }
    if (d.saveNotice) {
      const id = d.saveNotice;
      const n = readNotice('en-' + id);
      if (n.text.length < 3) { showErrors('en-' + id, [['text', 'Please write the notice text.']]); return; }
      ui.editNotice = null;
      act(s => { const x = s.notices.find(y => y.id === id); if (!x) throw L.fail('This notice no longer exists.'); Object.assign(x, n); }, 'Notice saved.');
      return;
    }
    if (d.deleteNotice) {
      if (!(await confirmDialog('Delete this notice?', 'It will disappear from the website straight away.', 'Delete', true))) return;
      act(s => { s.notices = s.notices.filter(x => x.id !== d.deleteNotice); }, 'Notice deleted.');
      return;
    }

    if (d.moreSub) { ui.moreSub = d.moreSub; render(); const b = $('[data-more-sub="' + d.moreSub + '"]'); if (b) b.focus(); return; }
    if (d.deleteSub) {
      const s0 = state.subscribers.find(x => x.id === d.deleteSub);
      if (!(await confirmDialog('Remove subscriber?', (s0 ? s0.email : '') + ' will be removed from the mailing list.', 'Remove', true))) return;
      act(s => { s.subscribers = s.subscribers.filter(x => x.id !== d.deleteSub); }, 'Subscriber removed.');
      return;
    }
    if (t.hasAttribute('data-close-date')) {
      const v = $('#close-date').value;
      if (!v) { showErrors('close', [['date', 'Please choose a date.']]); return; }
      act(s => { if (s.closures.dates.indexOf(v) === -1) s.closures.dates.push(v); }, L.fmtDate(v) + ' is now closed.');
      return;
    }
    if (d.reopenDate) { act(s => { s.closures.dates = s.closures.dates.filter(x => x !== d.reopenDate); }, L.fmtDate(d.reopenDate) + ' reopened.'); return; }
    if (t.hasAttribute('data-close-session')) {
      const v = $('#close-session').value;
      const cls = $('#close-class').value;
      if (!v) return;
      const p = v.split('|');
      act(s => { s.closures.sessions.push({ classId: cls, date: p[0], time: p[1] }); }, 'Session closed.');
      return;
    }
    if (d.reopenSession) {
      const p = d.reopenSession.split('|');
      act(s => { s.closures.sessions = s.closures.sessions.filter(x => !(x.classId === p[0] && x.date === p[1] && x.time === p[2])); }, 'Session reopened.');
      return;
    }
    if (t.hasAttribute('data-reset')) {
      if (!(await confirmDialog('Reset all data?', 'Every change made in this browser will be replaced with the original sample data.', 'Reset data', true))) return;
      L.reset();
      state = L.load();
      ui.editClass = null; ui.addClassOpen = false; ui.editNotice = null;
      render();
      toast('All data has been reset.');
    }
  });

  view.addEventListener('keydown', e => {
    const z = e.target.closest('[data-dropzone]');
    if (z && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const input = $('#' + z.dataset.dropzone + '-file'); if (input) input.click(); }
  });

  view.addEventListener('change', e => {
    const t = e.target;
    if (t.type === 'file' && t.files && t.files[0]) {
      handleFile(t.id.replace(/-file$/, ''), t.files[0]);
      t.value = '';
      return;
    }
    if (t.id === 'bf-when' || t.id === 'bf-kind' || t.id === 'bf-status') {
      ui.bookingFilter[t.id.slice(3)] = t.value;
      render();
      $('#' + t.id).focus();
      return;
    }
    if (t.dataset.weekday !== undefined) {
      const d = Number(t.dataset.weekday);
      const checked = t.checked;
      act(s => {
        const w = s.closures.weekdays.filter(x => x !== d);
        if (checked) w.push(d);
        s.closures.weekdays = w;
      }, L.DAY_NAMES[d] + (checked ? ' closed.' : ' reopened.'));
      const cb = $('[data-weekday="' + d + '"]');
      if (cb) cb.focus();
      return;
    }
    if (t.id === 'close-class') { ui.closureClass = t.value; render(); $('#close-class').focus(); }
  });

  view.addEventListener('input', e => {
    if (e.target.id === 'bf-q') {
      ui.bookingFilter.q = e.target.value;
      const pos = e.target.selectionStart;
      render();
      const q = $('#bf-q');
      q.focus();
      try { q.setSelectionRange(pos, pos); } catch (err) { q.value = ui.bookingFilter.q; }
    }
  });

  view.addEventListener('dragover', e => {
    const z = e.target.closest('[data-dropzone]');
    if (!z) return;
    e.preventDefault();
    z.classList.add('is-over');
  });
  view.addEventListener('dragleave', e => {
    const z = e.target.closest('[data-dropzone]');
    if (z && !z.contains(e.relatedTarget)) z.classList.remove('is-over');
  });
  view.addEventListener('drop', e => {
    const z = e.target.closest('[data-dropzone]');
    if (!z) return;
    e.preventDefault();
    z.classList.remove('is-over');
    const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) handleFile(z.dataset.dropzone, f);
  });
  window.addEventListener('dragover', e => { if (!e.target.closest || !e.target.closest('[data-dropzone]')) e.preventDefault(); });
  window.addEventListener('drop', e => { if (!e.target.closest || !e.target.closest('[data-dropzone]')) e.preventDefault(); });

  L.subscribe(fresh => {
    state = fresh;
    if (confirmModal.open) { updateTabs(); return; }
    keepAndRender();
  });

  window.addEventListener('hashchange', () => setTab(location.hash.slice(1) || 'today', false));

  setTab(location.hash.slice(1) || 'today', false);
})();

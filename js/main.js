/* ==========================================================================
   main.js — core: config → DOM binding, envelope opening, reveals, calendar,
   navigation, parallax, petals, share / add-to-calendar.
   Feature modules (music, countdown, gallery, rsvp, guestbook) register
   themselves with Wedding.register(name, init) and are started from here, each
   inside its own try/catch so one failing feature can never break the rest.
   ========================================================================== */
(() => {
  'use strict';

  const cfg = window.WEDDING_CONFIG;
  if (!cfg) { console.error('[wedding] js/config.js did not load — WEDDING_CONFIG is missing.'); return; }

  const doc = document;
  const root = doc.documentElement;
  const reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- language state (EN / AR) ---------- */
  const LANG_KEY = 'wedding-lang';
  let currentLang = (() => {
    try {
      const q = new URLSearchParams(window.location.search).get('lang');
      if (q === 'ar' || q === 'en') return q;
      const saved = window.localStorage.getItem(LANG_KEY);
      if (saved === 'ar' || saved === 'en') return saved;
    } catch (e) { /* ignore */ }
    return 'en';
  })();

  const UI_STRINGS = {
    en: {
      skipLink: 'Skip to the invitation',
      dear: 'Dear',
      factDate: 'Date',
      factTime: 'Time',
      factCeremony: 'Ceremony',
      factVenue: 'Venue',
      btnRsvp: 'Kindly RSVP',
      btnSaveDate: 'Save the date',
      eyebrowSaveDate: 'Save the date',
      countdownLabel: 'Counting down to forever',
      unitDays: 'Days',
      unitHours: 'Hours',
      unitMinutes: 'Minutes',
      unitSeconds: 'Seconds',
      btnCalendar: 'Add to calendar',
      eyebrowStory: 'How it began',
      titleStory: 'Our Story',
      eyebrowDetails: 'The celebration',
      titleDetails: 'Wedding Details',
      titleSchedule: 'Wedding Day Schedule',
      eyebrowGallery: 'Moments',
      titleGallery: 'Photo Gallery',
      eyebrowLocation: 'Find us',
      titleLocation: 'Location',
      btnMaps: 'Open in Google Maps',
      btnLoadMap: 'Show map here',
      eyebrowRsvp: 'Will you join us?',
      titleRsvp: 'RSVP',
      labelFullName: 'Full name',
      legendAttend: 'Will you be attending?',
      optAccept: 'Joyfully accept',
      optDecline: 'Regretfully decline',
      labelGuests: 'Number of guests (including you)',
      labelMsg: 'A message for the couple',
      optionalTag: '(optional)',
      btnSendRsvp: 'Send my reply',
      eyebrowWishes: 'With love',
      titleWishes: 'Wishes & Gifts',
      titleGuestbook: 'Guestbook',
      labelYourName: 'Your name',
      labelYourWish: 'Your wishes',
      btnSendWish: 'Send wishes',
      btnShare: 'Share this invitation',
      btnTop: 'Back to the top',
      dockHome: 'Home',
      dockDate: 'Date',
      dockStory: 'Story',
      dockDetails: 'Details',
      dockPhotos: 'Photos',
      dockRsvp: 'RSVP',
      toggleLabel: 'العربية',
      toggleAria: 'Switch language to Arabic',
      copiedMsg: 'Link copied to the clipboard.',
      copyManualMsg: 'Copy this link to share: ',
    },
    ar: {
      skipLink: 'الانتقال إلى الدعوة',
      dear: 'عزيزي / عزيزتي',
      factDate: 'التاريخ',
      factTime: 'الوقت',
      factCeremony: 'مراسم الزفاف',
      factVenue: 'المكان',
      btnRsvp: 'تأكيد الحضور',
      btnSaveDate: 'احفظ التاريخ',
      eyebrowSaveDate: 'احفظ التاريخ',
      countdownLabel: 'العدّ التنازلي ليوم العمر',
      unitDays: 'أيام',
      unitHours: 'ساعات',
      unitMinutes: 'دقائق',
      unitSeconds: 'ثوانٍ',
      btnCalendar: 'إضافة إلى التقويم',
      eyebrowStory: 'كيف بدأت حكايتنا',
      titleStory: 'قصتنا',
      eyebrowDetails: 'الاحتفال',
      titleDetails: 'تفاصيل الزفاف',
      titleSchedule: 'برنامج يوم الزفاف',
      eyebrowGallery: 'لحظاتنا',
      titleGallery: 'معرض الصور',
      eyebrowLocation: 'موقع الحفل',
      titleLocation: 'المكان',
      btnMaps: 'فتح في خرائط جوجل',
      btnLoadMap: 'عرض الخريطة هنا',
      eyebrowRsvp: 'هل ستشاركوننا الفرحة؟',
      titleRsvp: 'تأكيد الحضور',
      labelFullName: 'الاسم الكامل',
      legendAttend: 'هل ستحضر الحفل؟',
      optAccept: 'أحضر بكل سرور',
      optDecline: 'أعتذر عن الحضور',
      labelGuests: 'عدد الضيوف (بمن فيهم أنت)',
      labelMsg: 'رسالة للعروسين',
      optionalTag: '(اختياري)',
      btnSendRsvp: 'إرسال الرد',
      eyebrowWishes: 'بكل محبة',
      titleWishes: 'التهاني والهدايا',
      titleGuestbook: 'دفتر التهاني',
      labelYourName: 'اسمك',
      labelYourWish: 'أمنياتك للعروسين',
      btnSendWish: 'إرسال التهنئة',
      btnShare: 'مشاركة الدعوة',
      btnTop: 'العودة للأعلى',
      dockHome: 'الرئيسية',
      dockDate: 'التاريخ',
      dockStory: 'قصتنا',
      dockDetails: 'التفاصيل',
      dockPhotos: 'الصور',
      dockRsvp: 'الحضور',
      toggleLabel: 'English',
      toggleAria: 'التبديل إلى اللغة الإنجليزية',
      copiedMsg: 'تم نسخ رابط الدعوة بنجاح.',
      copyManualMsg: 'انسخ هذا الرابط للمشاركة: ',
    }
  };

  /* ---------- tiny helpers ---------- */
  const $ = (sel, scope = doc) => scope.querySelector(sel);
  const $$ = (sel, scope = doc) => Array.from(scope.querySelectorAll(sel));
  const getFrom = (obj, path) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
  const get = (path) => {
    if (currentLang === 'ar' && cfg.ar) {
      const arVal = getFrom(cfg.ar, path);
      if (arVal !== undefined) return arVal;
    }
    return getFrom(cfg, path);
  };
  const el = (tag, attrs = {}, children = []) => {
    const node = doc.createElement(tag);
    Object.keys(attrs).forEach((k) => {
      if (k === 'class') node.className = attrs[k];
      else if (k === 'text') node.textContent = attrs[k];
      else node.setAttribute(k, attrs[k]);
    });
    [].concat(children).forEach((c) => c && node.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c));
    return node;
  };
  const safeUrl = (u) => (typeof u === 'string' && /^https?:\/\//i.test(u.trim()) ? u.trim() : '');

  /* ---------- date helpers (always shown in the venue's time zone) ---------- */
  const target = new Date(cfg.date);
  const hasDate = !isNaN(target.getTime());
  if (!hasDate) console.warn('[wedding] config.date is not a valid ISO date:', cfg.date);

  const intl = (opts, date = target) => {
    const activeLocale = currentLang === 'ar' ? ((cfg.ar && cfg.ar.locale) || 'ar-EG') : (cfg.locale || 'en-GB');
    const base = Object.assign({}, opts);
    try {
      return new Intl.DateTimeFormat(activeLocale, cfg.timeZone ? Object.assign({ timeZone: cfg.timeZone }, base) : base).format(date);
    } catch (e) {
      try { return new Intl.DateTimeFormat(undefined, base).format(date); } catch (e2) { return ''; }
    }
  };
  const FORMATS = {
    'date-long': () => intl({ day: 'numeric', month: 'long', year: 'numeric' }),
    'weekday': () => intl({ weekday: 'long' }),
    'month-year': () => intl({ month: 'long', year: 'numeric' }),
    'time': () => intl({ hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase().replace(/\s+/g, ' ')
  };
  const zoneParts = (date = target) => {
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: cfg.timeZone || undefined, year: 'numeric', month: 'numeric', day: 'numeric'
      }).formatToParts(date);
      const o = {};
      parts.forEach((p) => { o[p.type] = parseInt(p.value, 10); });
      return { y: o.year, m: o.month, d: o.day };
    } catch (e) {
      return { y: date.getFullYear(), m: date.getMonth() + 1, d: date.getDate() };
    }
  };

  /* ---------- public namespace for the feature modules ---------- */
  const modules = [];
  const W = window.Wedding = {
    cfg, $, $$, el, get, safeUrl, reduceMotion, target, hasDate, zoneParts,
    guest: '',
    getLang: () => currentLang,
    t: (en, ar) => (currentLang === 'ar' ? ar : en),
    register(name, init) { modules.push({ name, init }); },
    formatDate(kind) { return FORMATS[kind] ? FORMATS[kind]() : ''; },
    copy(text) {
      if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(text).then(() => true, () => legacyCopy(text));
      }
      return Promise.resolve(legacyCopy(text));
    }
  };
  function legacyCopy(text) {
    try {
      const ta = el('textarea', { 'aria-hidden': 'true', tabindex: '-1', readonly: '' });
      ta.value = text; ta.style.cssText = 'position:fixed;top:-100px;opacity:0;';
      doc.body.appendChild(ta); ta.select();
      const ok = doc.execCommand('copy');
      ta.remove();
      return ok;
    } catch (e) { return false; }
  }

  /* ---------- bind config → DOM ---------- */
  function bindConfig() {
    root.lang = currentLang;
    root.dir = currentLang === 'ar' ? 'rtl' : 'ltr';

    const dict = UI_STRINGS[currentLang] || UI_STRINGS.en;
    const toggleBtn = $('#lang-toggle');
    if (toggleBtn) {
      const lbl = $('.lang-btn__text', toggleBtn);
      if (lbl) lbl.textContent = dict.toggleLabel;
      toggleBtn.setAttribute('aria-label', dict.toggleAria);
    }

    const localizedTitle = get('site.title');
    if (localizedTitle) doc.title = localizedTitle;

    $$('[data-i18n]').forEach((node) => {
      const key = node.getAttribute('data-i18n');
      if (dict[key] !== undefined) node.textContent = dict[key];
    });

    $$('[data-cfg]').forEach((node) => {
      const v = get(node.getAttribute('data-cfg'));
      if (typeof v === 'string') node.textContent = v;
    });
    if (hasDate) {
      $$('[data-fmt]').forEach((node) => {
        const out = W.formatDate(node.getAttribute('data-fmt'));
        if (out) node.textContent = out;
      });
    }
    const cFirst = get('couple.first') || cfg.couple.first;
    const cSecond = get('couple.second') || cfg.couple.second;
    const initial = (s) => (Array.from(String(s || '').trim())[0] || '').toUpperCase();
    $$('[data-monogram]').forEach((n) => {
      n.textContent = currentLang === 'ar'
        ? initial(cFirst) + ' و ' + initial(cSecond)
        : initial(cfg.couple.first) + '&' + initial(cfg.couple.second);
    });

    // optional ?guest=Name personalisation (set with textContent only — never HTML)
    try {
      const q = new URLSearchParams(window.location.search);
      const g = (q.get('guest') || q.get('to') || '').trim().slice(0, 60);
      if (g) {
        W.guest = g;
        const box = $('#intro-guest');
        if (box) {
          const gTarget = $('.intro__guest-name', box) || $('span:last-of-type', box);
          if (gTarget) gTarget.textContent = g;
          box.hidden = false;
        }
      }
    } catch (e) { /* URLSearchParams unsupported: ignore */ }

    renderStory(); renderEvents(); renderSchedule(); renderDressCode(); renderCalendar(); setupLocation();
    renderOptionalSections();
    prepareSplits();
    if (state.opened) {
      $$('[data-reveal], .name, .names, .section__head').forEach((n) => n.classList.add('in'));
    }
  }

  function setLanguage(lang) {
    if (lang !== 'ar' && lang !== 'en') return;
    currentLang = lang;
    try { window.localStorage.setItem(LANG_KEY, lang); } catch (e) { /* ignore */ }
    bindConfig();
    window.dispatchEvent(new CustomEvent('wedding:langchange', { detail: { lang } }));
  }

  function renderStory() {
    const host = $('#story-list');
    const items = get('story');
    if (!host || !Array.isArray(items) || !items.length) { const s = $('#story'); if (s) s.hidden = true; hideDock('story'); return; }
    host.textContent = '';
    items.forEach((it) => {
      host.appendChild(el('li', { class: 'tl-item' + (state.opened ? ' in' : ''), 'data-reveal': '' }, el('div', { class: 'card' }, [
        el('p', { class: 'tl-when', text: it.when || '' }),
        el('h3', { class: 'tl-title', text: it.title || '' }),
        el('p', { class: 'muted', text: it.text || '' })
      ])));
    });
  }

  function renderEvents() {
    const host = $('#event-list');
    const events = get('events');
    if (!host || !Array.isArray(events)) return;
    host.textContent = '';
    events.forEach((ev) => {
      host.appendChild(el('article', { class: 'card event' + (state.opened ? ' in' : ''), 'data-reveal': '' }, [
        el('h3', { class: 'card__title', text: ev.title || '' }),
        el('p', { class: 'event__time', text: ev.time || '' }),
        el('p', { class: 'event__venue', text: ev.venue || '' }),
        ev.address ? el('p', { text: ev.address }) : null,
        ev.note ? el('p', { class: 'event__note', text: ev.note }) : null
      ]));
    });
  }

  function renderSchedule() {
    const host = $('#schedule-list');
    const items = get('schedule');
    if (!host || !Array.isArray(items)) return;
    host.textContent = '';
    items.forEach((s) => host.appendChild(el('li', {}, [el('span', { class: 't', text: s.time || '' }), el('span', { class: 'l', text: s.label || '' })])));
  }

  function renderDressCode() {
    const sw = $('#swatch-list'); const dc = cfg.dressCode || {};
    if (sw && Array.isArray(dc.colors)) {
      sw.textContent = '';
      dc.colors.forEach((c) => {
        if (!/^#[0-9a-f]{3,8}$/i.test(c.hex || '')) return;
        const li = el('li', { class: 'swatch', role: 'img', 'aria-label': c.name || c.hex, title: c.name || '' });
        li.style.background = c.hex; sw.appendChild(li);
      });
    }
    const notes = $('#notes-list');
    const noteItems = get('notes');
    if (notes && Array.isArray(noteItems)) {
      notes.textContent = '';
      noteItems.forEach((n) => notes.appendChild(el('li', { text: n })));
    }
  }

  function renderCalendar() {
    const host = $('#calendar');
    if (!host) return;
    if (!hasDate) { host.hidden = true; return; }
    host.textContent = '';
    const { y, m, d } = zoneParts();
    const ws = currentLang === 'ar' ? 6 : (cfg.weekStartsOn === 0 ? 0 : 1);
    const offset = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() - ws + 7) % 7;
    const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const activeLocale = currentLang === 'ar' ? ((cfg.ar && cfg.ar.locale) || 'ar-EG') : (cfg.locale || 'en-GB');
    const utc = (opts, date) => { try { return new Intl.DateTimeFormat(activeLocale, Object.assign({ timeZone: 'UTC' }, opts)).format(date); } catch (e) { return ''; } };

    host.setAttribute('role', 'img');
    host.setAttribute('aria-label', `${utc({ month: 'long', year: 'numeric' }, new Date(Date.UTC(y, m - 1, 1)))}. ${W.formatDate('weekday')} ${W.formatDate('date-long')}.`);
    host.appendChild(el('p', { class: 'calendar__head', 'aria-hidden': 'true', text: utc({ month: 'long', year: 'numeric' }, new Date(Date.UTC(y, m - 1, 1))) }));
    const grid = el('div', { class: 'calendar__grid', 'aria-hidden': 'true' });
    for (let i = 0; i < 7; i++) grid.appendChild(el('span', { class: 'cal-dow', text: utc({ weekday: 'short' }, new Date(Date.UTC(2021, 0, 3 + ((ws + i) % 7)))) }));
    for (let i = 0; i < offset; i++) grid.appendChild(el('span', { class: 'cal-day is-empty' }));
    for (let n = 1; n <= days; n++) {
      grid.appendChild(el('span', { class: 'cal-day' + (n === d ? ' is-the-day' : '') }, n === d ? el('span', { text: currentLang === 'ar' ? n.toLocaleString('ar-EG') : String(n) }) : (currentLang === 'ar' ? n.toLocaleString('ar-EG') : String(n))));
    }
    host.appendChild(grid);
  }

  function setupLocation() {
    const v = cfg.venue || {};
    const link = $('#btn-maps');
    if (link) link.href = safeUrl(v.mapsUrl) || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(v.address || v.name || '');
    const btn = $('#btn-load-map'); const frame = $('#map-frame');
    if (!btn || !frame) return;
    if (!v.embedQuery) { btn.hidden = true; return; }
    btn.addEventListener('click', () => {
      // loaded only on demand so the map never slows the first paint
      frame.src = 'https://www.google.com/maps?q=' + encodeURIComponent(v.embedQuery) + '&output=embed';
      frame.hidden = false;
      $$('.map__art, .map__pin').forEach((n) => { n.style.display = 'none'; });
      btn.hidden = true;
    }, { once: true });
  }

  function renderOptionalSections() {
    const gbOn = !(cfg.guestbook && cfg.guestbook.enabled === false);
    const giftOn = !!(cfg.gifts && cfg.gifts.enabled !== false);
    if (!gbOn) { const g = $('#guestbook'); if (g) g.hidden = true; }
    if (!giftOn) { const g = $('#gifts'); if (g) g.hidden = true; }
    if (!gbOn && !giftOn) { const s = $('#wishes'); if (s) s.hidden = true; }
    else if (!gbOn || !giftOn) { const s = $('#wishes .details-split'); if (s) s.classList.add('is-single'); }
  }

  function hideDock(key) { const a = $(`.dock a[data-nav="${key}"]`); if (a) a.hidden = true; }

  /* ---------- add to calendar (.ics) & share ---------- */
  function setupActions() {
    const ics = $('#btn-ics');
    if (ics) {
      if (!hasDate) ics.hidden = true;
      else ics.addEventListener('click', downloadIcs);
    }
    const share = $('#btn-share');
    if (share) share.addEventListener('click', shareInvitation);
  }
  function downloadIcs() {
    const pad = (n) => String(n).padStart(2, '0');
    const stamp = (d) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;
    const esc = (s) => String(s || '').replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');
    const end = new Date(target.getTime() + (Number(cfg.durationHours) || 4) * 3600 * 1000);
    const v = cfg.venue || {};
    const body = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Wedding Invitation//EN', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
      `UID:wedding-${target.getTime()}@invitation`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(target)}`, `DTEND:${stamp(end)}`,
      `SUMMARY:${esc(`Wedding of ${cfg.couple.first} & ${cfg.couple.second}`)}`,
      `LOCATION:${esc([v.name, v.address].filter(Boolean).join(', '))}`,
      `DESCRIPTION:${esc(cfg.couple.message || '')}`, 'END:VEVENT', 'END:VCALENDAR'
    ].join('\r\n');
    const url = URL.createObjectURL(new Blob([body], { type: 'text/calendar;charset=utf-8' }));
    const a = el('a', { href: url, download: 'wedding-invitation.ics' });
    doc.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  function shareInvitation() {
    const status = $('#share-status');
    const url = window.location.href.split('#')[0];
    const say = (t) => { if (status) status.textContent = t; };
    const dict = UI_STRINGS[currentLang] || UI_STRINGS.en;
    const data = { title: get('site.title') || doc.title, text: get('closing.shareText') || '', url };
    if (navigator.share) { navigator.share(data).catch(() => { /* user cancelled */ }); return; }
    W.copy(url).then((ok) => say(ok ? dict.copiedMsg : dict.copyManualMsg + url));
  }

  /* ---------- scroll reveals ---------- */
  let revealIO = null;
  function prepareSplits() {
    let base = 380;
    $$('[data-split]').forEach((node) => {
      const cfgKey = node.getAttribute('data-cfg');
      const rawText = (cfgKey && typeof get(cfgKey) === 'string')
        ? get(cfgKey)
        : (node.dataset.splitRaw || node.textContent || '');
      node.dataset.splitRaw = rawText;
      const text = rawText;
      node.textContent = '';
      if (currentLang === 'ar') {
        node.textContent = text;
        return;
      }
      const chars = Array.from(text);
      node.appendChild(el('span', { class: 'sr-only', text }));
      chars.forEach((c, i) => {
        const s = el('span', { class: 'ch', 'aria-hidden': 'true', text: c });
        s.style.setProperty('--i', String(i));
        node.appendChild(s);
      });
      node.style.setProperty('--base', String(base));
      base += chars.length * 65 + 250;
    });
  }
  function staggerSiblings() {
    const seen = new Set();
    $$('[data-reveal]').forEach((n) => {
      const parent = n.parentElement;
      if (!parent || seen.has(parent)) return;
      seen.add(parent);
      let i = 0;
      Array.from(parent.children).forEach((c) => {
        if (c.hasAttribute('data-reveal')) { c.style.setProperty('--d', String(Math.min(i, 5) * 110)); i++; }
      });
    });
  }
  function startReveals() {
    const items = $$('[data-reveal], .name, .names, .section__head');
    const showAll = () => items.forEach((n) => n.classList.add('in'));
    if (!('IntersectionObserver' in window)) { showAll(); return; }
    try {
      // A `clip` reveal starts fully clipped (clip-path: inset(0 0 100% 0)); browsers clip an observed
      // element by its own clip-path, so it would never "intersect". Watch its parent instead.
      const watched = new Map();
      items.forEach((n) => {
        const t = n.getAttribute('data-reveal') === 'clip' && n.parentElement ? n.parentElement : n;
        if (!watched.has(t)) watched.set(t, []);
        watched.get(t).push(n);
      });
      revealIO = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          (watched.get(e.target) || [e.target]).forEach((n) => n.classList.add('in'));
          revealIO.unobserve(e.target);          // reveal once, then stop watching
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      watched.forEach((_, t) => revealIO.observe(t));
    } catch (err) { showAll(); }
  }

  /* ---------- dock active state ---------- */
  function setupNav() {
    const links = $$('.dock a[data-nav]');
    if (!links.length || !('IntersectionObserver' in window)) return;
    const map = new Map();
    links.forEach((a) => { const s = doc.getElementById(a.getAttribute('data-nav')); if (s) map.set(s, a); });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => { a.classList.remove('is-active'); a.removeAttribute('aria-current'); });
        const a = map.get(e.target);
        if (a) { a.classList.add('is-active'); a.setAttribute('aria-current', 'true'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((a, s) => io.observe(s));
  }

  /* ---------- parallax (subtle, transform-only, rAF-throttled) ---------- */
  function setupParallax() {
    const nodes = $$('[data-parallax]');
    if (!nodes.length || reduceMotion) return;
    let queued = false;
    const update = () => {
      queued = false;
      const vh = window.innerHeight;
      nodes.forEach((n) => {
        const r = n.parentElement.getBoundingClientRect();
        if (r.bottom < -300 || r.top > vh + 300) return;
        n.style.setProperty('--py', ((r.top + r.height / 2 - vh / 2) * parseFloat(n.getAttribute('data-parallax'))).toFixed(1) + 'px');
      });
    };
    const onScroll = () => { if (!queued) { queued = true; window.requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();
  }

  /* ---------- falling petals ---------- */
  function setupPetals() {
    if (reduceMotion) return;
    const lightColors = ['#E8C2BC', '#C9D6EA', '#DDB2AB', '#A9BEDD'];
    const darkColors = ['#E8C2BC', '#FBF8F2', '#E2C98F', '#C9D6EA'];
    const pause = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
      entries.forEach((e) => e.target.classList.toggle('is-paused', !e.isIntersecting));
    }) : null;
    $$('[data-petals]').forEach((box) => {
      const n = Math.min(parseInt(box.getAttribute('data-petals'), 10) || 10, 24);
      const colors = box.closest('.closing') ? darkColors : lightColors;
      for (let i = 0; i < n; i++) {
        const p = el('i', { class: 'petal' });
        p.style.setProperty('--x', (Math.random() * 100).toFixed(1) + '%');
        p.style.setProperty('--s', (8 + Math.random() * 10).toFixed(1) + 'px');
        p.style.setProperty('--c', colors[i % colors.length]);
        p.style.setProperty('--dur', (12 + Math.random() * 10).toFixed(1) + 's');
        p.style.setProperty('--dl', (-Math.random() * 20).toFixed(1) + 's');
        p.style.setProperty('--sway', (Math.random() * 90 - 20).toFixed(0) + 'px');
        box.appendChild(p);
      }
      if (pause) pause.observe(box);
    });
  }

  /* ---------- opening envelope ---------- */
  const state = { opening: false, opened: false };
  function setInert(on) {
    ['#main', '#dock', '#music-btn'].forEach((sel) => { const n = $(sel); if (n && 'inert' in n) n.inert = on; });
  }
  function finishOpen() {
    if (state.opened) return;
    state.opened = true;
    const intro = $('#intro');
    if (intro) intro.hidden = true;
    root.classList.remove('is-locked');
    root.classList.add('is-open');
    setInert(false);
    const hash = window.location.hash && doc.getElementById(window.location.hash.slice(1));
    if (hash) hash.scrollIntoView(); else window.scrollTo(0, 0);
    startReveals();
    const hero = $('#hero');
    if (hero && !hash) hero.focus({ preventScroll: true });
  }
  function setupIntro() {
    const intro = $('#intro'); const seal = $('#seal');
    staggerSiblings();
    if (!intro || !seal || (cfg.intro && cfg.intro.enabled === false)) {
      if (intro) intro.hidden = true;
      finishOpen();
      return;
    }
    // sparkles
    const sp = $('.intro__sparkles', intro);
    if (sp && !reduceMotion) {
      for (let i = 0; i < 22; i++) {
        const s = el('i');
        s.style.cssText = `--x:${(Math.random() * 100).toFixed(1)}%;--y:${(Math.random() * 100).toFixed(1)}%;--s:${(2 + Math.random() * 4).toFixed(1)}px;--t:${(3 + Math.random() * 4).toFixed(1)}s;--dl:${(-Math.random() * 6).toFixed(1)}s`;
        sp.appendChild(s);
      }
    }
    root.classList.add('is-locked');
    setInert(true);
    try { seal.focus({ preventScroll: true }); } catch (e) { /* ignore */ }

    seal.addEventListener('click', () => {
      if (state.opening) return;            // ignore repeated taps
      state.opening = true;
      seal.setAttribute('aria-disabled', 'true');
      if (W.music && typeof W.music.start === 'function') W.music.start();   // user gesture → autoplay allowed
      intro.classList.add('is-opening');
      const leaveAt = reduceMotion ? 0 : 2500;
      window.setTimeout(() => intro.classList.add('is-leaving'), leaveAt);
      window.setTimeout(finishOpen, leaveAt + (reduceMotion ? 50 : 1000));
    }, { once: true });
  }

  /* ---------- boot ---------- */
  function boot() {
    bindConfig();
    setupActions();
    const langBtn = $('#lang-toggle');
    if (langBtn) {
      langBtn.addEventListener('click', () => {
        setLanguage(currentLang === 'ar' ? 'en' : 'ar');
      });
    }
    modules.forEach((m) => {
      try { m.init(W); } catch (err) { console.error('[wedding] feature "' + m.name + '" failed to start:', err); }
    });
    setupNav(); setupParallax(); setupPetals();
    setupIntro();
  }
  if (doc.readyState === 'complete') boot(); else doc.addEventListener('DOMContentLoaded', boot);
})();

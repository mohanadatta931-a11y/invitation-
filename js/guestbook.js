/* ==========================================================================
   guestbook.js — "Wishes" form (uses the same sender as the RSVP) and the
   copy-to-clipboard gift details. Both are optional (see config.js).
   ========================================================================== */
(() => {
  'use strict';

  window.Wedding.register('guestbook', (W) => {
    /* ---------- gifts ---------- */
    const renderGifts = () => {
      const gifts = W.get('gifts') || W.cfg.gifts || {};
      const giftList = W.$('#gift-list');
      if (giftList && gifts.enabled !== false && Array.isArray(gifts.items)) {
        giftList.textContent = '';
        const live = W.$('#copy-status');
        gifts.items.forEach((g) => {
          if (!g || !g.value) return;
          const btn = W.el('button', { type: 'button', class: 'btn btn--ghost', text: W.t('Copy', 'نسخ') });
          btn.addEventListener('click', () => {
            W.copy(g.value).then((ok) => {
              btn.textContent = ok ? W.t('Copied ✓', 'تم النسخ ✓') : W.t('Select & copy', 'حدّد وانسخ');
              if (live) live.textContent = ok ? W.t(`${g.label} copied to the clipboard`, `تم نسخ ${g.label}`) : W.t('Copy was blocked — please select the text manually', 'تعذر النسخ التلقائي — يُرجى النسخ يدوياً');
              window.setTimeout(() => { btn.textContent = W.t('Copy', 'نسخ'); }, 2200);
            });
          });
          giftList.appendChild(W.el('li', { class: 'gift' }, [
            W.el('span', { class: 'gift__label', text: g.label || '' }),
            W.el('span', { class: 'gift__value', text: g.value }),
            btn
          ]));
        });
        if (!giftList.children.length) { const card = W.$('#gifts'); if (card) card.hidden = true; }
      }
    };
    renderGifts();
    window.addEventListener('wedding:langchange', renderGifts);

    /* ---------- guestbook ---------- */
    const gb = W.cfg.guestbook || {};
    const form = W.$('#gb-form');
    if (!form || gb.enabled === false) return;
    const name = W.$('#gb-name'); const wish = W.$('#gb-wish');
    const nameErr = W.$('#gb-name-err'); const wishErr = W.$('#gb-wish-err');
    const submit = W.$('#gb-submit'); const status = W.$('#gb-status'); const demo = W.$('#gb-demo');
    const list = W.$('#gb-list');
    let sending = false;
    if (W.guest) name.value = W.guest;

    if (W.sendMode === 'demo' && demo) {
      demo.textContent = 'Demo mode: no service is connected yet, so wishes are not stored or sent anywhere.';
      demo.hidden = false;
    }
    const say = (m, err) => { status.textContent = m; status.classList.toggle('is-error', !!err); };
    const mark = (input, node, msg) => { node.textContent = msg; if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid'); };
    name.addEventListener('input', () => mark(name, nameErr, ''));
    wish.addEventListener('input', () => mark(wish, wishErr, ''));

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (sending) return;
      say('');
      if (form.elements.website && form.elements.website.value) return;     // honeypot
      const n = name.value.trim(); const w = wish.value.trim();
      mark(name, nameErr, n.length < 2 ? 'Please enter your name.' : '');
      mark(wish, wishErr, w.length < 3 ? 'Please write a few words.' : '');
      if (n.length < 2) { name.focus(); return; }
      if (w.length < 3) { wish.focus(); return; }

      const c = W.cfg.couple;
      sending = true; submit.disabled = true; submit.setAttribute('aria-busy', 'true');
      W.send({ type: 'wish', name: n.slice(0, 60), message: w.slice(0, 400) }, `Wishes for ${c.first} & ${c.second} from ${n}:\n\n${w}`).then((r) => {
        sending = false; submit.disabled = false; submit.setAttribute('aria-busy', 'false');
        if (!r.ok) { say(`We couldn't send your wishes (${r.error || 'unknown error'}). Please try again.`, true); return; }
        if (r.mode === 'demo') say('Demo mode — nothing was sent or saved.');
        else if (r.mode === 'whatsapp') say('WhatsApp opened with your wishes — please press send there.');
        else say('Thank you — your wishes were sent with love ♥');
        if (r.mode !== 'demo') wish.value = '';
      });
    });

    /* optional: show wishes people already sent (needs a GET endpoint returning JSON) */
    const listUrl = W.safeUrl(gb.listUrl);
    if (listUrl && list) {
      fetch(listUrl).then((res) => (res.ok ? res.json() : Promise.reject(new Error('HTTP ' + res.status))))
        .then((rows) => {
          if (!Array.isArray(rows) || !rows.length) return;
          rows.slice(0, 30).forEach((row) => {
            if (!row || !row.message) return;
            const li = W.el('li', {}, [
              row.date ? W.el('span', { class: 'w-date', text: String(row.date).slice(0, 10) }) : null,
              W.el('span', { class: 'w-name', text: String(row.name || 'A friend').slice(0, 60) }),
              W.el('p', { text: String(row.message).slice(0, 400) })
            ]);
            list.appendChild(li);
          });
          list.hidden = !list.children.length;
        }).catch(() => { /* the list is a bonus: stay silent if it can't load */ });
    }
  });
})();

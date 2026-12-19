/* ==========================================================================
   rsvp.js — RSVP form + the shared "send" pipeline (also used by the guestbook).

   HONESTY RULE: a static site cannot store anything by itself. A reply counts as
   "sent" ONLY when a configured endpoint answered OK, or when WhatsApp was opened
   with a prefilled message. With nothing configured the form runs in labelled
   DEMO mode and says plainly that nothing was sent.
   ========================================================================== */
(() => {
  'use strict';

  window.Wedding.register('rsvp', (W) => {
    const rsvpCfg = W.cfg.rsvp || {};
    const endpoint = W.safeUrl(rsvpCfg.endpoint);
    const waNumber = String(rsvpCfg.whatsapp || '').replace(/\D/g, '');
    const mode = endpoint ? 'endpoint' : (waNumber ? 'whatsapp' : 'demo');

    /* ---------- shared sender ---------- */
    // Resolves { ok:boolean, mode, url? , error? } — never rejects.
    const send = (payload, waText) => {
      payload.submittedAt = new Date().toISOString();
      payload.page = window.location.href.split('#')[0];
      if (mode === 'endpoint') {
        const ctl = ('AbortController' in window) ? new AbortController() : null;
        const timer = window.setTimeout(() => ctl && ctl.abort(), 15000);
        return fetch(endpoint, {
          method: 'POST',
          // text/plain keeps this a "simple" request: no CORS pre-flight (works with Google Apps Script)
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload),
          signal: ctl ? ctl.signal : undefined
        }).then((res) => {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.json().catch(() => ({ ok: true }));
        }).then((data) => {
          if (data && data.ok === false) throw new Error(data.error || 'The server rejected the reply');
          return { ok: true, mode };
        }).catch((err) => ({ ok: false, mode, error: err && err.name === 'AbortError' ? 'The request timed out.' : (err && err.message) || 'Network error' }))
          .then((r) => { window.clearTimeout(timer); return r; });
      }
      if (mode === 'whatsapp') {
        const url = `https://wa.me/${waNumber}?text=${encodeURIComponent(waText)}`;
        const win = window.open(url, '_blank', 'noopener');
        return Promise.resolve({ ok: !!win, mode, url, error: win ? '' : 'Your browser blocked the WhatsApp window.' });
      }
      return Promise.resolve({ ok: true, mode: 'demo' });
    };
    W.send = send;
    W.sendMode = mode;
    W.waLink = (text) => (waNumber ? `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}` : '');

    /* ---------- RSVP form ---------- */
    const form = W.$('#rsvp-form');
    if (!form) return;
    const f = {
      name: W.$('#rsvp-name'), guests: W.$('#rsvp-guests'), wrap: W.$('#rsvp-guests-wrap'),
      message: W.$('#rsvp-message'), hp: form.elements.website, submit: W.$('#rsvp-submit'),
      status: W.$('#rsvp-status'), result: W.$('#rsvp-result'),
      resultTitle: W.$('#rsvp-result-title'), resultText: W.$('#rsvp-result-text'), resultActions: W.$('#rsvp-result-actions'),
      demo: W.$('#rsvp-demo'), nameErr: W.$('#rsvp-name-err'), attErr: W.$('#rsvp-att-err')
    };
    const attendance = () => { const c = form.querySelector('input[name="attendance"]:checked'); return c ? c.value : ''; };
    const STORE = 'wedding-rsvp-sent';
    let sending = false;

    // guest-count options & banners (updated on language change too)
    const max = Math.min(Math.max(parseInt(rsvpCfg.maxGuests, 10) || 1, 1), 20);
    if (max === 1) f.wrap.remove();
    if (W.guest) f.name.value = W.guest;

    const syncRsvpLang = () => {
      if (max > 1 && f.guests) {
        const prev = f.guests.value;
        f.guests.textContent = '';
        for (let i = 1; i <= max; i++) {
          const txt = i === 1
            ? W.t('1 guest (just me)', 'ضيف واحد (أنا فقط)')
            : W.t(`${i} guests`, `${i.toLocaleString('ar-EG')} ضيوف`);
          f.guests.appendChild(W.el('option', { value: String(i), text: txt }));
        }
        if (prev) f.guests.value = prev;
      }
      if (mode === 'demo' && rsvpCfg.demoNotice !== false && f.demo) {
        f.demo.textContent = W.t(
          'Demo mode: no RSVP service is connected yet, so replies are NOT stored or sent anywhere. (Set rsvp.endpoint or rsvp.whatsapp in js/config.js.)',
          'وضع المعاينة: لم يتم ربط خدمة حفظ بعد، لذا لن يتم إرسال الرد حالياً.'
        );
        f.demo.hidden = false;
      } else if (mode === 'whatsapp' && f.demo) {
        f.demo.textContent = W.t(
          'Your reply will open in WhatsApp as a ready-to-send message — please press send there to complete it.',
          'سيتم فتح ردك في واتساب كرسالة جاهزة — يُرجى الضغط على إرسال لإتمام التأكيد.'
        );
        f.demo.hidden = false;
      }
      if (mode === 'whatsapp') {
        W.$('.btn__label', f.submit).textContent = W.t('Reply via WhatsApp', 'تأكيد عبر واتساب');
      }
    };
    syncRsvpLang();
    window.addEventListener('wedding:langchange', syncRsvpLang);

    form.addEventListener('change', (e) => {
      if (e.target.name === 'attendance') {
        f.wrap.hidden = e.target.value !== 'yes' || max === 1;
        f.attErr.textContent = '';
      }
    });
    f.name.addEventListener('input', () => clearError(f.name, f.nameErr));

    const setError = (input, node, msg) => { node.textContent = msg; if (input) input.setAttribute('aria-invalid', 'true'); };
    const clearError = (input, node) => { node.textContent = ''; if (input) input.removeAttribute('aria-invalid'); };

    const validate = () => {
      let firstBad = null;
      const name = f.name.value.trim();
      clearError(f.name, f.nameErr); f.attErr.textContent = '';
      if (name.length < 2) { setError(f.name, f.nameErr, 'Please enter your full name.'); firstBad = f.name; }
      if (!attendance()) { f.attErr.textContent = 'Please let us know if you can join us.'; firstBad = firstBad || form.querySelector('input[name="attendance"]'); }
      return firstBad;
    };

    const setBusy = (on) => {
      sending = on;
      f.submit.disabled = on;
      f.submit.setAttribute('aria-busy', String(on));
      form.setAttribute('aria-busy', String(on));
    };
    const status = (msg, isError) => { f.status.textContent = msg; f.status.classList.toggle('is-error', !!isError); };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (sending) return;                                  // blocks accidental double-submits
      status('');
      if (f.hp && f.hp.value) { showResult({ ok: true, mode: 'demo' }, true); return; }   // honeypot: bots get a silent no-op
      const bad = validate();
      if (bad) {
        status('Please check the highlighted fields.', true);
        form.classList.remove('is-shaking'); void form.offsetWidth; form.classList.add('is-shaking');
        bad.focus();
        return;
      }
      const coming = attendance() === 'yes';
      const data = {
        type: 'rsvp',
        name: f.name.value.trim().slice(0, 80),
        attendance: coming ? 'attending' : 'declined',
        guests: coming ? parseInt(f.guests.value, 10) || 1 : 0,
        message: f.message.value.trim().slice(0, 500)
      };
      const c = W.cfg.couple;
      const waText = `Hello! This is ${data.name}. ${coming ? `I'll be happy to attend the wedding of ${c.first} & ${c.second} (${data.guests} guest${data.guests > 1 ? 's' : ''}).` : `Sadly I can't attend the wedding of ${c.first} & ${c.second}.`}${data.message ? '\n\n' + data.message : ''}`;

      setBusy(true);
      status(mode === 'endpoint' ? 'Sending your reply…' : '');
      send(data, waText).then((r) => {
        setBusy(false);
        if (!r.ok) { fail(r, data, waText); return; }
        try { window.localStorage.setItem(STORE, JSON.stringify({ name: data.name, attendance: data.attendance, at: data.submittedAt })); } catch (err) { /* storage blocked: fine */ }
        showResult(r, false, data);
      });
    });

    const fail = (r, data, waText) => {
      status(r.mode === 'whatsapp'
        ? 'WhatsApp could not be opened automatically. Use the button below to send your reply.'
        : `We couldn't send your reply (${r.error || 'unknown error'}). Please try again.`, true);
      const wa = W.waLink(waText);
      if (wa && !f.status.querySelector('a')) {
        const a = W.el('a', { href: wa, target: '_blank', rel: 'noopener noreferrer', class: 'btn btn--ghost', text: 'Send via WhatsApp instead' });
        a.style.marginTop = '12px';
        f.status.appendChild(W.el('br'));
        f.status.appendChild(a);
      }
    };

    const showResult = (r, silent, data) => {
      form.hidden = true;
      if (f.demo && r.mode !== 'demo') f.demo.hidden = true;
      const coming = data ? data.attendance === 'attending' : true;
      f.resultActions.textContent = '';
      if (r.mode === 'demo') {
        f.resultTitle.textContent = 'Demo mode — nothing was sent';
        f.resultText.textContent = 'This is how the confirmation will look. No RSVP service is connected, so your answer was not saved or delivered.';
      } else if (r.mode === 'whatsapp') {
        f.resultTitle.textContent = 'One last step';
        f.resultText.textContent = 'WhatsApp should now be open with your reply written for you. Please press send there so the couple receives it.';
        if (r.url) f.resultActions.appendChild(W.el('a', { href: r.url, target: '_blank', rel: 'noopener noreferrer', class: 'btn btn--primary', text: 'Open WhatsApp again' }));
      } else {
        f.resultTitle.textContent = coming ? 'Thank you — we can’t wait!' : 'Thank you for letting us know';
        f.resultText.textContent = coming ? 'Your reply has been received. We are so happy you will celebrate with us.' : 'Your reply has been received. You will be missed — we’ll be thinking of you.';
      }
      const again = W.el('button', { type: 'button', class: 'btn btn--ghost', text: 'Change my reply' });
      again.addEventListener('click', () => {
        f.result.hidden = true; form.hidden = false; status(''); f.name.focus();
      });
      f.resultActions.appendChild(again);
      f.result.hidden = false;
      if (!silent) f.result.focus({ preventScroll: false });
    };

    // returning guest who already replied on this device
    try {
      const prev = JSON.parse(window.localStorage.getItem(STORE) || 'null');
      if (prev && prev.name && mode !== 'demo') {
        status(`You already replied as “${prev.name}”. You can send a new reply to update it.`);
      }
    } catch (err) { /* ignore */ }
  });
})();

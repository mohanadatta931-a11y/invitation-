/* ==========================================================================
   countdown.js — live countdown to config.date (days / hours / minutes / seconds).
   • Ticks on the second boundary with a self-correcting setTimeout (no drift).
   • Never shows negative numbers; shows a friendly message once the date arrives.
   ========================================================================== */
(() => {
  'use strict';

  window.Wedding.register('countdown', (W) => {
    const box = W.$('#countdown');
    if (!box) return;
    const doneMsg = W.$('#countdown-done');
    const nums = {};
    W.$$('[data-unit]', box).forEach((n) => { nums[n.getAttribute('data-unit')] = n; });
    const cd = W.cfg.countdown || {};

    if (!W.hasDate) { box.hidden = true; return; }       // invalid date in config: hide, don't show NaN

    const pad = (n, len) => String(n).padStart(len, '0');
    const last = {};
    let timer = null;
    let lastLabelMinute = -1;

    const set = (unit, value, len) => {
      const text = pad(value, len);
      const node = nums[unit];
      if (!node || last[unit] === text) return;
      node.textContent = text;
      if (last[unit] !== undefined && !W.reduceMotion) {   // skip the animation on first paint
        node.classList.remove('tick'); void node.offsetWidth; node.classList.add('tick');
      }
      last[unit] = text;
    };

    const finish = () => {
      box.classList.add('is-done');
      const today = W.zoneParts();
      const now = W.zoneParts(new Date());
      const sameDay = today.y === now.y && today.m === now.m && today.d === now.d;
      if (doneMsg) {
        doneMsg.textContent = (sameDay ? cd.expiredToday : cd.expiredAfter) || (sameDay ? 'Today is the day!' : 'Thank you for celebrating with us.');
        doneMsg.hidden = false;
      }
      box.removeAttribute('aria-label');
      box.removeAttribute('role');
    };

    const tick = () => {
      const diff = W.target.getTime() - Date.now();
      if (diff <= 0) { finish(); return; }                  // stop ticking, no negatives
      const s = Math.floor(diff / 1000);
      const days = Math.floor(s / 86400);
      const hours = Math.floor((s % 86400) / 3600);
      const minutes = Math.floor((s % 3600) / 60);
      const seconds = s % 60;
      set('days', days, 2); set('hours', hours, 2); set('minutes', minutes, 2); set('seconds', seconds, 2);

      // keep the accessible name current without spamming screen readers every second
      if (minutes !== lastLabelMinute) {
        lastLabelMinute = minutes;
        box.setAttribute('aria-label', `${days} days, ${hours} hours and ${minutes} minutes until the wedding`);
      }
      timer = window.setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
    };

    const restart = () => { window.clearTimeout(timer); tick(); };
    document.addEventListener('visibilitychange', () => { if (!document.hidden) restart(); });  // re-sync after background throttling
    tick();
  });
})();

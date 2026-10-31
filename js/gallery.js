/* ==========================================================================
   gallery.js — responsive photo grid + accessible lightbox
   (prev / next, Escape, arrow keys, swipe, focus trap, focus return).
   ========================================================================== */
(() => {
  'use strict';

  window.Wedding.register('gallery', (W) => {
    const grid = W.$('#gallery-grid');
    const items = Array.isArray(W.cfg.gallery) ? W.cfg.gallery.filter((g) => g && g.src) : [];
    const section = W.$('#gallery');
    if (!grid || !items.length) {
      if (section) section.hidden = true;
      const link = W.$('.dock a[data-nav="gallery"]'); if (link) link.hidden = true;
      return;
    }

    const box = W.$('#lightbox');
    const img = W.$('#lb-img', box);
    const caption = W.$('#lb-caption', box);
    const count = W.$('#lb-count', box);
    const errorMsg = W.$('#lb-error', box);
    const btnClose = W.$('.lb-close', box);
    const btnPrev = W.$('.lb-prev', box);
    const btnNext = W.$('.lb-next', box);
    let current = 0;
    let opener = null;
    let closeTimer = null;
    const root = document.documentElement;

    /* ---- grid ---- */
    items.forEach((it, i) => {
      const w = Number(it.width) || 4; const h = Number(it.height) || 5;
      const thumb = W.el('img', { src: it.src, alt: it.alt || `Photo ${i + 1}`, loading: 'lazy', decoding: 'async', width: String(w), height: String(h) });
      const btn = W.el('button', { class: 'g-item', type: 'button', 'aria-label': `Open photo ${i + 1} of ${items.length}${it.alt ? ': ' + it.alt : ''}`, 'data-reveal': 'clip' }, thumb);
      btn.style.setProperty('--ar', `${w} / ${h}`);
      thumb.addEventListener('error', () => { btn.classList.add('is-broken'); btn.setAttribute('aria-label', `Photo ${i + 1} is unavailable`); });
      btn.addEventListener('click', () => open(i, btn));
      grid.appendChild(W.el('li', {}, btn));
    });

    /* ---- lightbox ---- */
    const show = (index, instant) => {
      current = (index + items.length) % items.length;
      const it = items[current];
      const apply = () => {
        errorMsg.hidden = true; img.hidden = false;
        img.onerror = () => { img.hidden = true; errorMsg.hidden = false; };
        img.onload = () => img.classList.remove('is-swapping');
        img.src = it.src; img.alt = it.alt || `Photo ${current + 1}`;
        caption.textContent = it.alt || '';
        count.textContent = `${current + 1} / ${items.length}`;
        // warm the cache for the neighbours
        [current + 1, current - 1].forEach((n) => { const p = new Image(); p.src = items[(n + items.length) % items.length].src; });
      };
      if (instant || W.reduceMotion) { apply(); return; }
      img.classList.add('is-swapping');
      window.setTimeout(apply, 180);
    };

    const open = (index, from) => {
      window.clearTimeout(closeTimer);
      opener = from || document.activeElement;
      box.hidden = false;
      root.classList.add('lb-open');
      ['#main', '#dock', '#music-btn'].forEach((s) => { const n = W.$(s); if (n && 'inert' in n) n.inert = true; });
      show(index, true);
      window.requestAnimationFrame(() => box.classList.add('is-open'));
      btnClose.focus({ preventScroll: true });
      document.addEventListener('keydown', onKey);
    };

    const close = () => {
      if (box.hidden) return;
      document.removeEventListener('keydown', onKey);
      box.classList.remove('is-open');
      root.classList.remove('lb-open');
      ['#main', '#dock', '#music-btn'].forEach((s) => { const n = W.$(s); if (n && 'inert' in n) n.inert = false; });
      closeTimer = window.setTimeout(() => { box.hidden = true; img.removeAttribute('src'); }, W.reduceMotion ? 0 : 350);
      if (opener && typeof opener.focus === 'function') opener.focus({ preventScroll: true });
    };

    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); show(current + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); show(current - 1); }
      else if (e.key === 'Tab') {                         // keep focus inside the dialog
        const f = [btnClose, btnPrev, btnNext].filter((b) => !b.hidden);
        const first = f[0]; const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };

    btnClose.addEventListener('click', close);
    btnPrev.addEventListener('click', () => show(current - 1));
    btnNext.addEventListener('click', () => show(current + 1));
    box.addEventListener('click', (e) => { if (e.target === box) close(); });   // click on the backdrop

    // touch swipe
    let sx = 0; let sy = 0; let tracking = false;
    box.addEventListener('touchstart', (e) => { if (e.touches.length !== 1) return; tracking = true; sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    box.addEventListener('touchend', (e) => {
      if (!tracking) return; tracking = false;
      const t = e.changedTouches[0]; const dx = t.clientX - sx; const dy = t.clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) show(current + (dx < 0 ? 1 : -1));
    }, { passive: true });

    if (items.length < 2) { btnPrev.hidden = true; btnNext.hidden = true; }
  });
})();

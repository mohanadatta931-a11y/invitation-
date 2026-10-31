/* ==========================================================================
   music.js — optional background music.
   • Never plays on its own: playback starts only from the guest's tap on the
     envelope seal (a user gesture, so browsers allow it) or the music button.
   • If the file is missing / unsupported / blocked, the button hides or stays
     off and the rest of the invitation is unaffected.
   ========================================================================== */
(() => {
  'use strict';

  window.Wedding.register('music', (W) => {
    const cfg = W.cfg.music || {};
    const btn = W.$('#music-btn');
    if (!btn) return;
    if (cfg.enabled === false || !cfg.src) { btn.hidden = true; return; }

    const target = Math.min(Math.max(Number(cfg.volume) || 0.45, 0), 1);
    const audio = new Audio();
    audio.loop = true;
    audio.preload = 'none';
    audio.volume = 0;
    audio.src = cfg.src;

    let failed = false;
    let wantPlaying = false;     // what the guest asked for
    let resumeAfterHidden = false;
    let fadeTimer = null;

    const render = (playing) => {
      btn.classList.toggle('is-playing', playing);
      btn.classList.toggle('is-muted', !playing);
      btn.setAttribute('aria-pressed', String(playing));
      btn.setAttribute('aria-label', playing ? 'Pause background music' : 'Play background music');
    };
    const fade = (to, ms, done) => {
      window.clearInterval(fadeTimer);
      const from = audio.volume; const steps = Math.max(1, Math.round(ms / 40)); let i = 0;
      fadeTimer = window.setInterval(() => {
        i++;
        audio.volume = Math.min(1, Math.max(0, from + (to - from) * (i / steps)));
        if (i >= steps) { window.clearInterval(fadeTimer); fadeTimer = null; if (done) done(); }
      }, 40);
    };
    const fail = () => {
      failed = true; wantPlaying = false;
      window.clearInterval(fadeTimer);
      render(false);
      btn.hidden = true;                 // nothing to control: hide, don't break anything
    };

    const play = () => {
      if (failed) return Promise.resolve(false);
      wantPlaying = true;
      let p;
      try { p = audio.play(); } catch (e) { p = Promise.reject(e); }
      return Promise.resolve(p).then(() => {
        render(true); fade(target, 1800); return true;
      }).catch((err) => {
        wantPlaying = false; render(false);
        // NotAllowedError = blocked by the browser: keep the button so the guest can try again
        if (!err || err.name !== 'NotAllowedError') console.warn('[wedding] music could not start:', err && err.message);
        return false;
      });
    };
    const pause = () => {
      wantPlaying = false; render(false);
      fade(0, 500, () => audio.pause());
    };

    audio.addEventListener('error', fail);
    btn.hidden = false;
    render(false);
    btn.addEventListener('click', () => { (audio.paused || !wantPlaying) ? play() : pause(); });

    // pause while the tab is in the background, resume when the guest comes back
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { resumeAfterHidden = wantPlaying && !audio.paused; if (resumeAfterHidden) audio.pause(); }
      else if (resumeAfterHidden) { resumeAfterHidden = false; play(); }
    });

    W.music = { start: play, pause, get playing() { return wantPlaying && !audio.paused; } };
  });
})();

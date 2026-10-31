# Wedding Invitation — Layla & Omar (placeholder names)

An interactive digital wedding invitation: a sealed envelope opens into a floral invitation with a live countdown,
calendar, story, details, schedule, photo gallery, map, RSVP, guestbook and gifts. Plain HTML + CSS + vanilla JavaScript.
No build step, no framework, no server. Guests open it from a normal public link.

```
wedding-invitation/
├── index.html            page structure + social-preview tags
├── js/config.js          ← EDIT THIS: names, date, venue, schedule, photos, music, RSVP…
├── css/                  style.css · animations.css · responsive.css
├── js/                   main.js · countdown.js · gallery.js · rsvp.js · guestbook.js · music.js
├── assets/images/        gallery photos + og-cover.png (link preview image)
├── assets/audio/music.mp3
├── assets/icons/favicon.svg
└── docs/apps-script.gs   optional backend that saves RSVPs to a Google Sheet
```

## 1. Make it yours (5 minutes)

1. Open **`js/config.js`** and replace the placeholder values: names, `date`, venue, events, schedule, story, dress code, notes, gifts.
2. **Date format:** use an ISO date *with the venue's UTC offset* so every guest sees the same countdown, e.g. `"2027-06-12T18:00:00+03:00"` (Cairo is +03:00 in summer, +02:00 in winter). `timeZone` only controls how the date/time is *displayed*.
3. **Link preview** (WhatsApp / Facebook / iMessage): crawlers don't run JavaScript, so edit the `<title>`, `description` and `og:` / `twitter:` tags near the top of **`index.html`**. After deploying, set `og:url` and make `og:image` / `twitter:image` **absolute URLs** (e.g. `https://YOUR-NAME.github.io/wedding-invitation/assets/images/og-cover.png`). Replace `og-cover.png` with your own 1200×630 image.
4. The page ships with `noindex` so search engines skip it. Delete that `<meta name="robots">` line if you want it findable.
5. **Personal greetings:** share `https://…/?guest=Sara` and the envelope greets "Sara".

### Photos
Put your photos in `assets/images/` and list them in `gallery` in `config.js` (`src`, `alt`, and `width`/`height` of the original so the grid keeps its proportions). Add or remove entries freely. Compress JPGs to ~1600 px on the long side for fast loading.

### Music
Replace `assets/audio/music.mp3` with your song (keep the name, or change `music.src`). The shipped file is a short synthesized **placeholder loop**. Music only starts after the guest taps the seal (browsers block autoplay), and there is always a visible mute button. Set `music.enabled: false` to remove it.

## 2. Collect RSVPs (important)

A static site **cannot store anything by itself**, so until you connect a service the RSVP and guestbook run in a clearly labelled **demo mode** and say plainly that nothing was sent. Pick one:

**A. Google Sheet (recommended; free)**
1. Create a Google Sheet → *Extensions → Apps Script*, paste all of `docs/apps-script.gs`, save.
2. *Deploy → New deployment → Web app* — Execute as **Me**, access **Anyone**. Authorise, copy the URL ending in `/exec`.
3. In `config.js`: `rsvp.endpoint = "<that URL>"`. Optional: `guestbook.listUrl = "<that URL>?action=wishes"` to show wishes on the page.
4. After editing the script later, use *Manage deployments → Edit → New version*.

**B. WhatsApp fallback:** set `rsvp.whatsapp` to your number (digits only, e.g. `"201001234567"`). The reply opens in WhatsApp as a prefilled message. This is the only fallback that needs no setup; the guest still has to press send.

With an endpoint set, the form shows "sent" only after the server answers OK; otherwise it reports the failure and offers the WhatsApp fallback if configured.

## 3. Publish on GitHub Pages (public link, no localhost)

1. Create a free account at github.com → **New repository** (name it e.g. `wedding-invitation`, set it **Public**).
2. Upload **everything inside this folder** (drag the files in, keeping the folders) → *Commit changes*. `index.html` must be at the repository root.
3. *Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)` → Save.*
4. After about a minute the page shows your public URL: `https://YOUR-USERNAME.github.io/wedding-invitation/`. Share that link.
5. Updating later: edit `config.js` (or upload a new photo) on GitHub and commit. Pages redeploys in a minute. Social apps cache previews, so a new preview image can take a while to appear.

Netlify, Cloudflare Pages or any static host work too — upload the same folder.

## 4. Notes and limits

- **Fonts** (Cinzel, Cormorant Garamond, Pinyon Script) load from Google Fonts. Offline they fall back to the system serif; the layout still holds.
- **Map:** "Open in Google Maps" is always available; the embedded map only loads when a guest taps *Show map here*, so it never slows the first load. Put the venue's real address/link in `venue`.
- **Accessibility:** keyboard operable, visible focus, labelled form, lightbox with Esc/arrows/swipe, and `prefers-reduced-motion` shortens or removes the animations. Without JavaScript the envelope is skipped.
- **Right-to-left / Arabic:** text is plain strings in `config.js` and `index.html`; the layout has not been tuned for RTL.

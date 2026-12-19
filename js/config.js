/* ==========================================================================
   WEDDING CONFIG — the ONE file you edit to personalise the invitation.
   Everything below is placeholder content. Replace the values, save, refresh.
   Social-preview tags (WhatsApp/Facebook cards) live in index.html <head>:
   crawlers don't run JavaScript, so see README → "Link preview".
   ========================================================================== */
window.WEDDING_CONFIG = {

  /* ---- The couple ------------------------------------------------------ */
  couple: {
    first: "Basmala",            // shown first (e.g. the bride)
    second: "Mohnad",
    firstRole: "Bride",
    secondRole: "Groom",
    headline: "We joyfully announce the wedding of",
    message:
      "Together with our families, we invite you to celebrate the beginning of our forever. Your presence would make our day complete."
  },

  /* ---- Date & time ------------------------------------------------------
     Use an ISO date WITH the UTC offset of the venue so every guest sees the
     same countdown, wherever they are.  Cairo summer = +03:00, winter = +02:00.
     timeZone is only used to DISPLAY the date/time as it is at the venue.   */
  date: "2027-06-12T18:00:00+03:00",
  timeZone: "Africa/Cairo",
  locale: "en-GB",             // language used for month/day names
  weekStartsOn: 1,             // calendar grid: 1 = Monday, 0 = Sunday
  durationHours: 5,            // used by "Add to calendar"
  countdown: {
    expiredToday: "Today is the day — we can't wait to celebrate with you!",
    expiredAfter: "Thank you for celebrating with us."
  },

  /* ---- Opening envelope ------------------------------------------------- */
  intro: {
    enabled: true,             // false = skip the envelope and show the invitation directly
    kicker: "This invitation is exclusive for you",
    hint: "Tap the seal to open",
    musicNote: "Opens with soft music"
  },

  /* ---- Venue & map ------------------------------------------------------ */
  venue: {
    name: "The Garden Hall",
    address: "12 Example Street, Zamalek, Cairo, Egypt",
    city: "Cairo, Egypt",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Zamalek+Cairo+Egypt",  // opened by the button
    embedQuery: "Zamalek, Cairo, Egypt",                                              // "" = hide the embedded map
    note: "Free parking is available on site."
  },

  /* ---- Events (cards in "The Celebration") ------------------------------- */
  events: [
    { title: "Ceremony",  time: "6:00 PM", venue: "The Garden Hall",  address: "12 Example Street, Zamalek, Cairo", note: "Please arrive 20 minutes early." },
    { title: "Reception", time: "8:00 PM", venue: "The Garden Hall — Ballroom", address: "Dinner, music and dancing", note: "Dinner is served at 9:00 PM." }
  ],

  /* ---- Day schedule ------------------------------------------------------ */
  schedule: [
    { time: "5:30 PM", label: "Guests arrive" },
    { time: "6:00 PM", label: "Ceremony" },
    { time: "7:00 PM", label: "Cocktail hour" },
    { time: "8:00 PM", label: "Reception begins" },
    { time: "9:00 PM", label: "Dinner" },
    { time: "10:30 PM", label: "First dance & party" },
    { time: "12:00 AM", label: "Farewell" }
  ],

  /* ---- Dress code -------------------------------------------------------- */
  dressCode: {
    title: "Dress Code",
    note: "Formal attire — soft blues, ivory and blush are most welcome.",
    colors: [
      { name: "Navy",       hex: "#1D3461" },
      { name: "Dusty blue", hex: "#8FA7C8" },
      { name: "Ivory",      hex: "#F4EEE2" },
      { name: "Blush",      hex: "#D8A7A0" },
      { name: "Gold",       hex: "#B58E4B" }
    ]
  },

  /* ---- Extra guest notes ------------------------------------------------- */
  notes: [
    "Kindly reply before 1 May 2027.",
    "Adults-only celebration, with love.",
    "Photography is welcome during the reception."
  ],

  /* ---- Our story (replace every line; add/remove items freely) ---------- */
  story: [
    { when: "Year",  title: "How we met",         text: "Replace this with a sentence or two about the day you first met." },
    { when: "Year",  title: "Our first adventure", text: "Replace this with a favourite early memory together." },
    { when: "Year",  title: "The proposal",       text: "Replace this with how the question was asked — and the answer." },
    { when: "Today", title: "Forever begins",     text: "Replace this with a few words about what the wedding means to you." }
  ],

  /* ---- Gallery (swap files in assets/images/ or paste any image URL) ----- */
  gallery: [
    { src: "assets/images/gallery-1.jpg", alt: "Quiet moment together by the sea",        width: 736, height: 916 },
    { src: "assets/images/gallery-2.jpg", alt: "Hand in hand with wedding rings",         width: 736, height: 981 },
    { src: "assets/images/gallery-3.jpg", alt: "Coffee date laughter in the sun",         width: 576, height: 901 },
    { src: "assets/images/gallery-4.jpg", alt: "Together through the winter snow",        width: 720, height: 899 },
    { src: "assets/images/gallery-5.jpg", alt: "Evening smiles side by side",             width: 732, height: 1024 },
    { src: "assets/images/gallery-6.jpg", alt: "Under the blue sky and palm trees",       width: 736, height: 904 }
  ],

  /* ---- RSVP ---------------------------------------------------------------
     endpoint : URL of a Google Apps Script web app (see README / docs/apps-script.gs)
                or any server that accepts a JSON POST and answers {"ok":true}.
     whatsapp : international number, digits only (e.g. "201001234567").
                Used as a working fallback when no endpoint is set / reachable.
     With BOTH empty the form runs in clearly-labelled DEMO mode: nothing is sent or saved. */
  rsvp: {
    endpoint: "https://script.google.com/macros/s/AKfycbyajzPbp4PgDGXXaK1YOemRpnEK-acOtSXlsOd6bDbcnKnIxqZ5UJ56yrS0xDyklYId/exec",
    whatsapp: "01018234152",
    maxGuests: 4,
    deadline: "Kindly reply before 1 May 2027",
    demoNotice: true            // show the demo-mode banner when nothing is configured
  },

  /* ---- Guestbook (optional) — uses the same endpoint as the RSVP -------- */
  guestbook: {
    enabled: true,
    listUrl: "https://script.google.com/macros/s/AKfycbyajzPbp4PgDGXXaK1YOemRpnEK-acOtSXlsOd6bDbcnKnIxqZ5UJ56yrS0xDyklYId/exec"                 // optional GET url returning [{name, message, date}] to show wishes
  },

  /* ---- Gifts (optional) --------------------------------------------------- */
  gifts: {
    enabled: true,
    title: "Gifts & Blessings",
    text: "Your presence is the greatest gift. If you wish to honour us further, here are a few ways.",
    items: [
      { label: "Bank transfer (IBAN)", value: "EG00 0000 0000 0000 0000 0000 0000" },
      { label: "Mobile wallet",        value: "+20 10 182 341 52" }
    ]
  },

  /* ---- Background music --------------------------------------------------- */
  music: {
    enabled: true,
    src: "assets/audio/music.mp3",   // replace the file, keep the name (or change the path)
    volume: 0.45                     // 0 – 1
  },

  /* ---- Closing -------------------------------------------------------------- */
  closing: {
    title: "With love & gratitude",
    text: "Thank you for being part of our story. We can't wait to celebrate with you.",
    shareText: "You're invited to our wedding!"
  },

  /* ---- Browser tab / share ---------------------------------------------------- */
  site: {
    title: "Basmala & Mohnad — Wedding Invitation"
  },

  /* ---- Arabic translation (used when switching to العربية) --------------- */
  ar: {
    couple: {
      first: "بسملة",
      second: "مهند",
      firstRole: "العروس",
      secondRole: "العريس",
      headline: "بكل فرح وسرور نُعلن زفاف",
      message: "بمشاركة عائلتينا، نتشرّف بدعوتكم للاحتفال ببداية عمرنا معاً. حضوركم يُتمّ فرحتنا."
    },
    locale: "ar-EG",
    countdown: {
      expiredToday: "اليوم هو يوم العمر — يسعدنا الاحتفال معكم!",
      expiredAfter: "شكراً لمشاركتكم فرحتنا."
    },
    intro: {
      kicker: "هذه الدعوة مُخصّصة لك",
      hint: "اضغط على الختم للفتح",
      musicNote: "تُفتح مع موسيقى هادئة"
    },
    venue: {
      name: "قاعة ذا جاردن",
      address: "١٢ شارع المثال، الزمالك، القاهرة، مصر",
      city: "القاهرة، مصر",
      note: "يتوفّر موقف سيارات مجاني في الموقع."
    },
    events: [
      { title: "عقد القران", time: "٦:٠٠ مساءً", venue: "قاعة ذا جاردن", address: "١٢ شارع المثال، الزمالك، القاهرة", note: "يُرجى الحضور قبل الموعد بـ ٢٠ دقيقة." },
      { title: "حفل الاستقبال", time: "٨:٠٠ مساءً", venue: "قاعة ذا جاردن — القاعة الكبرى", address: "العشاء والموسيقى والاحتفال", note: "يُقدّم العشاء في تمام الساعة ٩:٠٠ مساءً." }
    ],
    schedule: [
      { time: "٥:٣٠ م", label: "وصول الضيوف" },
      { time: "٦:٠٠ م", label: "مراسم الزفاف" },
      { time: "٧:٠٠ م", label: "استراحة الترحيب" },
      { time: "٨:٠٠ م", label: "بداية الحفل" },
      { time: "٩:٠٠ م", label: "العشاء" },
      { time: "١٠:٣٠ م", label: "الرقصة الأولى والاحتفال" },
      { time: "١٢:٠٠ ص", label: "الختام والوداع" }
    ],
    dressCode: {
      title: "دليل الألوان والملابس",
      note: "ملابس رسمية أنيقة — نُرحب بدرجات الأزرق الهادئ، العاجي، والوردي الفاتح."
    },
    notes: [
      "يُرجى تأكيد الحضور قبل ١ مايو ٢٠٢٧.",
      "نعتذر بلطف عن اصطحاب الأطفال، مع خالص المحبة.",
      "التصوير متاح ومُرحب به خلال الحفل."
    ],
    story: [
      { when: "البداية", title: "كيف التقينا", text: "من أول لقاء جمعنا، أدركنا أن هذه اللحظة ستكون بداية أجمل حكاية." },
      { when: "الرحلة", title: "أولى ذكرياتنا", text: "أوقات مليئة بالضحك والتفاصيل الدافئة التي قرّبت قلوبنا أكثر." },
      { when: "الوعد", title: "الخطوبة", text: "اللحظة التي تعاهدنا فيها أن نكمل بقية العمر معاً." },
      { when: "اليوم", title: "بداية الأبدية", text: "يسعدنا أن نبدأ فصلنا الأجمل بوجودكم معنا في ليلة العمر." }
    ],
    rsvp: {
      deadline: "يُرجى تأكيد الحضور قبل ١ مايو ٢٠٢٧"
    },
    gifts: {
      title: "الهدايا والمباركات",
      text: "حضوركم هو أجمل هدية لنا. وإن رغبتم في تقديم مباركة إضافية، إليكم بياناتنا:",
      items: [
        { label: "تحويل بنكي (IBAN)", value: "EG00 0000 0000 0000 0000 0000 0000" },
        { label: "محفظة إلكترونية", value: "+20 10 182 341 52" }
      ]
    },
    closing: {
      title: "بكل حب وامتنان",
      text: "شكراً لكونكم جزءاً من حكايتنا. نتطلع بشوق للاحتفال معكم.",
      shareText: "يسعدنا دعوتكم لحضور حفل زفافنا!"
    },
    site: {
      title: "بسملة ومهند — دعوة زفاف"
    }
  }
};

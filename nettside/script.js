/* Moodis – interactions */
(function () {
  "use strict";

  // Contact address (also in index.html)
  var CONTACT_EMAIL = "kontaktmoodis@gmail.com";

  document.documentElement.classList.add("js");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------------- Characters (NO / EN) ---------------- */
  // Names are the same in both languages. The texts describe shape and expression only:
  // what each Moodi means is left to the person using it.
  var CHAR_LABELS = {
    no: { form: "Min form:", look: "Mitt uttrykk:", ask: "Utforsk meg:" },
    en: { form: "My shape:", look: "My expression:", ask: "Explore me:" }
  };
  // Order = left to right everywhere on the site. Lunis and Knugg have no form/look text yet:
  // add form: "…", look: "…" next to qs (as for the others) and it shows up by itself.
  var CHARS = {
    lunis: {
      c: "#DAD4CD", name: "Lunis",
      no: { qs: ["Hva synes du Lunis uttrykker?", "Hvilken følelse minner Lunis deg om?", "Når kunne du valgt Lunis?"] },
      en: { qs: ["What do you think Lunis expresses?", "Which feeling does Lunis remind you of?", "When might you choose Lunis?"] }
    },
    solstrale: {
      c: "#FFD21F", name: "Solstråle",
      no: { form: "Jeg har en rund og myk form, med glatte og avrundede kanter.",
            look: "Øynene mine er åpne, og munnen former et stort smil.",
            qs: ["Hva synes du Solstråle uttrykker?", "Hvilken følelse minner Solstråle deg om?", "Når kunne du valgt Solstråle?"] },
      en: { form: "I have a round, soft shape with smooth, rounded edges.",
            look: "My eyes are open, and my mouth forms a big smile.",
            qs: ["What do you think Solstråle expresses?", "Which feeling does Solstråle remind you of?", "When might you choose Solstråle?"] }
    },
    snusle: {
      c: "#FF7A12", name: "Snusle",
      no: { form: "Jeg har en oval og litt avlang kropp med myke, avrundede former.",
            look: "Øynene mine er store og åpne, og munnen er rund.",
            qs: ["Hva tror du Snusle uttrykker?", "Hvilken følelse minner Snusle deg om?", "Når kunne du valgt Snusle?"] },
      en: { form: "I have an oval, slightly elongated body with soft, rounded shapes.",
            look: "My eyes are big and open, and my mouth is round.",
            qs: ["What do you think Snusle expresses?", "Which feeling does Snusle remind you of?", "When might you choose Snusle?"] }
    },
    slafs: {
      c: "#4DB521", name: "Slafs",
      no: { form: "Jeg har en avrundet kropp med bølgete og ujevne former.",
            look: "Øynene mine er delvis lukket, og munnen har en sikksakkform.",
            qs: ["Hva synes du Slafs uttrykker?", "Hvilken følelse minner Slafs deg om?", "Når kunne du valgt Slafs?"] },
      en: { form: "I have a rounded body with wavy, uneven shapes.",
            look: "My eyes are partly closed, and my mouth has a zigzag shape.",
            qs: ["What do you think Slafs expresses?", "Which feeling does Slafs remind you of?", "When might you choose Slafs?"] }
    },
    drape: {
      c: "#1463E6", name: "Dråpe",
      no: { form: "Jeg har en tung og avrundet kropp med en form som minner om en dråpe.",
            look: "Øynene mine peker litt nedover, og munnen er bøyd nedover.",
            qs: ["Hva synes du Dråpe uttrykker?", "Hvilken følelse minner Dråpe deg om?", "Når kunne du valgt Dråpe?"] },
      en: { form: "I have a heavy, rounded body with a shape that resembles a drop.",
            look: "My eyes point slightly downwards, and my mouth curves downwards.",
            qs: ["What do you think Dråpe expresses?", "Which feeling does Dråpe remind you of?", "When might you choose Dråpe?"] }
    },
    skjelvis: {
      c: "#7B2CB8", name: "Skjelvis",
      no: { form: "Jeg har en avrundet kropp som er smalere nederst og bredere øverst.",
            look: "Øynene mine er store og åpne, og munnen har en urolig form.",
            qs: ["Hva synes du Skjelvis uttrykker?", "Hvilken følelse minner Skjelvis deg om?", "Når kunne du valgt Skjelvis?"] },
      en: { form: "I have a rounded body that is narrower at the bottom and wider at the top.",
            look: "My eyes are big and open, and my mouth has an uneasy shape.",
            qs: ["What do you think Skjelvis expresses?", "Which feeling does Skjelvis remind you of?", "When might you choose Skjelvis?"] }
    },
    fres: {
      c: "#EE1C1C", name: "Fres",
      no: { form: "Jeg har en avrundet kropp med hakkete og spisse kanter.",
            look: "Øyenbrynene mine skrår nedover, og munnen er stram.",
            qs: ["Hva synes du Fres uttrykker?", "Hvilken følelse minner Fres deg om?", "Når kunne du valgt Fres?"] },
      en: { form: "I have a rounded body with jagged, pointed edges.",
            look: "My eyebrows slope downwards, and my mouth is tight.",
            qs: ["What do you think Fres expresses?", "Which feeling does Fres remind you of?", "When might you choose Fres?"] }
    },
    knugg: {
      c: "#2B2B2E", name: "Knugg",
      no: { qs: ["Hva synes du Knugg uttrykker?", "Hvilken følelse minner Knugg deg om?", "Når kunne du valgt Knugg?"] },
      en: { qs: ["What do you think Knugg expresses?", "Which feeling does Knugg remind you of?", "When might you choose Knugg?"] }
    }
  };

  /* ---------------- English copy (Norwegian is read from the HTML) ---------------- */
  var EN = {
    skip: "Skip to content", navLabel: "Main menu", menu: "Menu",
    gameHint: "Tap twice to play",
    navHow: "Explore Moodis", navAbout: "About", navContact: "Contact us",
    homeLabel: "Moodis – to the homepage",
    heroLede: "Moodis is a tactile conversation tool that helps identify, express, and explore emotions.",
    heroTitle: "When feelings take shape",
    charsTitle: "Meet Moodis",
    charsIntro2: "Moodis consists of eight magnetic figures with different shapes, colours and facial expressions, gathered in a base. Choose one or more Moodis and explore which feelings they awaken in you.",
    charsHint: "Tap a Moodis to get to know it better",
    charsTablist: "Choose a Moodi",
    howTitle: "Explore Moodis",
    howTagline: "Choose. Hold. Explore.",
    howIntro: "Moodis make feelings visible and tangible. Through colours, shapes and facial expressions, the figures invite you to identify, express and explore feelings – on your own or together with others.",
    s1t: "Choose a Moodi", s1l: "What are you feeling?",
    s1p: "Find a Moodi that matches how you feel right now. You can choose one or more figures, and use different sizes to show how strong the feeling is.",
    s2t: "Hold the Moodi", s2l: "Feel its shape.",
    s2p: "Hold the Moodi in your hand, feel its shape or place it in front of you. This lets you show how you feel, without necessarily having to put the feeling into words.",
    s3t: "Explore together", s3l: "Make room for the conversation.",
    s3p: "Use the Moodi as a starting point to explore the feeling together. What do you feel? What has happened? What do you need?",
    howClosing: "Take your time, be curious and let the conversation unfold at its own pace.",
    aboutTitle: "About Moodis",
    aboutTagline: "Feelings become easier to talk about when they take shape.",
    about1: "Moodis was developed by Mostafa Al‑Kharasani, a specialist nurse and master's student in psychosocial health at the University of Agder.",
    about2: "Moodis is a tactile and visual conversation tool designed to help children, young people and adults identify, express and explore feelings.",
    about3: "When showing is easier than explaining, a small figure can be the start of an important conversation.",
    faqTitle: "Questions and answers",
    q1: "Who is Moodis for?", a1: "<p>Moodis is for anyone who finds it difficult to put feelings into words or to say how they are doing. The figures offer a simple, playful and concrete way to express and explore feelings.</p><p>Moodis contains magnets that make it possible to build with, combine and move the figures. It can also feel pleasant to hold or fiddle with the figures during conversations and reflection.</p>",
    q2: "Do we need training to use Moodis?", a2: "No. The figures explain themselves. Health services and schools get a short guide with ideas for using them in conversations.",
    q3: "Why figures and not an app or cards?", a3: "Holding a figure and handing it to someone takes time and gives a sense of control. It works without a screen, without reading, and can be recognised by touch.",
    q4: "What do the different Moodis mean?", a4: "Each Moodi has its own name, its own shape and its own expression. But what they mean is up to you. Choose a Moodi, feel its shape and explore which feelings it awakens in you.",
    q5: "Can you feel several emotions at once?",
    a5: "Yes! We can feel several emotions at the same time. With Moodis, you can combine different figures and use different sizes to explore your feelings and how strong they are. This can also help you understand how different feelings are connected, and what might lie behind an emotional reaction.",
    q6: "Where can I buy Moodis?",
    a6: "Moodis is still in development and is currently available in limited numbers. Would you like to buy Moodis or find out more? Feel free to get in touch with us using the <a href=\"#kontakt\">contact form</a>.",
    contactTitle: "Contact us",
    contactIntro: "Have a question about Moodis? Write to us and we'll reply as soon as we can.",
    orEmail: "Or email",
    fName: "Name", fEmail: "Email", fOrg: "Workplace or school", optional: "(optional)",
    fMsg: "Message", send: "Send message",
    errName: "Enter your name.", errEmail: "Enter an email address, for example name@example.com.", errMsg: "Write a short message.",
    ftLogoLabel: "Moodis – back to top", ftOrg: "Org. no.", ftNavTitle: "Quick links",
    ftAbout: "About Moodis", ftHow: "Explore Moodis", ftFaq: "Questions and answers", ftContact: "Contact us",
    ftContactTitle: "Contact", ftCopy: "© 2026 Moodis. All rights reserved."
  };
  var STATUS = {
    no: { opened: "E-postprogrammet ditt åpnes med meldingen ferdig utfylt. Trykk send der for å sende den.", fix: "Noen felt mangler. Se merknadene i skjemaet." },
    en: { opened: "Your email app is opening with the message filled in. Press send there to send it.", fix: "Some fields are missing. See the notes in the form." }
  };
  var PAGE_TITLES = {
    home: { no: "Moodis – Når følelser tar form", en: "Moodis – When feelings take shape" },
    how:  { no: "Utforsk Moodis", en: "Explore Moodis" }
  };
  var TITLES = PAGE_TITLES[document.body.dataset.page] || PAGE_TITLES.home;

  var NO = {};
  var lang = "no";

  document.querySelectorAll("[data-i18n]").forEach(function (el) { NO[el.dataset.i18n] = el.innerHTML; });
  document.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
    var parts = el.dataset.i18nAttr.split(":");
    NO[parts[1]] = el.getAttribute(parts[0]);
  });

  function t(key) { return (lang === "en" ? EN[key] : NO[key]) || NO[key] || ""; }

  function setLang(next) {
    lang = next === "en" ? "en" : "no";
    document.documentElement.lang = lang;
    document.title = TITLES[lang];
    document.querySelectorAll("[data-i18n]").forEach(function (el) { el.innerHTML = t(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
      var parts = el.dataset.i18nAttr.split(":");
      el.setAttribute(parts[0], t(parts[1]));
    });
    document.querySelectorAll("[data-lang]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
    });
    renderChar();
    try { localStorage.setItem("moodis-lang", lang); } catch (e) { /* storage unavailable */ }
  }

  document.querySelectorAll("[data-lang]").forEach(function (b) {
    b.addEventListener("click", function () { setLang(b.dataset.lang); });
  });

  /* ---------------- Mobile nav ---------------- */
  var nav = document.querySelector(".nav");
  var toggle = document.querySelector(".nav__toggle");
  function closeNav() { nav.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false"); }
  toggle.addEventListener("click", function () {
    var open = !nav.classList.contains("is-open");
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  });
  document.querySelectorAll(".nav__links a").forEach(function (a) { a.addEventListener("click", closeNav); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("is-open")) { closeNav(); toggle.focus(); }
  });
  document.addEventListener("click", function (e) {
    if (nav.classList.contains("is-open") && !nav.contains(e.target)) closeNav();
  });

  /* ---------------- Header: reacts to scroll direction (desktop and phone) ----------------
     Away from the top the logo shrinks to about half size (.is-compact). Scrolling down
     hides the menu and contact button (.is-tucked, which also makes them unclickable and
     unfocusable via visibility); scrolling up brings them back. Never while the menu is open. */
  var header = document.querySelector(".site-header");
  if (header) {
    var lastY = window.scrollY, hdrTick = false, TOP = 24, STEP = 8;
    var updateHeader = function () {
      hdrTick = false;
      var y = Math.max(0, window.scrollY);
      header.classList.toggle("is-compact", y > TOP);
      if (nav.classList.contains("is-open") || y <= TOP) {
        header.classList.remove("is-tucked"); lastY = y; return;
      }
      if (y - lastY > STEP) { header.classList.add("is-tucked"); lastY = y; }
      else if (lastY - y > STEP) { header.classList.remove("is-tucked"); lastY = y; }
    };
    window.addEventListener("scroll", function () {
      if (!hdrTick) { hdrTick = true; requestAnimationFrame(updateHeader); }
    }, { passive: true });
    toggle.addEventListener("click", updateHeader);
    updateHeader();
  }

  /* ---------------- Section entrance ----------------
     Each homepage section's blocks fade in and rise slightly the first time they appear,
     then stay visible. Skipped for reduced motion or without IntersectionObserver. */
  var rvItems = Array.prototype.slice.call(document.querySelectorAll(
    ".section.screen .section__head, .section.screen .chars__hint, .section.screen .stand-scroll, .section.screen .char-panels," +
    " .about__art, .about__body, .faq h2, .faq__art, .faq__list, .contact__intro, .contact .form"));
  if (rvItems.length && "IntersectionObserver" in window && !reduceMotion.matches) {
    rvItems.forEach(function (el) {
      var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.setProperty("--rv-d", Math.min(sib, 4) * 90 + "ms");
      el.classList.add("rv");
    });
    var rvIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("rv-in"); rvIo.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    rvItems.forEach(function (el) {
      // already on screen (e.g. after a reload halfway down): show at once
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("rv-in");
      else rvIo.observe(el);
    });
  }

  /* ---------------- Character selector (tabs, details update in place) ---------------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".stand__slot"));
  var panelsWrap = document.querySelector(".char-panels");
  var template = panelsWrap ? panelsWrap.querySelector(".char-panel") : null;
  var panels = {};
  var current = "solstrale";   // selected from the start (matches the static panel in index.html)

  // Build one panel per character from the static Solstråle panel (homepage only).
  if (template) Object.keys(CHARS).forEach(function (key) {
    var p = key === current ? template : template.cloneNode(true);
    p.id = "panel-" + key;
    p.setAttribute("aria-labelledby", "tab-" + key);
    p.style.setProperty("--c", CHARS[key].c);
    var fig = p.querySelector(".char-panel__fig .moodi");
    fig.dataset.moodi = key;
    fig.querySelector("img").src = key + ".webp";
    if (key !== current) { p.classList.remove("is-active"); p.setAttribute("tabindex", "-1"); panelsWrap.appendChild(p); }
    panels[key] = p;
  });

  // Fill every panel's text in the current language (all stay in the layout, only one is visible).
  function renderChar() {
    var L = CHAR_LABELS[lang];
    Object.keys(panels).forEach(function (key) {
      var data = CHARS[key][lang], p = panels[key];
      p.querySelector(".char-panel__name").textContent = CHARS[key].name;
      p.querySelector(".char-panel__form .char-panel__label").textContent = L.form;
      p.querySelector(".char-panel__form span").textContent = data.form || "";
      p.querySelector(".char-panel__look .char-panel__label").textContent = L.look;
      p.querySelector(".char-panel__look span").textContent = data.look || "";
      p.querySelector(".char-panel__form").hidden = !data.form;
      p.querySelector(".char-panel__look").hidden = !data.look;
      p.classList.toggle("is-brief", !data.form && !data.look);   // name and questions only
      p.querySelector(".char-panel__qtitle").textContent = L.ask;
      var ul = p.querySelector(".char-panel__qs");
      ul.innerHTML = "";
      data.qs.forEach(function (q) { var li = document.createElement("li"); li.textContent = q; ul.appendChild(li); });
    });
  }
  if (template) renderChar();

  function selectTab(tab, focus) {
    tabs.forEach(function (tb) {
      var on = tb === tab;
      tb.setAttribute("aria-selected", String(on));
      tb.tabIndex = on ? 0 : -1;
    });
    if (focus) tab.focus({ preventScroll: true });
    current = tab.dataset.char;
    Object.keys(panels).forEach(function (key) {
      var on = key === current;
      panels[key].classList.toggle("is-active", on);
      panels[key].setAttribute("tabindex", on ? "0" : "-1");
    });
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { selectTab(tab, false); });
    tab.addEventListener("keydown", function (e) {
      var n = null;
      if ((e.key === "ArrowDown" || e.key === "ArrowUp") && document.documentElement.classList.contains("by-mouse")) return;   // see "Arrow keys" below
      if (e.key === "ArrowRight" || e.key === "ArrowDown") n = (i + 1) % tabs.length;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") n = 0;
      else if (e.key === "End") n = tabs.length - 1;
      if (n !== null) { e.preventDefault(); selectTab(tabs[n], true); }
    });
  });

  /* ---------------- Stand: figures drop in once ---------------- */
  var stand = document.querySelector(".stand");
  if (!stand) { /* not on this page */ }
  else if ("IntersectionObserver" in window && !reduceMotion.matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          stand.classList.add("is-in");
          setTimeout(function () { stand.classList.add("is-settled"); }, 1400);
          io.disconnect();
        }
      });
    }, { threshold: 0.35 });
    io.observe(stand);
  } else {
    stand.classList.add("is-in", "is-settled");
  }

  /* ---------------- Homepage loading sequence (once per session) ----------------
     Stage 1  Full-screen cream layer with a progress line and a 0–100 counter. The
              Moodis (the real hero figures, in order) hop in above the line.
              Progress follows real asset readiness (page, fonts, figures), smoothed and
              never faster than ~2.4 s; a 6 s cap means a failed asset can't block it.
     Stage 2  Hold at 100, fade the line and counter, then the figures grow and glide
              into their hero positions while the layer fades away and the rest of the
              homepage (logo, menu, other figures, headline) appears. ≈ 1.4 s.
     Stage 3  Normal homepage, unchanged. Only transform/opacity are animated. */
  var hero = document.querySelector(".hero");
  var docEl = document.documentElement;
  if (hero && docEl.classList.contains("intro")) runLoader();

  function runLoader() {
    var loader = document.querySelector(".loader");
    var track = loader && loader.querySelector(".loader__track");
    var fill = loader && loader.querySelector(".loader__fill");
    var countEl = loader && loader.querySelector(".loader__count");
    var lifted = [], anims = [], finished = false;

    function finish() {
      if (finished) return; finished = true;
      docEl.classList.add("intro-seen");
      docEl.classList.remove("intro", "intro-lock");
      lifted.forEach(function (o) {
        o.fig.classList.remove("is-lifted");
        o.inEl.style.transform = ""; o.inEl.style.opacity = "";
      });
      anims.forEach(function (a) { try { a.cancel(); } catch (e) { /* ignore */ } });
      window.removeEventListener("resize", measure);
    }
    if (!loader || !track || !Element.prototype.animate || reduceMotion.matches) { finish(); return; }
    setTimeout(finish, 12000);             // absolute last resort: never trap visitors

    docEl.classList.add("intro-lock");
    window.scrollTo(0, 0);
    var mobile = window.matchMedia("(max-width: 700px)").matches;

    // Every hero figure visible on this screen takes part, in page order (Lunis … Knugg).
    Array.prototype.slice.call(hero.querySelectorAll(".fig")).forEach(function (f) {
      if (f.offsetParent !== null) lifted.push({ fig: f, inEl: f.querySelector(".fig__in") });
    });
    if (!lifted.length) { finish(); return; }
    lifted.forEach(function (o) { o.fig.classList.add("is-lifted"); });

    // Geometry: where each figure sits on the loading line, and where it lives in the hero.
    var geo = {};
    function measure() {
      var tr = track.getBoundingClientRect();
      var slotW = tr.width / lifted.length;
      geo.slotW = slotW;
      geo.size = Math.min(mobile ? 64 : 112, slotW * 1.12);   // the images have a clear margin around the figure
      geo.cy = tr.top - geo.size * 0.417 - 4;               // standing just above the line
      geo.minX = tr.left + geo.size * 0.417;
      lifted.forEach(function (o, i) {
        var prev = o.inEl.style.transform;
        o.inEl.style.transform = "none";
        var r = o.inEl.getBoundingClientRect();
        o.inEl.style.transform = prev;
        o.fx = r.left + r.width / 2; o.fy = r.top + r.height / 2; o.fw = r.width || 1;
        o.slotX = tr.left + slotW * (i + 0.5);
      });
    }
    measure();
    window.addEventListener("resize", measure);

    // Progress = readiness of the essential hero assets (each counts as done even if it fails).
    var total = 0, ready = 0;
    function trackTask(p) { total++; Promise.resolve(p).then(done, done); function done() { ready++; } }
    trackTask(new Promise(function (res) {
      if (document.readyState === "complete") res(); else window.addEventListener("load", res, { once: true });
    }));
    if (document.fonts && document.fonts.load) {
      ["600 1em Fredoka", "700 1em \"Schibsted Grotesk\"", "700 1em Quicksand"].forEach(function (f) {
        trackTask(document.fonts.load(f));
      });
    }
    // The logo is built into styles.css, so it is ready as soon as the stylesheet is
    // (covered by the page "load" task above). Only wait for it if it is a real <img>.
    var logo = document.querySelector("img.logo__img");
    if (logo) trackTask(new Promise(function (res, rej) {
      if (logo.complete) { if (logo.naturalWidth) res(); else rej(); return; }
      logo.addEventListener("load", res, { once: true });
      logo.addEventListener("error", rej, { once: true });
    }));

    lifted.forEach(function (o) {
      var im = o.fig.querySelector("img");
      if (im && im.decode) trackTask(im.decode());
    });

    var STAGGER = 60 / Math.max(1, lifted.length - 1);   // the last one is in place at 84 %, however many there are
    var MIN_MS = 2400, FORCE_MS = 6000;
    var t0 = performance.now(), shown = 0, phase = "load", holdUntil = 0;
    function timeCurve(t) {
      var x = Math.min(1, t / MIN_MS);
      return 100 * (0.2 * x + 0.8 * (1 - Math.pow(1 - x, 2)));
    }
    function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

    function place(p, t) {
      var s = t / 1000, rotK = mobile ? 0.6 : 1;
      lifted.forEach(function (o, i) {
        var e = clamp01((p - i * STAGGER) / 24);              // each enters a little after the previous
        var eOut = 1 - Math.pow(1 - e, 2);
        var x = Math.max(geo.minX, o.slotX - geo.slotW * 0.9 * (1 - eOut));   // hops forward into its spot
        var hop = Math.abs(Math.sin(e * Math.PI * 2));   // two small hops on the way
        var y = -hop * geo.size * 0.5;
        var rot = Math.sin(e * Math.PI * 2) * 10 * (1 - e) * rotK;
        if (e >= 1) {                                    // waiting: gentle staggered bounce
          y -= Math.abs(Math.sin(s * Math.PI * 1.3 + i * 0.9)) * geo.size * 0.12;
          rot += Math.sin(s * 2.6 + i) * 3 * rotK;
        }
        var scale = (geo.size / o.fw) * (0.6 + 0.4 * clamp01(e * 1.6));
        o.inEl.style.transform = "translate(" + (x - o.fx).toFixed(1) + "px," + (geo.cy + y - o.fy).toFixed(1) +
          "px) scale(" + scale.toFixed(4) + ") rotate(" + rot.toFixed(2) + "deg)";
        o.inEl.style.opacity = clamp01(e * 3).toFixed(3);
      });
    }

    function tick(now) {
      if (finished) return;
      var t = now - t0;
      var assets = (t > FORCE_MS || !total) ? 100 : (ready / total) * 100;
      var target = Math.min(timeCurve(t), assets);
      var next = shown + (target - shown) * 0.2;
      if (target - next < 0.4) next = target;
      shown = Math.max(shown, next);
      var p = Math.min(100, shown);
      countEl.textContent = String(Math.round(p));
      fill.style.setProperty("--p", (p / 100).toFixed(4));
      place(p, t);
      if (p >= 100 && phase === "load") { phase = "hold"; holdUntil = now + 280; }
      if (phase === "hold" && now >= holdUntil) { phase = "reveal"; reveal(); return; }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

    function reveal() {
      window.removeEventListener("resize", measure);
      var ease = "cubic-bezier(.6,0,.2,1)";
      anims.push(track.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" }));
      anims.push(countEl.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(6px)" }],
        { duration: 300, fill: "forwards" }));
      anims.push(loader.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 650, delay: 220, easing: "ease", fill: "forwards" }));

      // The loading figures grow and glide into their places in the hero.
      lifted.forEach(function (o, i) {
        var from = o.inEl.style.transform;
        o.inEl.style.transform = ""; o.inEl.style.opacity = "";
        anims.push(o.inEl.animate([
          { transform: from, opacity: 1 },
          { transform: "none", opacity: 1 }
        ], { duration: 850, delay: 100 + i * 40, easing: ease, fill: "both" }));
      });
      [hero.querySelector(".hero__title"), hero.querySelector(".hero__lede")].forEach(function (el, i) {
        if (!el) return;
        anims.push(el.animate([
          { opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }
        ], { duration: 550, delay: 500 + i * 140, easing: "cubic-bezier(.2,.8,.3,1)", fill: "both" }));
      });
      Promise.all(anims.map(function (a) { return a.finished; })).then(finish, finish);
      setTimeout(finish, 3000);
    }
  }

  /* ---------------- Hero: background tint follows the Moodi you point at ----------------
     Mouse/pen: hover. Keyboard: focus. Touch: tap (tap again, or tap elsewhere, to clear).
     Moving straight from one Moodi to the next blends colour to colour; a short grace
     period on leave stops it flashing back to cream in between. */
  var figs = Array.prototype.slice.call(document.querySelectorAll(".hero .fig")).map(function (el, i) {
    return { el: el, d: 0.6 + (i % 3) * 0.2 };
  });
  var tintEl = hero && hero.querySelector(".hero__tint");
  var activeFig = null, leaveTimer = 0, lastPointer = "mouse";

  function setTint(fig, viaTap) {
    clearTimeout(leaveTimer);
    figs.forEach(function (f) { f.el.classList.toggle("is-active", !!viaTap && f.el === fig); });
    if (!fig) { activeFig = null; hero.classList.remove("is-tinted"); return; }
    var c = getComputedStyle(fig).getPropertyValue("--tint").trim();
    if (c) tintEl.style.backgroundColor = c;
    activeFig = fig;
    hero.classList.add("is-tinted");
  }
  function clearSoon() { clearTimeout(leaveTimer); leaveTimer = setTimeout(function () { setTint(null); }, 260); }
  function introRunning() { return docEl.classList.contains("intro"); }

  if (hero && tintEl) {
    figs.forEach(function (f) {
      var el = f.el;
      el.addEventListener("pointerdown", function (e) { lastPointer = e.pointerType || "mouse"; });
      el.addEventListener("pointerenter", function (e) {
        if (e.pointerType === "touch" || introRunning()) return;
        setTint(el);
      });
      el.addEventListener("pointerleave", function (e) { if (e.pointerType !== "touch") clearSoon(); });
      el.addEventListener("focus", function () { if (!introRunning()) setTint(el); });
      el.addEventListener("blur", clearSoon);
      el.addEventListener("click", function () {
        if (introRunning() || lastPointer !== "touch") return;
        if (activeFig === el && el.classList.contains("is-active")) setTint(null);
        else setTint(el, true);
      });
    });
    // On touchscreens, tapping anywhere outside the Moodis returns to cream.
    document.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "touch" && activeFig && !e.target.closest(".hero .fig")) setTint(null);
    }, { passive: true });
  }

  /* ---------------- Hero: pointer parallax + scroll-linked exit ----------------
     Scrolling out of the hero moves the Moodis outward and up, a little smaller and
     fading, fully tied to scroll position (reverses when scrolling back up). */
  var pointer = { x: 0, y: 0 }, eased = { x: 0, y: 0 }, ticking = false;
  var finePointer = window.matchMedia("(pointer: fine)");
  var mobileMq = window.matchMedia("(max-width: 700px)");
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  function frame() {
    ticking = false;
    if (reduceMotion.matches || introRunning()) return;
    eased.x += (pointer.x - eased.x) * 0.08;
    eased.y += (pointer.y - eased.y) * 0.08;
    var W = hero.offsetWidth, H = hero.offsetHeight;
    var p = clamp01(window.scrollY / (H * 0.9));
    var e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;      // ease in-out
    var spread = mobileMq.matches ? 0.22 : 0.34;
    if (window.scrollY < H * 1.2) {
      figs.forEach(function (f, i) {
        var cx = f.el.offsetLeft + f.el.offsetWidth / 2;
        var side = (cx - W / 2) / (W / 2);                                    // -1 … 1
        var ex = (side * 0.75 + (side < 0 ? -0.25 : 0.25)) * spread * W * e;
        var ey = -(0.06 + (i % 2) * 0.04) * H * e;   // the page itself already carries them up
        f.el.style.setProperty("--px", (eased.x * f.d * 16).toFixed(2) + "px");
        f.el.style.setProperty("--py", (eased.y * f.d * 10).toFixed(2) + "px");
        f.el.style.setProperty("--ex", ex.toFixed(1) + "px");
        f.el.style.setProperty("--ey", ey.toFixed(1) + "px");
        f.el.style.setProperty("--es", (1 - 0.14 * e).toFixed(4));
        f.el.style.setProperty("--eo", (1 - clamp01((p - 0.4) / 0.55)).toFixed(3));
      });
    }
    if (Math.abs(pointer.x - eased.x) > 0.001 || Math.abs(pointer.y - eased.y) > 0.001) request();
  }
  function request() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }

  if (hero) {
    window.addEventListener("pointermove", function (e) {
      if (!finePointer.matches) return;
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      request();
    }, { passive: true });
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    request();
  }
  reduceMotion.addEventListener && reduceMotion.addEventListener("change", function () {
    if (reduceMotion.matches) figs.forEach(function (f) {
      ["--px", "--py", "--ex", "--ey", "--es", "--eo"].forEach(function (k) { f.el.style.removeProperty(k); });
    });
    if (stand) stand.classList.add("is-in", "is-settled");
  });

  /* ---------------- Contact form → email (until a form service is connected) ---------------- */
  var form = document.getElementById("contact-form");
  if (form) setupForm(form);
  function setupForm(form) {
  var statusEl = form.querySelector(".form__status");
  var checks = [
    { input: form.elements.name, err: "e-name", ok: function (v) { return v.trim().length > 0; } },
    { input: form.elements.email, err: "e-email", ok: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); } },
    { input: form.elements.message, err: "e-msg", ok: function (v) { return v.trim().length > 0; } }
  ];
  checks.forEach(function (c) {
    c.input.setAttribute("aria-describedby", c.err);
    c.input.addEventListener("input", function () {
      if (c.input.getAttribute("aria-invalid") === "true" && c.ok(c.input.value)) {
        c.input.removeAttribute("aria-invalid");
        document.getElementById(c.err).hidden = true;
      }
    });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var firstBad = null;
    checks.forEach(function (c) {
      var good = c.ok(c.input.value);
      document.getElementById(c.err).hidden = good;
      if (good) c.input.removeAttribute("aria-invalid");
      else { c.input.setAttribute("aria-invalid", "true"); if (!firstBad) firstBad = c.input; }
    });
    if (firstBad) { statusEl.textContent = STATUS[lang].fix; firstBad.focus(); return; }

    var f = form.elements;
    var subject = lang === "en" ? "Moodis: message from the website" : "Moodis: melding fra nettsiden";
    var body = [
      f.message.value.trim(), "",
      "—",
      (lang === "en" ? "Name: " : "Navn: ") + f.name.value.trim(),
      (lang === "en" ? "Email: " : "E-post: ") + f.email.value.trim(),
      f.org.value.trim() ? (lang === "en" ? "Workplace: " : "Arbeidssted: ") + f.org.value.trim() : ""
    ].filter(function (l, i) { return l !== "" || i === 1; }).join("\n");
    var href = "mailto:" + CONTACT_EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    window.location.href = href;
    statusEl.textContent = STATUS[lang].opened;
  });
  }

  /* ---------------- Arrow keys: one part of the page at a time (computers only) ----------------
     Down/Up glide to the next/previous part. A part taller than the window is taken in steps,
     so nothing is skipped. Fields and figures reached with the Tab key keep their own arrow
     keys; after a mouse click ("by-mouse") the arrows belong to the page again. */
  (function () {
    var root = document.documentElement;
    var computer = window.matchMedia("(hover: hover) and (pointer: fine)");
    var goal = null, raf = 0;

    document.addEventListener("pointerdown", function () { root.classList.add("by-mouse"); stop(); }, true);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Tab" || e.key === "Enter" || e.key === " ") root.classList.remove("by-mouse");
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") stop();
    }, true);
    window.addEventListener("wheel", stop, { passive: true });

    function stop() { cancelAnimationFrame(raf); goal = null; }
    function jump(y) { window.scrollTo({ top: y, left: 0, behavior: "instant" }); }

    function stops() {
      var y = window.pageYOffset, h = window.innerHeight, end = root.scrollHeight - h, list = [0];
      Array.prototype.forEach.call(document.querySelectorAll("main > .section, .steps, .play"), function (el) {
        var r = el.getBoundingClientRect(), t = r.top + y;
        if (!r.height || (el.classList.contains("steps") && t + r.height <= h)) return;   // steps already in full view
        if (!el.classList.contains("section")) t -= 24;
        if (t > 40 && t < end - 40) list.push(Math.round(t));
      });
      list.push(end);
      return list;
    }

    function glide(to) {
      goal = to;
      cancelAnimationFrame(raf);
      if (reduceMotion.matches) { jump(to); goal = null; return; }
      var from = window.pageYOffset, t0 = null, dur = Math.min(850, 420 + Math.abs(to - from) * 0.4);
      raf = requestAnimationFrame(function frame(now) {
        if (t0 === null) t0 = now;
        var t = Math.min(1, (now - t0) / dur), e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        jump(from + (to - from) * e);
        if (t < 1) raf = requestAnimationFrame(frame); else goal = null;
      });
    }

    document.addEventListener("keydown", function (e) {
      var down = e.key === "ArrowDown";
      if ((!down && e.key !== "ArrowUp") || e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
      if (!computer.matches || root.classList.contains("intro-lock")) return;
      if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable]")) return;
      e.preventDefault();
      if (e.repeat && goal !== null) return;                    // key held down: finish this move first
      var y = goal === null ? window.pageYOffset : goal, h = window.innerHeight, list = stops(), step = h * 0.85, next;
      if (down) {
        next = list.filter(function (v) { return v > y + 8; })[0];
        if (next === undefined) return;
        if (next - y > h + 60) next = y + step;
      } else {
        next = list.filter(function (v) { return v < y - 8; }).pop();
        if (next === undefined) return;
        if (y - next > h + 60) next = y - step;
      }
      glide(Math.round(next));
    });
  })();

  /* ---------------- Start ---------------- */
  var saved = null;
  try { saved = localStorage.getItem("moodis-lang"); } catch (e) { /* storage unavailable */ }
  if (saved === "en") setLang("en");

  // Arriving from another page with a #section link: the browser jumps before fonts and
  // the figure details have loaded, so the target drifts. Re-align once everything is ready.
  function alignToHash() {
    if (location.hash.length < 2) return;
    var target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!target) return;
    var root = document.documentElement, prev = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    target.scrollIntoView({ block: "start" });
    root.style.scrollBehavior = prev;
  }
  if (location.hash.length > 1) {
    window.addEventListener("load", function () {
      alignToHash();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(alignToHash);
    });
  }
})();

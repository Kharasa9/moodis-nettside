/* Moodis-løpet: a small runner game hidden in the homepage loading screen.
   Click/tap twice while the page loads and a random Moodi sets off along the loading line.
   The homepage finishes loading underneath; the visitor goes on to it when they want to.
   All distances are in "Moodi heights" (U pixels), so the game is the same on every screen. */
(function () {
  "use strict";
  var root = document.documentElement;
  if (!root.classList.contains("intro") || !window.requestAnimationFrame) return;

  var TEXT = {
    no: {
      name: "Moodis-løpet", ready: "Trykk eller bruk mellomrom for å hoppe", over: "Oi! Det gikk litt fort.",
      again: "Trykk for å prøve igjen", best: "Rekord", points: "poeng",
      loading: "Nettsiden lastes inn …", loaded: "Nettsiden er klar", leave: "Til nettsiden"
    },
    en: {
      name: "The Moodis run", ready: "Tap or press space to jump", over: "Oops! That was a bit fast.",
      again: "Tap to try again", best: "Best", points: "points",
      loading: "The website is loading …", loaded: "The website is ready", leave: "Go to the website"
    }
  };

  /* ---------------- Two clicks/taps while the page is loading ---------------- */
  var last = null;
  function onPress(e) {
    var now = performance.now(), loading = root.classList.contains("intro");
    if (last && now - last.t < 450 && Math.abs(e.clientX - last.x) < 45 && Math.abs(e.clientY - last.y) < 45) {
      window.removeEventListener("pointerdown", onPress, true);
      e.preventDefault();
      open();
      return;
    }
    if (!loading) { window.removeEventListener("pointerdown", onPress, true); return; }   // too late: an ordinary click
    last = { t: now, x: e.clientX, y: e.clientY };
  }
  window.addEventListener("pointerdown", onPress, true);

  /* ---------------- The game ---------------- */
  function open() {
    var t = TEXT[root.lang === "en" ? "en" : "no"];
    var box = document.createElement("div");
    box.className = "run"; box.tabIndex = -1;
    box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", t.name);
    box.innerHTML = '<canvas class="run__view" aria-hidden="true"></canvas>' +
      '<div class="run__bar"><div class="run__site"><button class="btn run__leave" type="button"></button>' +
      '<span class="run__status" role="status"></span></div>' +
      '<p class="run__score" aria-hidden="true"><span class="run__best"></span> <b>00000</b></p></div>' +
      '<div class="run__msg" role="status"><p class="run__title"></p><p class="run__sub"></p></div>';
    document.body.appendChild(box);

    var view = box.querySelector("canvas"), g = view.getContext("2d");
    var leaveBtn = box.querySelector(".run__leave"), statusEl = box.querySelector(".run__status");
    var scoreEl = box.querySelector(".run__score b"), bestEl = box.querySelector(".run__best");
    var titleEl = box.querySelector(".run__title"), subEl = box.querySelector(".run__sub");
    leaveBtn.textContent = t.leave;

    // The rest of the page waits, out of reach, until the visitor leaves the game
    var others = Array.prototype.filter.call(document.body.children, function (el) { return el !== box && el.tagName !== "SCRIPT"; });
    others.forEach(function (el) { el.inert = true; });
    root.classList.add("is-running");
    box.focus({ preventScroll: true });

    /* Has the homepage finished loading? */
    var watcher = new MutationObserver(showStatus);
    watcher.observe(root, { attributes: true, attributeFilter: ["class"] });
    function showStatus() {
      var done = !root.classList.contains("intro"), text = done ? t.loaded : t.loading;
      if (statusEl.textContent !== text) statusEl.textContent = text;
      if (done) { box.classList.add("is-ready"); watcher.disconnect(); }
    }
    showStatus();

    /* The runners are the homepage's own figures */
    var cast = Array.prototype.map.call(document.querySelectorAll(".hero .fig"), function (f) {
      return { img: f.querySelector("img"), tint: f.style.getPropertyValue("--tint").trim() || "#FFF0B8", pic: null, px: 0 };
    });
    var hero = null;
    function loadedImg(c) { return c.img && c.img.complete && c.img.naturalWidth > 0; }
    function newRunner() {
      var pool = cast.filter(function (c) { return c !== hero && loadedImg(c); });
      if (!pool.length) pool = cast.filter(function (c) { return c !== hero; });
      hero = pool[Math.floor(Math.random() * pool.length)] || hero;
      box.style.setProperty("--run-tint", hero.tint);
    }
    // Scaled down once, in halves, so the figure stays sharp and drawing is cheap
    function picture(c, size) {
      var px = Math.round(size * dpr);
      if (c.pic && c.px === px) return c.pic;
      if (!loadedImg(c)) return null;
      var src = c.img, w = c.img.naturalWidth;
      do {
        w = Math.max(px, Math.round(w / 2));
        var k = document.createElement("canvas"); k.width = k.height = w;
        var kg = k.getContext("2d"); kg.imageSmoothingQuality = "high"; kg.drawImage(src, 0, 0, w, w);
        src = k;
      } while (w > px);
      c.pic = src; c.px = px;
      return src;
    }

    /* Size */
    var W = 0, H = 0, U = 60, dpr = 1, groundY = 0, startX = 1.4;
    function measure() {
      W = box.clientWidth; H = box.clientHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      view.width = Math.round(W * dpr); view.height = Math.round(H * dpr);
      U = Math.max(42, Math.min(84, W * 0.12, H * 0.125));
      groundY = Math.round(H * (W <= 700 ? 0.62 : 0.66));
      startX = W <= 700 ? 1 : Math.min(3, W * 0.12 / U);
    }

    /* State */
    var AIR = 0.62, RISE = 2.1, GRAV = 8 * RISE / (AIR * AIR), PUSH = GRAV * AIR / 2;
    var state = "ready", y = 0, vy = 0, holding = false, dropping = false;
    var dist = 0, speed = 0, nextGap = 0, things = [], clouds = [], bits = [], squash = 0, stoppedAt = 0, flash = 0, shown = -1;
    var best = 0;
    try { best = parseInt(localStorage.getItem("moodis-rekord"), 10) || 0; } catch (e) { /* storage unavailable */ }

    function look() { return W / U - startX; }
    function rand(a, b) { return a + Math.random() * (b - a); }
    function digits(n) { return ("0000" + n).slice(-5); }
    function points() { return Math.floor(dist * 1.3); }
    function showBest() { bestEl.textContent = best ? t.best + " " + digits(best) : ""; }
    function message(a, b) { titleEl.textContent = a; subEl.textContent = b; box.classList.toggle("has-msg", !!(a || b)); }

    function reset() {
      newRunner();
      y = 0; vy = 0; dist = 0; things = []; nextGap = look() * 0.9; squash = 0; shown = -1; flash = 0;
      speed = Math.max(5.6, Math.min(7.5, look() / 1.15));
    }
    function start() { state = "run"; message("", ""); box.focus({ preventScroll: true }); jump(); }
    function jump() {
      if (y > 0 || state !== "run") return;
      vy = PUSH; y = 0.001; holding = true; dropping = false; squash = -0.12;
    }
    function crash(now) {
      state = "over"; stoppedAt = now; holding = false;
      var p = points();
      if (p > best) { best = p; try { localStorage.setItem("moodis-rekord", String(best)); } catch (e) { /* storage unavailable */ } }
      showBest();
      message(t.over, p + " " + t.points + ". " + t.again);
    }

    function press() {
      if (state === "ready") { if (performance.now() - openedAt > 250) start(); }
      else if (state === "run") jump();
      else if (performance.now() - stoppedAt > 450) { reset(); start(); }
    }
    function release() { holding = false; }

    /* Obstacles: wooden blocks on the ground; later also paper planes to stay under */
    function addThing() {
      var p = points(), r = Math.random(), x = W / U + 1;
      if (p > 250 && r < 0.2) things.push({ plane: true, x: x, w: 0.95, y: 1.5, h: 0.42 });
      else {
        var kinds = [[0.55], [0.85], [0.5, 0.5], [1.1]];
        if (p > 120) kinds.push([0.5, 0.9], [0.8, 0.8]);
        if (p > 300) kinds.push([0.5, 0.95, 0.5]);
        var hs = kinds[Math.floor(Math.random() * kinds.length)], one = hs.length > 2 ? 0.42 : 0.5;
        things.push({ x: x, w: hs.length * one, y: 0, h: Math.max.apply(null, hs), hs: hs, one: one });
      }
      nextGap = speed * rand(1.1, 2);
    }

    function step(dt, now) {
      var top = Math.max(speed, Math.min(15, look() / 0.75));
      speed = Math.min(top, speed + 0.13 * dt);
      var dx = speed * dt;
      dist += dx;
      if (y > 0) {
        var pull = GRAV * (dropping ? 2.6 : (vy > 0 && !holding ? 1.9 : 1));       // short press = small hop
        y += vy * dt - pull * dt * dt / 2; vy -= pull * dt;
        if (y <= 0) { y = 0; vy = 0; squash = 0.16; dropping = false; }
      }
      nextGap -= dx;
      if (nextGap <= 0) addThing();
      for (var i = things.length - 1; i >= 0; i--) {
        var o = things[i]; o.x -= dx;
        if (o.x + o.w < -1) { things.splice(i, 1); continue; }
        if (hits(o)) { crash(now); return; }
      }
      bits.forEach(function (b) { b.x -= dx; if (b.x < -1) { b.x += W / U + 2; b.y = rand(0.12, 0.7); } });
      clouds.forEach(function (c) { c.x -= dx * 0.12 * c.s; if (c.x < -3) { c.x = W / U + rand(1, 3); c.y = rand(2.6, 4.4); } });
    }
    // The body is a little smaller than it looks, so a near miss is a miss
    function hits(o) {
      var x = startX, parts = o.plane ? [[o.x + 0.12, o.x + o.w - 0.08, o.y + 0.08, o.y + o.h]] :
        o.hs.map(function (h, i) { return [o.x + i * o.one + 0.05, o.x + (i + 1) * o.one - 0.05, 0, h - 0.05]; });
      return parts.some(function (b) {
        var nx = Math.max(b[0], Math.min(x, b[1])), ny = Math.max(b[2], Math.min(y + 0.5, b[3]));
        return (nx - x) * (nx - x) + (ny - y - 0.5) * (ny - y - 0.5) < 0.38 * 0.38;
      });
    }

    /* Drawing */
    function round(x, yy, w, h, r) {
      g.beginPath(); g.moveTo(x + r, yy); g.arcTo(x + w, yy, x + w, yy + h, r); g.arcTo(x + w, yy + h, x, yy + h, r);
      g.arcTo(x, yy + h, x, yy, r); g.arcTo(x, yy, x + w, yy, r); g.closePath();
    }
    function draw(now) {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      g.fillStyle = "rgba(255,255,255,.75)";
      clouds.forEach(function (c) {
        var x = c.x * U, yy = groundY - c.y * U, r = U * 0.3 * c.s;
        g.beginPath(); g.arc(x, yy, r, 0, 7); g.arc(x + r * 1.2, yy - r * 0.45, r * 1.2, 0, 7); g.arc(x + r * 2.5, yy, r * 0.95, 0, 7);
        g.rect(x, yy, r * 2.5, r * 0.95); g.fill();
      });
      g.fillStyle = "#3B2314"; g.fillRect(0, groundY, W, 2);                   // the loading line
      g.fillStyle = "rgba(59,35,20,.28)";
      bits.forEach(function (b) { g.fillRect(b.x * U, groundY + b.y * U, b.w * U, 2); });
      things.forEach(function (o) { if (o.plane) plane(o, now); else blocks(o); });
      runner(now);
    }
    function blocks(o) {
      o.hs.forEach(function (h, i) {
        var x = (o.x + i * o.one) * U + 1, w = o.one * U - 2, hh = h * U, yy = groundY - hh + 1;
        var c = g.createLinearGradient(x, 0, x + w, 0);
        c.addColorStop(0, "#F0D9B8"); c.addColorStop(0.55, "#E3C296"); c.addColorStop(1, "#C99B66");
        round(x, yy, w, hh, U * 0.1); g.fillStyle = c; g.fill();
        g.strokeStyle = "rgba(120,72,30,.45)"; g.lineWidth = 1.25; g.stroke();
        g.strokeStyle = "rgba(120,72,30,.2)"; g.beginPath();
        for (var k = 1; k < 3; k++) { g.moveTo(x + w * k / 3, yy + U * 0.13); g.lineTo(x + w * k / 3 - 1, yy + hh - U * 0.08); }
        g.stroke();
      });
    }
    function plane(o, now) {
      var x = o.x * U, w = o.w * U, h = o.h * U, yy = groundY - (o.y + o.h) * U + (state === "run" ? Math.sin(now / 160) * 2 : 0);
      g.lineJoin = "round"; g.lineWidth = 1.5; g.strokeStyle = "#3B2314";
      g.fillStyle = "#fff"; g.beginPath(); g.moveTo(x, yy + h * 0.55); g.lineTo(x + w, yy); g.lineTo(x + w * 0.72, yy + h * 0.62); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = "#F2DFC4"; g.beginPath(); g.moveTo(x, yy + h * 0.55); g.lineTo(x + w * 0.72, yy + h * 0.62); g.lineTo(x + w * 0.62, yy + h); g.closePath(); g.fill(); g.stroke();
    }
    function runner(now) {
      var x = startX * U, hop = 0, tilt = 0, sq = squash;
      if (state === "run" && y === 0) { var s = dist * 2.1; hop = Math.abs(Math.sin(s)) * 0.07; tilt = Math.sin(s) * 0.09; }
      else if (state === "run") tilt = Math.max(-0.2, Math.min(0.2, -vy * 0.014));
      else if (state === "ready") hop = Math.abs(Math.sin(now / 330)) * 0.09;
      else tilt = -0.3 * Math.min(1, (now - stoppedAt) / 160);
      var feet = groundY - (y + hop) * U + 1, far = Math.min(1, y / RISE);
      g.fillStyle = "rgba(120,66,24," + (0.24 - 0.14 * far).toFixed(3) + ")";
      g.beginPath(); g.ellipse(x, groundY + U * 0.05, U * (0.4 - 0.14 * far), U * 0.07, 0, 0, 7); g.fill();
      // The images are square with a margin: the figure itself fills 83 % of the height
      var size = U / 0.834, pic = picture(hero, size);
      g.save(); g.translate(x, feet); g.scale(1 + sq * 0.7, 1 - sq); g.translate(0, -U / 2); g.rotate(tilt);
      if (pic) g.drawImage(pic, -size / 2, -size / 2, size, size);
      else { g.fillStyle = hero.tint; g.strokeStyle = "#3B2314"; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, U * 0.47, 0, 7); g.fill(); g.stroke(); }
      g.restore();
    }

    /* Loop */
    var raf = 0, before = 0, openedAt = performance.now();
    function loop(now) {
      raf = requestAnimationFrame(loop);
      var dt = Math.min(0.034, Math.max(0, (now - before) / 1000)); before = now;
      squash += (0 - squash) * Math.min(1, dt * 12);
      if (state === "run") {
        step(dt / 2, now); if (state === "run") step(dt / 2, now);
        var p = points();
        if (p !== shown) {
          if (p >= 100 && Math.floor(p / 100) > Math.floor(shown / 100)) flash = now + 900;
          shown = p; scoreEl.textContent = digits(p);
        }
      }
      scoreEl.classList.toggle("is-flash", now < flash);
      draw(now);
    }

    /* Controls */
    function onKey(e) {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); return; }
      if (e.target === leaveBtn && (e.key === " " || e.key === "Enter")) return;
      if (e.key === " " || e.key === "ArrowUp" || e.key === "Enter") { e.preventDefault(); e.stopPropagation(); if (!e.repeat) press(); }
      else if (e.key === "ArrowDown") { e.preventDefault(); e.stopPropagation(); if (y > 0) dropping = true; }
    }
    function onKeyUp(e) { if (e.key === " " || e.key === "ArrowUp" || e.key === "Enter") release(); }
    function onDown(e) {
      if (leaveBtn.contains(e.target) || e.button > 0) return;
      e.preventDefault(); press();
    }
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("keyup", onKeyUp, true);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    window.addEventListener("resize", measure);
    box.addEventListener("pointerdown", onDown);
    box.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    leaveBtn.addEventListener("click", close);

    var closed = false;
    function close() {
      if (closed) return; closed = true;
      cancelAnimationFrame(raf); watcher.disconnect();
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("keyup", onKeyUp, true);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      window.removeEventListener("resize", measure);
      others.forEach(function (el) { el.inert = false; });
      root.classList.remove("is-running");
      box.classList.add("is-leaving");
      setTimeout(function () { box.remove(); }, 400);
    }

    measure(); reset(); showBest();
    for (var i = 0; i < Math.ceil(W / U * 0.9); i++) bits.push({ x: rand(0, W / U + 1), y: rand(0.12, 0.7), w: rand(0.06, 0.3) });
    for (i = 0; i < Math.max(2, Math.round(W / U / 5)); i++) clouds.push({ x: rand(0, W / U), y: rand(2.6, 4.4), s: rand(0.7, 1.2) });
    message(t.name, t.ready);
    raf = requestAnimationFrame(loop);
  }
})();

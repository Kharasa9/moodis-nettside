/* Moodis – interactive playground (only used on fungerer.html)

   Model: every figure always belongs to exactly one stack, also when it stands alone.
   A stack has an anchor (x, y = where its lowest figure touches the ground) and the figures
   above are placed from the real outlines of the images, so they always touch: never a gap,
   never an overlap. Everything is drawn with transforms in one requestAnimationFrame loop
   that sleeps when nothing moves. */
(function () {
  "use strict";
  var root = document.querySelector(".play");
  if (!root) return;

  var TEXT = {
    no: {
      title: "Prøv selv",
      guide: "Dra Moodisene oppå hverandre og utforsk hvordan ulike følelser kan henge sammen.",
      reset: "Start på nytt",
      area: "Interaktiv lekeplass med åtte magnetiske Moodis",
      help: "Velg en Moodis med Enter, og velg deretter en annen for å feste dem sammen. Pil ned setter den valgte tilbake i basen, og Escape avbryter.",
      tap: "Trykk på en annen Moodis for å feste dem sammen.",
      joined: function (a, b) { return a + " er festet på " + b + "."; },
      home: function (a) { return a + " er tilbake i basen."; },
      resetDone: "Alle Moodisene er tilbake i basen.",
      questions: [
        "Hva forteller disse Moodisene om hvordan du har det akkurat nå?",
        "Hvordan føles det å kjenne på flere følelser samtidig?",
        "Er det en av følelsene som tar mer plass enn de andre?",
        "Hva skjer hvis du bytter rekkefølgen på Moodisene?",
        "Er det en annen Moodis du også har lyst til å legge til?"
      ]
    },
    en: {
      title: "Try it yourself",
      guide: "Drag the Moodis on top of each other and explore how different feelings can be connected.",
      reset: "Start again",
      area: "Interactive playground with eight magnetic Moodis",
      help: "Select a Moodis with Enter, then select another one to join them. Arrow down returns the selected one to the base, and Escape cancels.",
      tap: "Tap another Moodis to join them together.",
      joined: function (a, b) { return a + " is attached to " + b + "."; },
      home: function (a) { return a + " is back in the base."; },
      resetDone: "All the Moodis are back in the base.",
      questions: [
        "What do these Moodis tell you about how you are feeling right now?",
        "How does it feel to experience several emotions at the same time?",
        "Does one of the feelings take up more space than the others?",
        "What happens if you change the order of the Moodis?",
        "Is there another Moodis you would like to add?"
      ]
    }
  };
  var ADD_QUESTION = 4;                   // "another Moodis to add?" makes no sense once all eight are used

  /* ---------------- Measurements from the image files ----------------
     Fractions of the square 1200 px image. Two centred figures touch when their centres are
     998–999 px apart (measured for all 64 pairs); a hair less hides the soft edge pixels. */
  var CONTACT = 0.826, FEET = 0.4158, HEAD = 0.4175;
  var DRAPE = 4, SOLSTRALE = 1;

  var area = root.querySelector(".play__area");
  var questionEl = root.querySelector(".play__question");
  var statusEl = root.querySelector(".play__status");
  var resetBtn = root.querySelector(".play__reset");
  var boards = Array.prototype.slice.call(root.querySelectorAll(".play__board"));
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  var pieces = Array.prototype.slice.call(root.querySelectorAll(".piece")).map(function (el, i) {
    var shadow = document.createElement("span"), slot = document.createElement("span");
    shadow.className = "play__shadow"; slot.className = "play__slot";
    area.insertBefore(shadow, area.firstChild);
    area.appendChild(slot);
    return { i: i, el: el, name: el.getAttribute("aria-label"), shadow: shadow, slot: slot,
             x: 0, cy: 0, k: 1, off: 0, hx: 0, hy: 0 };   // off = extra air below it while a stack opens or closes
  });

  function lang() { return document.documentElement.lang === "en" ? "en" : "no"; }
  function tx() { return TEXT[lang()]; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(v) { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }
  function easeInOut(e) { return e < 0.5 ? 4 * e * e * e : 1 - Math.pow(-2 * e + 2, 3) / 2; }
  function magnetEase(e) { return Math.pow(e, 2.3); }          // the pull grows as the figures get closer

  /* ---------------- Layout ---------------- */
  var cols = 8;                                                 // one row of eight, or two shelves of four when narrow
  var W = 0, H = 0, S = 100, PAD = 10, F1 = 0, F2 = 0;          // F1–F2: depth of the open "table"

  function layout() {
    W = area.clientWidth; H = area.clientHeight;
    cols = W < 470 ? 4 : 8;
    var rows = 8 / cols;
    var inner = W - (cols === 8 ? Math.min(48, W * 0.04) : 12), slotW = inner / cols;
    S = Math.min(cols === 8 ? 132 : 92, slotW * (cols === 8 ? 1.04 : 1), H * (cols === 8 ? 0.2 : 0.155));
    var sink = S * 0.13, low = S * 0.68, flat = S * 0.42;
    var feet = [];
    feet[rows - 1] = H - low + sink;
    if (rows === 2) feet[0] = feet[1] - S * (FEET + HEAD) - S * 0.16 - flat + sink;
    boards.forEach(function (b, r) {
      var real = rows === 2 ? r : r - 1;                        // one row: only the board with the wordmark
      b.style.display = real < 0 ? "none" : "";
      if (real < 0) return;
      b.style.top = (feet[real] - sink) + "px";
      b.style.height = (real === rows - 1 ? low : flat) + "px";
    });
    pieces.forEach(function (p) {
      var col = p.i % cols, row = Math.floor(p.i / cols);
      p.hx = (W - inner) / 2 + slotW * (col + 0.5);
      p.hy = feet[row];
      p.el.style.width = p.el.style.height = S + "px";
      p.shadow.style.width = p.slot.style.width = S * 0.7 + "px";
      p.shadow.style.height = S * 0.17 + "px";
      p.slot.style.height = S * 0.13 + "px";
      p.slot.style.transform = "translate(" + (p.hx - S * 0.35) + "px," + (p.hy - S * 0.075) + "px)";
    });
    F2 = feet[0] - S * (FEET + HEAD) - S * 0.12;
    F1 = F2 - S * 0.42;
  }

  /* ---------------- Stacks ---------------- */
  var stacks = [];
  function newStack(items, x, y) {
    var s = { items: items, x: x, y: y, gx: x, gy: y, home: false, mode: "rest", move: null,
              vy: 0, q: 0, qv: 0, dead: false, strain: null, gap: null, into: null };
    stacks.push(s);
    return s;
  }
  function stackOf(p) {
    for (var i = 0; i < stacks.length; i++) if (stacks[i].items.indexOf(p) >= 0) return stacks[i];
    return null;
  }
  function top(s) { return s.items[s.items.length - 1]; }
  function feetOf(p) { return p.cy + FEET * S * p.k; }
  function fullHeight(n) { return S * (FEET + HEAD + (n - 1) * CONTACT); }
  // A stack that would grow taller than the open space gets smaller figures instead.
  function fitScale(s, closed) {                                // closed = as if no place were being opened in it
    var ground = s.mode === "drag" ? F1 : s.gy;
    return Math.min(1, (ground - PAD) / fullHeight(s.items.length + (s.gap && !closed ? s.gap.m : 0) + 0.12));
  }
  function atRestHome(s) { return s.home && s.items.length === 1; }

  // Take a figure, and everything standing on it, off its stack.
  function split(s, idx) {
    s.home = s.home && idx > 0;
    if (idx === 0) return s;
    var p = s.items[idx];
    var n = newStack(s.items.splice(idx), p.x, feetOf(p));
    if (!reduce.matches) s.qv -= 0.55;                          // what stays behind settles for a moment
    return n;
  }

  // Take one figure out on its own, from anywhere in a stack. Those above come down on what is left.
  function take(p) {
    var s = stackOf(p), n = s.items.indexOf(p), next = s.items[n + 1];
    s.strain = null;
    if (s.items.length === 1) { s.home = false; return s; }
    var one = newStack([p], p.x, feetOf(p));
    s.items.splice(n, 1);
    if (next) next.off += p.off + CONTACT * S * p.k;
    p.off = 0;
    if (!reduce.matches) s.qv += next ? 0.3 : -0.55;            // the rest settles for a moment
    if (s.home && n === 0) settle(s, s.x, F1, true);            // its place in the base must be free: the others move to the table
    return one;
  }

  /* ---------------- Movement ---------------- */
  function closeGap(s) {                                        // s no longer aims at a place in another stack
    if (s.into && s.into.gap && s.into.gap.owner === s) s.into.gap = null;
    s.into = null;
  }
  function openGap(s, t, at) {
    if (s.into !== t) closeGap(s);
    s.into = t;
    t.gap = at < t.items.length ? { owner: s, n: at, m: s.items.length } : null;
  }

  function moveTo(s, o) {
    closeGap(s);
    s.mode = "move"; s.strain = null; s.vy = 0; s.gliding = !!o.gliding;
    s.move = { to: o.to, dur: reduce.matches ? 1 : o.dur, delay: reduce.matches ? 0 : (o.delay || 0),
               ease: o.ease || easeInOut, arc: o.arc || 0, then: o.then, t: 0, x0: s.x, y0: s.y, started: false };
    var end = o.to(); s.gx = end.x; s.gy = end.y;
    wake();
  }
  function travel(s, x, y) { return clamp(380 + Math.sqrt(Math.pow(x - s.x, 2) + Math.pow(y - s.y, 2)) * 0.55, 420, 760); }

  // Where s has to stand to take place number "at" in t: 0 = underneath, 1 = on the lowest figure …
  // t.items.length = on top (also when "at" is left out).
  function snapPoint(s, t, at) {
    var b = s.items[0], n = at === undefined ? t.items.length : Math.min(at, t.items.length);
    if (n === 0) return { x: t.x, y: t.y };
    var cy = t.y - FEET * S * t.items[0].k;
    for (var i = 1; i < n; i++) cy -= CONTACT * S * (t.items[i - 1].k + t.items[i].k) / 2;
    var a = t.items[n - 1];
    return { x: a.x, y: cy - CONTACT * S * (a.k + b.k) / 2 + FEET * S * b.k };
  }

  // The last stretch: accelerating pull, contact, one small settling movement.
  function pull(s, t, then, at) {
    if (at === undefined) at = t.items.length;
    var p = snapPoint(s, t, at), d = Math.sqrt(Math.pow(p.x - s.x, 2) + Math.pow(p.y - s.y, 2));
    s.home = false;
    moveTo(s, {
      to: function () { return snapPoint(s, t, at); }, dur: clamp(120 + d * 1.1, 130, 260), ease: magnetEase,
      then: function () {
        if (t.dead) { settle(s, s.x, s.y); return; }
        var n = Math.min(at, t.items.length), next = t.items[n];
        var lower = n ? t.items[n - 1].name : top(s).name, upper = n ? s.items[0].name : next.name;
        if (next) next.off -= s.items.length * CONTACT * S * next.k;   // it already stands above the opening
        t.items = t.items.slice(0, n).concat(s.items, t.items.slice(n));
        closeGap(s); t.gap = null;
        s.dead = true; stacks.splice(stacks.indexOf(s), 1);
        if (!reduce.matches) t.qv += 0.85;
        if (t.mode === "rest" && needsRoom(t)) settle(t, t.x, F1, true);
        else if (t.mode === "rest" && !t.home && t.gy < F2 - 2 && fitScale(t) < 1) settle(t, t.x, F2, true);   // tall: use all the height there is
        if (then) then(t); else { say(tx().joined(upper, lower)); combined(); }
        changed();
      }
    });
    openGap(s, t, at);
  }

  // Stacks built on a figure in the base stay there when there is free air above it.
  function needsRoom(t) {
    if (!t.home) return false;
    if (cols === 4) return true;
    return stacks.some(function (o) { return o !== t && !o.home && Math.abs(o.gx - t.x) < S * 0.86; });
  }

  function goHome(s, stagger) {                                 // every figure flies to its own place
    var list = s.items.slice(), out = [];
    for (var n = list.length - 1; n >= 0; n--) {
      (function (p, order) {
        var one = split(s, s.items.indexOf(p));
        one.home = false;
        moveTo(one, {
          to: function () { return { x: p.hx, y: p.hy }; }, dur: travel(one, p.hx, p.hy), arc: S * 0.22,
          delay: (stagger || 0) + order * 55,
          then: function () {
            one.home = true; one.mode = "rest"; one.x = p.hx; one.y = p.hy;
            if (!reduce.matches) one.qv += 0.4;
            changed();
          }
        });
        out.push(one);
      })(list[n], list.length - 1 - n);
    }
    return out;
  }

  // Put a stack on the open table: gentle gravity down to the ground, and never on top of a neighbour.
  function settle(s, x, y, glide) {
    s.home = false;
    s.gy = clamp(y, F1, F2);
    s.gx = freeSpot(s, x);
    if (glide) {
      moveTo(s, { to: function () { return { x: s.gx, y: s.gy }; }, dur: travel(s, s.gx, s.gy), gliding: true,
                  then: function () { s.mode = "rest"; } });
      return;
    }
    s.mode = "fall"; s.move = null; s.vy = 0;
    if (reduce.matches) { s.x = s.gx; s.y = s.gy; s.mode = "rest"; }
    wake();
  }
  function freeSpot(s, x) {
    var min = S * 0.5, max = W - S * 0.5, sep = S * 0.88;
    var others = stacks.filter(function (o) { return o !== s && o.mode !== "drag" && !(o.home && o.items.length === 1) && !goingHome(o); });
    function free(v) { return v >= min - 1 && v <= max + 1 && others.every(function (o) { return Math.abs(o.gx - v) >= sep - 1; }); }
    x = clamp(x, min, max);
    if (free(x)) return x;
    var best = null;
    others.forEach(function (o) {
      [o.gx - sep, o.gx + sep].forEach(function (v) {
        if (free(v) && (best === null || Math.abs(v - x) < Math.abs(best - x))) best = v;
      });
    });
    return best === null ? x : best;
  }
  function goingHome(o) { var p = o.items[0]; return o.items.length === 1 && o.mode === "move" && Math.abs(o.gx - p.hx) < 1 && Math.abs(o.gy - p.hy) < 1; }

  // One figure back to the base, also from the middle: those above come down on what is left.
  function sendHome(p) {
    var s = stackOf(p), n = s.items.indexOf(p);
    if (atRestHome(s) || goingHome(s)) return;
    if (s.home && n === 0) {                                    // it stands in the base already: free it from the others
      var up = split(s, 1); settle(up, up.x, F1, true);
    } else goHome(take(p));
    used = true; say(tx().home(p.name)); changed(); wake();
  }

  function sendAllHome() {
    var n = 0;
    stopDemo(); select(null);
    stacks.slice().forEach(function (s) { if (!atRestHome(s) && !goingHome(s)) { goHome(s, n * 60); n++; } });
    used = false; asked = -1; tapHint = false; showQuestion("");
    if (n) say(tx().resetDone);
    changed(); wake();
  }

  /* ---------------- Magnets ---------------- */
  // Best attachment for a held stack at the pointer position. f = how strongly it is felt now.
  function findMagnet(s, x, y) {
    var best = null, b = s.items[0];
    stacks.forEach(function (t) {
      if (t === s || t.mode === "drag" || (t.mode === "move" && !t.gliding)) return;
      // The joint closest to the middle of the held figure: above, below or between two figures.
      // Right on top of a single figure counts as above. Nothing goes under a figure in the base.
      // Aiming uses the size the stack has when closed, so it does not shrink away from the pointer.
      var len = t.items.length, k = fitScale(t, true), joint = (t.y - (y - FEET * S * b.k)) / (CONTACT * S * k);
      var at = clamp(Math.round(joint + 0.12), t.home ? 1 : 0, len);
      var p = snapPoint(s, t, at), dx = x - p.x;
      var dy = y - (at ? t.y - S * k * (FEET + (at - 0.5) * CONTACT) - S * b.k * (CONTACT / 2 - FEET) : t.y);
      var d = Math.sqrt(Math.pow(dx / S, 2) + Math.pow(dy / (S * (at ? 1.15 : 1.35)), 2));
      var over = Math.abs(dx) < S * 0.5 && dy > 0 && y < t.y + S * 0.05;                     // dropped right on the figure(s)
      if (over) d = Math.min(d, 0.6);
      var rank = d + (t.home ? 0.64 : 0);                       // a stack on the table goes before the figures in the base
      if (d < 1 && (!best || rank < best.rank)) best = { t: t, at: at, d: d, rank: rank, x: p.x, y: p.y, f: 0.82 * smooth(1 - d), hold: d < 0.64 };
    });
    var h = Math.sqrt(Math.pow(x - b.hx, 2) + Math.pow(y - b.hy, 2)) / S;                   // its own place in the base
    if (h < 0.6 && (!best || h < best.d)) best = { home: true, d: h, x: b.hx, y: b.hy, f: 0.6 * smooth(1 - h / 0.6), hold: true };
    return best;
  }

  /* ---------------- Drawing loop ---------------- */
  var raf = 0, last = 0;
  function wake() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }

  function frame(now) {
    raf = 0;
    var dt = last ? Math.min(0.033, (now - last) / 1000) : 0.016; last = now;
    var busy = false;
    stacks.slice().forEach(function (s) { if (!s.dead && step(s, dt)) busy = true; });
    stacks.forEach(function (s) { if (place(s, dt)) busy = true; });
    if (busy) raf = requestAnimationFrame(frame);
  }

  function step(s, dt) {
    var busy = false;
    if (s.mode === "drag") {
      var bottomK = s.items[0].k, tall = 0;
      tall = S * bottomK * (FEET + HEAD + (s.items.length - 1) * CONTACT);
      var x = clamp(drag.x, S * 0.46, W - S * 0.46), y = clamp(drag.y, tall + 2, H - 4);
      var m = drag.magnet = findMagnet(s, x, y);
      if (m && m.t && m.hold) openGap(s, m.t, m.at); else closeGap(s);
      if (m) { x += (m.x - x) * m.f; y += (m.y - y) * m.f; }
      var a = reduce.matches ? 1 : 1 - Math.exp(-dt * 26);      // a touch of weight in the hand
      s.x += (x - s.x) * a; s.y += (y - s.y) * a;
      s.gx = s.x; busy = true;
    } else if (s.mode === "move") {
      var v = s.move; busy = true;
      if (v.delay > 0) v.delay -= dt * 1000;
      else {
        if (!v.started) { v.started = true; v.x0 = s.x; v.y0 = s.y; }
        v.t = Math.min(1, v.t + dt * 1000 / v.dur);
        var e = v.ease(v.t), to = v.to();
        s.x = v.x0 + (to.x - v.x0) * e;
        s.y = v.y0 + (to.y - v.y0) * e - Math.sin(Math.PI * e) * v.arc;
        if (v.t >= 1) { s.move = null; s.mode = "rest"; if (v.then) v.then(); }
      }
    } else if (s.mode === "fall") {
      busy = true;
      s.x += (s.gx - s.x) * (1 - Math.exp(-dt * 10));
      if (s.y < s.gy) { s.vy += 2100 * dt; s.y += s.vy * dt; }
      else s.y += (s.gy - s.y) * (1 - Math.exp(-dt * 14));      // let go below the table edge: glides up
      if (s.vy > 0 && s.y >= s.gy) { s.y = s.gy; s.qv += Math.min(0.6, s.vy / 1500); s.vy = 0; }
      if (Math.abs(s.gx - s.x) < 0.3 && Math.abs(s.gy - s.y) < 0.3) { s.x = s.gx; s.y = s.gy; s.vy = 0; s.mode = "rest"; }
    }
    if (s.q || s.qv) {                                          // damped spring: the settling movement
      if (reduce.matches) { s.q = s.qv = 0; }
      else {
        s.qv += (-950 * s.q - 19 * s.qv) * dt; s.q += s.qv * dt; busy = true;
        if (Math.abs(s.q) < 0.0004 && Math.abs(s.qv) < 0.02) s.q = s.qv = 0;
      }
    }
    return busy || s.dead;
  }

  function place(s, dt) {
    var busy = false, held = s.mode === "drag", sel = selected && s.items.indexOf(selected);
    var want = fitScale(s) * (held ? 1.05 : 1), rate = reduce.matches ? 1 : 1 - Math.exp(-dt * 13);
    var squash = 1 - s.q, prev = null;
    var z = held ? 6000 : s.mode === "move" ? 4000 : 100 + Math.round(s.y / 4) * 10;
    s.items.forEach(function (p, n) {
      var dk = want - p.k;
      if (Math.abs(dk) > 0.0008) { p.k += dk * rate; busy = true; } else p.k = want;
      var air = s.gap && s.gap.n === n ? s.gap.m * CONTACT * S * p.k : 0, da = air - p.off;
      if (Math.abs(da) > 0.15) { p.off += da * (reduce.matches ? 1 : 1 - Math.exp(-dt * 15)); busy = true; } else p.off = air;
      if (!prev) { p.x = s.x; p.cy = s.y - FEET * S * p.k - p.off; }
      else {                                                    // upper figures follow the one below with a slight lag
        var dx = prev.x - p.x;
        if (Math.abs(dx) > 0.1) { p.x += dx * (reduce.matches ? 1 : 1 - Math.exp(-dt * (held ? 30 : 22))); busy = true; } else p.x = prev.x;
        p.x = clamp(p.x, prev.x - S * 0.12, prev.x + S * 0.12);
        p.cy = prev.cy - CONTACT * S * (prev.k + p.k) / 2 - p.off;
      }
      prev = p;
      var cx = p.x, cy = s.y - (s.y - p.cy) * squash;
      if (s.strain && n === s.strain.n) { cx += s.strain.x; cy += s.strain.y; }
      if (sel !== null && sel >= 0 && n === sel && n === s.items.length - 1 && !held) cy -= S * 0.05;
      p.el.style.transform = "translate3d(" + (cx - S / 2).toFixed(2) + "px," + (cy - S / 2).toFixed(2) + "px,0) scale(" +
        p.k.toFixed(4) + "," + (p.k * squash).toFixed(4) + ")";
      p.el.style.zIndex = z + n;
      p.el.classList.toggle("is-held", held);
      if (n) p.shadow.style.opacity = 0;
    });
    // contact shadow under the lowest figure; softer and wider the higher it is lifted
    var b = s.items[0], onBase = s.home || s.y > F2 + S * 0.4;
    var ground = onBase ? Math.max(s.y, b.hy) : Math.max(s.y, F1), lift = clamp((ground - s.y + b.off) / (S * 2.6), 0, 1);
    b.shadow.style.opacity = s.home ? 0 : ((onBase ? 0.35 : 0.8) * (1 - lift * 0.65)).toFixed(3);
    b.shadow.style.transform = "translate3d(" + (s.x - S * 0.35).toFixed(1) + "px," + (ground - S * 0.1).toFixed(1) +
      "px,0) scale(" + (b.k * (1 + lift * 0.35)).toFixed(3) + ")";
    return busy;
  }

  /* ---------------- State shown around the playground ---------------- */
  var used = false, asked = -1, questionTimer = 0, tapHint = false;
  function anyCombined() { return stacks.some(function (s) { return s.items.length > 1; }); }
  function say(text) { statusEl.textContent = text; }
  function showQuestion(text) {
    clearTimeout(questionTimer);
    if (questionEl.textContent === text && questionEl.classList.contains("is-on")) return;
    var wasOn = questionEl.classList.contains("is-on");
    questionEl.classList.remove("is-on");
    if (!text) { root.classList.remove("is-asking"); return; }
    questionTimer = setTimeout(function () { questionEl.textContent = text; questionEl.classList.add("is-on"); root.classList.add("is-asking"); }, wasOn ? 380 : 60);
  }
  function combined() {
    tapHint = false; asked = (asked + 1) % tx().questions.length;
    if (asked === ADD_QUESTION && stacks.length === 1) asked = 0;
    clearTimeout(questionTimer);
    questionTimer = setTimeout(function () { if (anyCombined()) showQuestion(tx().questions[asked]); }, 450);
  }
  function changed() {
    var away = stacks.some(function (s) { return !atRestHome(s) && !goingHome(s); });
    resetBtn.classList.toggle("is-on", used && away);
    if (!tapHint && !anyCombined()) showQuestion("");
  }

  /* ---------------- Dragging (mouse, pen and touch) ---------------- */
  var drag = null, dragged = false;
  var DOUBLE = 380, lastTap = { p: null, t: 0 };                // ms between the two taps; timed here so touch works too

  function local(e) { var r = area.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }

  function begin(p) {                                           // the figure really leaves its place
    var s = take(p);
    s.strain = null; s.move = null; s.mode = "drag"; s.vy = 0;
    drag.s = s; dragged = true; used = true;
    select(null);
    area.classList.add("is-dragging");
    changed(); wake();
  }

  pieces.forEach(function (p) {
    p.el.addEventListener("pointerdown", function (e) {
      if (drag || (e.pointerType === "mouse" && e.button !== 0)) return;
      stopDemo(); dragged = false;
      var s = stackOf(p), n = s.items.indexOf(p), pt = local(e);
      drag = { id: e.pointerId, p: p, s: null, sx: pt.x, sy: pt.y, ox: pt.x - p.x, oy: pt.y - feetOf(p), x: p.x, y: feetOf(p),
               stuck: s.items.length > 1 && s.mode !== "move", from: s, n: n, magnet: null };
      try { p.el.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
      p.el.classList.add("is-pressed");
    });
    p.el.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var pt = local(e), dx = pt.x - drag.sx, dy = pt.y - drag.sy, d = Math.sqrt(dx * dx + dy * dy);
      drag.x = pt.x - drag.ox; drag.y = pt.y - drag.oy;
      if (drag.s) { wake(); return; }
      if (drag.stuck) {                                         // magnets hold on: it gives a little, then lets go
        if (d > S * 0.3) begin(p);
        else if (d > 3) {
          drag.from.strain = { n: drag.n, x: clamp(dx * 0.16, -S * 0.045, S * 0.045), y: drag.n === drag.from.items.length - 1 ? clamp(dy * 0.12, -S * 0.035, 0) : 0 };
          dragged = d > 8; wake();
        }
      } else if (d > (e.pointerType === "mouse" ? 4 : 7)) begin(p);
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (type) {
      p.el.addEventListener(type, function (e) {
        if (!drag || e.pointerId !== drag.id) return;
        var g = drag; drag = null;
        p.el.classList.remove("is-pressed"); area.classList.remove("is-dragging");
        if (g.from.strain) { g.from.strain = null; if (!reduce.matches) g.from.qv += 0.35; wake(); }
        if (g.s) drop(g);
        setTimeout(function () { if (!drag) dragged = false; }, 60);   // only the click that belongs to this drag is ignored
      });
    });
    p.el.addEventListener("dragstart", function (e) { e.preventDefault(); });
    p.el.addEventListener("contextmenu", function (e) { if (e.pointerType !== "mouse") e.preventDefault(); });

    /* Tap, click, Enter or Space: choose one figure, then the one it should stand on.
       Double click or double tap: straight back to the base. */
    p.el.addEventListener("click", function (e) {
      e.stopPropagation();
      if (dragged) { dragged = false; return; }
      stopDemo();
      var twice = e.detail !== 0 && lastTap.p === p && e.timeStamp - lastTap.t < DOUBLE;
      lastTap = { p: twice ? null : p, t: e.timeStamp };
      if (twice) { select(null); sendHome(p); } else tap(p);
    });
    p.el.addEventListener("keydown", function (e) {
      if (e.key === "Escape") select(null);
      else if (e.key === "ArrowDown" && document.documentElement.classList.contains("by-mouse")) return;   // after a mouse click the arrow moves the page
      else if (e.key === "ArrowDown" || e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault(); stopDemo(); select(null);
        var s = stackOf(p);
        if (!atRestHome(s)) sendHome(p);
      }
    });
  });

  function drop(g) {
    var s = g.s, x = clamp(g.x, S * 0.46, W - S * 0.46), y = Math.min(g.y, H - 4), m = findMagnet(s, x, y);
    if (m && m.hold && m.home) goHome(s);
    else if (m && m.hold) pull(s, m.t, null, m.at);
    else {
      closeGap(s);
      if (y > F2 + S * 0.45) goHome(s);                         // let go over the base
      else settle(s, x, y);
    }
    changed(); wake();
  }

  /* ---------------- Tap or keyboard instead of dragging ---------------- */
  var selected = null;
  function select(p) {
    if (selected) { selected.el.classList.remove("is-selected"); selected.el.setAttribute("aria-pressed", "false"); }
    selected = p;
    if (p) {
      p.el.classList.add("is-selected"); p.el.setAttribute("aria-pressed", "true");
      tapHint = true; showQuestion(tx().tap);
    } else if (tapHint) {
      tapHint = false;
      showQuestion(anyCombined() && asked >= 0 ? tx().questions[asked] : "");
    }
    wake();
  }
  function tap(p) {
    var from = selected, s = stackOf(p);
    if (from === p) { select(null); return; }
    if (!from || stackOf(from) === s || s.mode === "move") { select(p); return; }
    select(null); used = true;
    var up = take(from);
    up.home = false;
    moveTo(up, {
      to: function () { var q = snapPoint(up, s); return { x: q.x, y: q.y - S * 0.42 }; },
      dur: travel(up, s.x, s.y), arc: S * 0.2,
      then: function () { if (s.dead) settle(up, up.x, up.y); else pull(up, s); }
    });
    changed();
  }
  area.addEventListener("click", function (e) {                 // a chosen figure can also be put on an open spot
    var pt = local(e), onBase = pt.y > F2 + S * 0.3;
    var twice = onBase && lastTap.p === "base" && e.timeStamp - lastTap.t < DOUBLE;
    lastTap = { p: onBase && !twice ? "base" : null, t: e.timeStamp };
    if (twice) { sendAllHome(); return; }                       // double click on the base: everyone back
    if (!selected) return;
    var up, p = selected;
    select(null); used = true;
    up = take(p);
    if (onBase) goHome(up); else settle(up, pt.x, pt.y, true);
    changed();
  });

  resetBtn.addEventListener("click", function (e) {
    sendAllHome();
    if (e.detail === 0) pieces[0].el.focus({ preventScroll: true });   // keyboard: the button is about to hide
  });

  /* ---------------- One short demonstration ---------------- */
  var demo = false, demoDone = false;
  function runDemo() {
    if (demoDone || reduce.matches || used || drag || selected) return;
    demoDone = true; demo = true;
    var a = stackOf(pieces[DRAPE]), b = stackOf(pieces[SOLSTRALE]);
    a.home = b.home = false;
    moveTo(a, { to: function () { return { x: W / 2, y: F1 + S * 0.1 }; }, dur: 850, delay: 200, arc: S * 0.12 });
    moveTo(b, {
      to: function () { var q = snapPoint(b, a); return { x: q.x, y: q.y - S * 0.5 }; }, dur: 900, delay: 950, arc: S * 0.2,
      then: function () {
        pull(b, a, function (t) {
          var up = null;
          setTimeout(function () {                              // a short moment together, then back
            if (!demo) return;
            up = split(t, 1); demo = false;
            goHome(up); goHome(t, 140);
          }, 1150);
        });
      }
    });
  }
  function stopDemo() {
    demoDone = true;
    if (!demo) return;
    demo = false;
    [DRAPE, SOLSTRALE].forEach(function (i) { var s = stackOf(pieces[i]); if (!atRestHome(s)) goHome(s); });
  }

  /* ---------------- Language (follows the NO/EN switch) ---------------- */
  function applyText() {
    var t = tx();
    root.querySelector(".play__title").textContent = t.title;
    root.querySelector(".play__guide").textContent = t.guide;
    root.querySelector(".play__reset span").textContent = t.reset;
    root.querySelector(".play__help").textContent = t.help;
    area.setAttribute("aria-label", t.area);
    statusEl.textContent = "";
    if (questionEl.classList.contains("is-on")) questionEl.textContent = tapHint ? t.tap : t.questions[Math.max(0, asked)];
  }
  new MutationObserver(applyText).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  /* ---------------- Start ---------------- */
  root.hidden = false;
  applyText(); layout();
  pieces.forEach(function (p) { p.x = p.hx; newStack([p], p.hx, p.hy).home = true; });
  wake();

  var oldW = W;
  function relayout() {
    if (area.clientWidth === W && area.clientHeight === H) return;
    layout();
    stacks.forEach(function (s) {
      var p = s.items[0];
      if (s.home) { s.x = s.gx = p.hx; s.y = s.gy = p.hy; if (s.items.length > 1 && needsRoom(s)) settle(s, s.x, F1); }
      else if (s.mode === "rest" || s.mode === "fall") settle(s, s.x * W / oldW, clamp(s.y, F1, F2));
    });
    oldW = W; wake();
  }
  if ("ResizeObserver" in window) new ResizeObserver(relayout).observe(area);
  else window.addEventListener("resize", relayout);

  // The demonstration waits until the base is really in view and the images are ready.
  if ("IntersectionObserver" in window) {
    var ready = Promise.all(pieces.map(function (p) { var im = p.el.querySelector("img"); return im.decode ? im.decode().catch(function () {}) : null; }));
    var io = new IntersectionObserver(function (en) {
      if (!en[en.length - 1].isIntersecting) return;
      io.disconnect();
      ready.then(function () { setTimeout(runDemo, 350); });
    }, { threshold: 0.8 });
    io.observe(boards[boards.length - 1]);
  }
})();

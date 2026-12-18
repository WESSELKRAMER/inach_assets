/* Hero proposal (Dec 18): the big collage "Behind every case is a person",
   built from the separate PSD layers so each part can animate on its own.
   Only on /hero-test for now (an unlinked copy of the homepage); it swaps the
   current hero photo collage for this one. Positions are percentages of a
   975 x 1170 frame cut from the 2000 x 2000 PSD.
   Intro: the paper lands, the document text and texture print in, the lilac
   bars are marked, the face rises from below, then the checklist, memo,
   folder and globe settle, the cursor glides in and clicks, and the
   magnifier swoops over the text last. After that the layers drift a little
   with the pointer (depth parallax) and the magnifier floats.
   HANDOVER: if chosen, move the markup into the Webflow hero. */
(function () {
  var BASE = (function () {
    var s = document.querySelector('script[src*="inach_assets@"][src*="inach.min.js"]');
    return s ? s.src.replace(/dist\/inach\.min\.js.*$/, "img/hero2/") : "https://cdn.jsdelivr.net/gh/WESSELKRAMER/inach_assets@main/img/hero2/";
  })();
  /* name, left, top, width, height (in % of the frame), class, depth, extra */
  var L = [
    ["paper", 0.82, 0.43, 98.87, 97.18, "is-paper", 0.2],
    ["mosaic", 0.31, -15.47, 98.77, 121.54, "is-mosaic", 0.2],
    ["doc-text", 2.26, 3.16, 96.1, 36.07, "is-doc", 0.25],
    ["binary", 4.21, 59.4, 56.92, 71.2, "is-binary", 0.3],
    /* Face mirrored (CSS) to look left, so it moves 20% right to keep her
       eyes clear of the checklist; the globe sits a bit higher, in front of
       her hair. */
    ["face-l", 26.67, 37.09, 65.44, 68.21, "is-face", 0.5],
    ["globe", 56.82, 25.09, 43.79, 26.84, "is-globe", 0.45],
    [null, 81.03, 16.58, 7.18, 1.71, "is-bar", 0.25, 4],
    [null, 69.64, 22.39, 8.31, 1.71, "is-bar", 0.25, 2],
    [null, 70.15, 19.49, 17.95, 1.62, "is-bar", 0.25, 3],
    [null, 13.23, 19.49, 20.72, 1.71, "is-bar", 0.25, 0],
    [null, 13.03, 22.39, 20.72, 1.79, "is-bar", 0.25, 1],
    ["checklist", 1.13, 49.83, 26.26, 28.55, "is-checklist", 0.8],
    ["note", 27, 66, 59.59, 21.28, "is-note", 0.9],
    ["folder", 59.28, 81.71, 31.18, 17.52, "is-folder", 0.85],
    ["cursor", 84.51, 43.47, 6.77, 8.12, "is-cursor", 1],
  ];
  var MAG = [
    ["lens-tint", 34.77 - 1.64, 4.02 - 2.74, 34.46, 28.72, "is-lens-tint"],
    ["magnifier", 0, 0, 69.44, 39.83, "is-magnifier"],
    ["lens", 35.08 - 1.64, 4.79 - 2.74, 33.95, 28.29, "is-lens"],
  ];
  /* Wider, more horizontal composition (Dec 18, v1.9.125): the frame grows
     from 975 to W px wide; the paper (with its text, bars, texture and the
     magnifier) stays on the left and the loose pieces move out to the right.
     Shifts are in PSD px: [dx, dy]. */
  var BW = 975, H = 1170, W = 1300, WIDE = true;
  var SHIFT = {
    /* Face, note and checklist move together, so the note keeps covering
       the cut-off bottom of the face, as in the original collage. */
    "is-face": [150, 0],
    "is-globe": [340, -250],
    "is-cursor": [330, -250],
    "is-note": [150, 0],
    "is-folder": [325, -20],
    "is-checklist": [150, 0],
  };
  /* Parallax depth per piece: paper barely moves, loose pieces more. */
  var DEPTH = {
    "is-paper": 0.35, "is-mosaic": 0.35, "is-doc": 0.35, "is-bar": 0.35, "is-binary": 0.4,
    "is-face": 0.45, "is-globe": 0.8, "is-checklist": 0.95, "is-note": 1.05,
    "is-folder": 1.15, "is-cursor": 1.35,
  };
  function fit(cls, l, t, w, h) {
    var d = (WIDE && SHIFT[cls]) || [0, 0];
    return [((l / 100) * BW + d[0]) / W * 100, t + (d[1] / H) * 100, (w / 100) * BW / W * 100, h];
  }
  var NOTE_ROT = 20;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function isTest(path) {
    /* Live on the homepage since v1.9.134 (and still on /hero-test). */
    return /^\/(hero-test\/?)?$/.test(path == null ? location.pathname : path);
  }
  function el(tag, cls) {
    var e = document.createElement(tag);
    e.className = cls;
    return e;
  }
  function place(e, l, t, w, h) {
    e.style.left = l + "%";
    e.style.top = t + "%";
    e.style.width = w + "%";
    e.style.height = h + "%";
  }
  function img(name, cls, eager) {
    var i = el("img", "hero2_layer " + cls);
    i.alt = "";
    i.decoding = "async";
    i.loading = eager ? "eager" : "lazy";
    i.src = BASE + name + ".webp";
    return i;
  }

  function build(root, path) {
    if (!isTest(path)) return;
    var hero = (root || document).querySelector(".hero");
    var stage = hero && hero.querySelector(".hero_stage");
    if (!stage || stage.dataset.hero2) return;
    stage.dataset.hero2 = "1";
    /* v1.9.130: back to the original PSD composition on every screen (the
       spread layout stays in SHIFT/WIDE in case we want it back). */
    WIDE = false;
    W = BW;
    hero.classList.add("is-hero2");
    stage.innerHTML = "";
    stage.setAttribute("aria-hidden", "true");
    var frame = el("div", "hero2");
    /* Purple stepped panel behind everything, like the other collages: two
       equal rounded rectangles, one up-left, one down-right. Frame-relative
       (the stage leaves 11% of room on each side for it). */
    [[-14.1, 3, 74.4, 72, 1], [39.7, 26, 74.4, 72, -1]].forEach(function (b) {
      var pnl = el("span", "hero2_layer hero2_panel");
      place(pnl, b[0], b[1], b[2], b[3]);
      pnl.dataset.depth = 0.15;
      pnl.dataset.shift = "0,0";
      frame.appendChild(pnl);
      dither(pnl, b[4]);
    });
    L.forEach(function (d) {
      var e = d[0] ? img(d[0], d[5], true) : el("span", "hero2_layer " + d[5]);
      var f = fit(d[5], d[1], d[2], d[3], d[4]);
      place(e, f[0], f[1], f[2], f[3]);
      e.dataset.depth = DEPTH[d[5]] != null ? DEPTH[d[5]] : d[6];
      e.dataset.shift = ((WIDE && SHIFT[d[5]]) || [0, 0]).join(",");
      if (d[7] != null) e.style.setProperty("--i", d[7]);
      /* The note tilts the other way (mirrored with the face), so it keeps
         masking the cut-off bottom of the face. GSAP reads this rotation as
         its starting point, so intro and hover stay relative to it. */
      if (d[5] === "is-note") {
        e.dataset.rot = NOTE_ROT;
        e.style.transform = "rotate(" + NOTE_ROT + "deg)";
      }
      frame.appendChild(e);
    });
    /* Pink click ring at the tip of the pixel cursor (see intro). */
    var cur = fit("is-cursor", 84.51, 43.47, 6.77, 8.12);
    var click = el("span", "hero2_click");
    click.style.left = cur[0] + "%";
    click.style.top = cur[1] + "%";
    click.dataset.depth = DEPTH["is-cursor"];
    click.dataset.shift = (WIDE ? SHIFT["is-cursor"] : [0, 0]).join(",");
    frame.appendChild(click);
    var mag = el("div", "hero2_layer hero2_mag");
    var fm = fit("is-mag", 1.64, 2.74, 69.44, 39.83);
    place(mag, fm[0], fm[1], fm[2], fm[3]);
    mag.dataset.depth = 1.5;
    mag.dataset.shift = "0,0";
    MAG.forEach(function (d) {
      var e = img(d[0], d[5], true);
      place(e, (d[1] / 69.44) * 100, (d[2] / 39.83) * 100, (d[3] / 69.44) * 100, (d[4] / 39.83) * 100);
      mag.appendChild(e);
    });
    frame.appendChild(mag);
    stage.appendChild(frame);
  }

  /* Purple panel with a light ordered dither towards its edges, so it blends
     into the page instead of ending in a hard line. Drawn on a canvas in
     3px cells (Bayer 4x4) and redrawn when the panel changes size. */
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  /* dir 1: dense on the right (towards the paper), dir -1: dense on the left.
     The dither runs as a gradient across the whole panel, sparse at the
     outer side, and also thins out along the other edges. */
  function dither(pnl, dir) {
    var cv = document.createElement("canvas");
    pnl.appendChild(cv);
    function draw() {
      var CELL = 3;
      var w = Math.max(1, Math.round(pnl.clientWidth / CELL));
      var h = Math.max(1, Math.round(pnl.clientHeight / CELL));
      if (cv.width === w && cv.height === h) return;
      cv.width = w;
      cv.height = h;
      var g = cv.getContext("2d");
      g.fillStyle = "#cf8d75";
      var band = Math.max(4, Math.min(w, h) * 0.045);
      for (var y = 0; y < h; y++) {
        for (var x = 0; x < w; x++) {
          var t = dir > 0 ? x / (w - 1) : 1 - x / (w - 1);
          var d = Math.min(y, h - 1 - y, dir > 0 ? w - 1 - x : x);
          /* The strip that peeks out from behind the paper is about the
             outer quarter of the panel: the gradient runs across that. */
          var c = (0.1 + 0.9 * Math.min(1, t / 0.26)) * Math.min(1, d / band);
          if (c * 16 > BAYER[(y % 4) * 4 + (x % 4)] + 0.5) g.fillRect(x, y, 1, 1);
        }
      }
    }
    draw();
    if (window.ResizeObserver) new ResizeObserver(draw).observe(pnl);
  }

  function ready(frame) {
    var imgs = [].slice.call(frame.querySelectorAll("img"));
    return Promise.race([
      Promise.all(imgs.map(function (i) {
        return i.decode ? i.decode().catch(function () {}) : Promise.resolve();
      })),
      new Promise(function (r) { setTimeout(r, 2500); }),
    ]);
  }

  function intro(frame) {
    var q = function (s) { return frame.querySelector(s); };
    var qa = function (s) { return frame.querySelectorAll(s); };
    frame.classList.add("is-ready");
    if (reduce || !window.gsap) return null;
    var E = "power3.out";
    var tl = gsap.timeline({ defaults: { ease: E } });
    tl.from(qa(".hero2_panel"), { opacity: 0, scale: 0.9, duration: 1, stagger: 0.12, ease: "expo.out" }, 0)
      .from(q(".is-paper"), { opacity: 0, y: 40, rotation: -4, scale: 0.94, duration: 1.1, transformOrigin: "50% 60%" }, 0)
      .from(q(".is-mosaic"), { opacity: 0, duration: 1.4, ease: "none" }, 0.3)
      .from(q(".is-doc"), { opacity: 0, clipPath: "inset(0 0 100% 0)", duration: 1.1, ease: "power2.inOut" }, 0.45)
      .from(qa(".is-bar"), { scaleX: 0, transformOrigin: "0 50%", duration: 0.55, ease: "power2.inOut", stagger: { each: 0.09, from: "start" } }, 1.05)
      .from(q(".is-binary"), { opacity: 0, duration: 0.9, ease: "none" }, 0.7)
      .from(q(".is-face"), { clipPath: "inset(100% 0 0 0)", y: 60, duration: 1.2, ease: "expo.out" }, 0.8)
      .from(q(".is-globe"), { opacity: 0, scale: 0.8, rotation: -20, duration: 1.3 }, 1.05)
      .from(q(".is-checklist"), { opacity: 0, x: -60, y: -20, rotation: -14, duration: 0.95, ease: "back.out(1.3)" }, 1.25)
      .from(q(".is-note"), { opacity: 0, x: -90, rotation: 6, duration: 0.95, ease: "back.out(1.2)" }, 1.45)
      .from(q(".is-folder"), { opacity: 0, y: 90, rotation: 10, duration: 0.95, ease: "back.out(1.3)" }, 1.6)
      .from(q(".is-cursor"), { opacity: 0, x: 120, y: 90, duration: 1, ease: "power2.inOut" }, 1.8)
      .to(q(".is-cursor"), { scale: 0.82, duration: 0.1, yoyo: true, repeat: 1, ease: "power1.inOut" }, 2.85)
      .fromTo(q(".hero2_click"), { opacity: 1, scale: 0.3 }, { opacity: 0, scale: 2.2, duration: 0.8, ease: "power2.out" }, 2.88)
      .from(q(".hero2_mag"), { opacity: 0, x: -140, y: -110, rotation: -18, scale: 1.12, duration: 1.3, ease: "expo.out" }, 2.05);
    return tl;
  }

  /* Idle: depth parallax with the pointer (desktop) and a slow float on the
     magnifier. Returns a cleanup. */
  function idle(frame) {
    if (reduce || !window.gsap) return function () {};
    var mag = frame.querySelector(".hero2_mag");
    var float = gsap.to(mag.children, { y: 10, rotation: 1.2, transformOrigin: "40% 40%", duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1 });
    var layers = [].slice.call(frame.querySelectorAll("[data-depth]")).map(function (e) {
      var sh = (e.dataset.shift || "0,0").split(",").map(Number);
      return { d: +e.dataset.depth, sx: sh[0], sy: sh[1], x: gsap.quickTo(e, "x", { duration: 1.3, ease: "power3.out" }), y: gsap.quickTo(e, "y", { duration: 1.3, ease: "power3.out" }) };
    });
    var fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    /* The pointer's horizontal position also blends between the spread
       layout (pointer on the right) and the original PSD collage (pointer
       towards the text, on the left): every piece slides back to its own
       place, the paper included, with the whole collage centred. */
    var CENTER = (W - BW) / 2;
    function move(ev) {
      var r = frame.getBoundingClientRect();
      var k = r.width / W;
      var nx = (ev.clientX - (r.left + r.width / 2)) / window.innerWidth;
      var ny = (ev.clientY - (r.top + r.height / 2)) / window.innerHeight;
      var xr = ev.clientX / window.innerWidth;
      var a = Math.min(1, Math.max(0, (0.8 - xr) / 0.55));
      a = a * a * (3 - 2 * a);
      layers.forEach(function (l) {
        l.x((CENTER - l.sx) * k * a - nx * l.d * 56);
        l.y(-l.sy * k * a - ny * l.d * 40);
      });
    }
    /* Hover: each loose piece reacts a little (tilt / lift), like paper
       being nudged. Rotation and scale only; x/y belong to the parallax. */
    var HOVER = [
      [".is-checklist", { rotation: -3, scale: 1.035 }],
      [".is-note", { rotation: 1.8, scale: 1.025 }],
      [".is-folder", { rotation: -4, scale: 1.04 }],
      [".is-globe", { rotation: 22, scale: 1.04, duration: 1.4 }],
      [".hero2_mag", { rotation: -3, scale: 1.035 }],
    ];
    var offs = [];
    if (fine) {
      HOVER.forEach(function (h) {
        var e = frame.querySelector(h[0]);
        if (!e) return;
        e.classList.add("is-hoverable");
        /* Hover tilts relative to the piece's own resting rotation. */
        var base = +(e.dataset.rot || 0);
        var on = function () { gsap.to(e, Object.assign({ duration: 0.7, ease: "power3.out", overwrite: "auto" }, h[1], { rotation: base + (h[1].rotation || 0) })); };
        var off = function () { gsap.to(e, { rotation: base, scale: 1, duration: 0.9, ease: "power3.out", overwrite: "auto" }); };
        e.addEventListener("pointerenter", on);
        e.addEventListener("pointerleave", off);
        offs.push(function () { e.removeEventListener("pointerenter", on); e.removeEventListener("pointerleave", off); });
      });
      window.addEventListener("pointermove", move, { passive: true });
    }
    return function () {
      offs.forEach(function (f) { f(); });
      float.kill();
      window.removeEventListener("pointermove", move);
    };
  }

  window.inachEarly && inachEarly(build);
  inachPage(function (root) {
    if (!isTest()) return;
    build(root);
    var frame = (root || document).querySelector(".hero2");
    if (!frame) return;
    var stop = function () {};
    var dead = false;
    Promise.all([window.inachLoaderDone || Promise.resolve(), ready(frame)]).then(function () {
      if (dead) return;
      (window.inachGsap || function (f) { f(); })(function () {
        if (dead) return;
        var tl = intro(frame);
        var start = function () { if (!dead) stop = idle(frame); };
        if (tl) tl.eventCallback("onComplete", start);
        else start();
      });
    });
    return function () {
      dead = true;
      stop();
    };
  });
})();

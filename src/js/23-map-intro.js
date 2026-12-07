/* Network map intro: when the map scrolls into view the grey dots are laid
   onto their grid in a fast ripple from the centre, then the member pins pop
   out one by one. Drawn on a canvas over the SVG <img>; the img is shown again
   once the animation is done. */
!(function () {
  function init(root) {
    var box = (root || document).querySelector(".map_visual");
    var img = box && box.querySelector(".map_image");
    if (!img || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window) || !window.fetch) return;

    img.style.visibility = "hidden";
    var reveal = function () { img.style.visibility = ""; };
    var stop = { off: false, fn: null };

    fetch(img.currentSrc || img.src)
      .then(function (r) { return r.text(); })
      .then(function (txt) {
        var svg = new DOMParser().parseFromString(txt, "image/svg+xml").documentElement;
        var vb = (svg.getAttribute("viewBox") || "0 0 640 642").split(/[\s,]+/).map(Number);
        var path = svg.querySelector("path");
        var dots = parseDots(path ? path.getAttribute("d") : "");
        var pins = [].map.call(svg.querySelectorAll("circle"), function (c) {
          return { x: +c.getAttribute("cx"), y: +c.getAttribute("cy"), r: +c.getAttribute("r") || 6 };
        });
        if (!dots.length) return reveal();
        var grey = (path && path.getAttribute("stroke")) || "#a2948a";
        var dotR = ((path && +path.getAttribute("stroke-width")) || 5) / 2;
        var g = svg.querySelector("g[fill]");
        var orange = (g && g.getAttribute("fill")) || "#fd622e";
        if (!stop.off) stop.fn = setup(box, img, vb, dots, pins, grey, dotR, orange, reveal);
      })
      .catch(reveal);
    return function () {
      stop.off = true;
      stop.fn && stop.fn();
    };
  }

  /* The dot path is "M x y h0 m dx dy h0 ..." — every h0 is one dot. */
  function parseDots(d) {
    var out = [], x = 0, y = 0, re = /([MmHh])\s*(-?[\d.]+)(?:[\s,]+(-?[\d.]+))?/g, m;
    while ((m = re.exec(d))) {
      var a = +m[2], b = +m[3] || 0;
      if (m[1] === "M") { x = a; y = b; }
      else if (m[1] === "m") { x += a; y += b; }
      else if (m[1] === "h") { out.push({ x: x, y: y }); x += a; }
      else if (m[1] === "H") { out.push({ x: x, y: y }); x = a; }
    }
    return out;
  }

  function setup(box, img, vb, dots, pins, grey, dotR, orange, reveal) {
    var cv = document.createElement("canvas");
    cv.className = "map_canvas";
    cv.setAttribute("aria-hidden", "true");
    box.insertBefore(cv, img.nextSibling);
    var ctx = cv.getContext("2d");

    /* Ripple origin roughly over central Europe; delay grows with distance,
       plus a little jitter so it feels laid by hand rather than computed. */
    var ox = vb[2] * 0.45, oy = vb[3] * 0.58, maxD = 0;
    dots.forEach(function (p) {
      p.d = Math.hypot(p.x - ox, p.y - oy);
      if (p.d > maxD) maxD = p.d;
    });
    var SPREAD = 650, DOT = 380;
    dots.forEach(function (p) {
      p.t = (p.d / maxD) * SPREAD + Math.random() * 90;
    });
    /* Pins pop in a shuffled order once the grid is mostly down. */
    var order = pins.map(function (_, i) { return i; }).sort(function () { return Math.random() - 0.5; });
    var PIN_START = 520, PIN_GAP = 42, PIN = 520;
    order.forEach(function (idx, k) { pins[idx].t = PIN_START + k * PIN_GAP + Math.random() * 30; });
    var END = PIN_START + order.length * PIN_GAP + PIN + 120;

    /* The img is lazy, so it may have no height yet: derive it from the
       viewBox ratio and re-measure every frame (cheap, only on change). */
    var lastW = -1;
    function size() {
      var w = img.offsetWidth || box.clientWidth;
      if (w === lastW) return;
      lastW = w;
      var h = w * vb[3] / vb[2], dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.style.left = img.offsetLeft + "px";
      cv.style.top = img.offsetTop + "px";
      cv.style.width = w + "px";
      cv.style.height = h + "px";
      cv.width = Math.max(1, Math.round(w * dpr));
      cv.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(cv.width / vb[2], 0, 0, cv.height / vb[3], 0, 0);
    }

    function expoOut(t) { return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); }
    function backOut(t, s) { t -= 1; return t * t * ((s + 1) * t + s) + 1; }
    function clamp(t) { return t < 0 ? 0 : t > 1 ? 1 : t; }

    function draw(now) {
      ctx.clearRect(0, 0, vb[2], vb[3]);
      ctx.fillStyle = grey;
      for (var i = 0; i < dots.length; i++) {
        var p = dots[i], k = clamp((now - p.t) / DOT);
        if (!k) continue;
        var e = expoOut(k);
        /* Each dot drops in from a few units above its slot and settles. */
        ctx.globalAlpha = Math.min(1, k * 3);
        ctx.beginPath();
        ctx.arc(p.x, p.y - (1 - e) * 7, dotR * (0.4 + 0.6 * e), 0, 6.2832);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      for (var j = 0; j < pins.length; j++) {
        var q = pins[j], u = clamp((now - q.t) / PIN);
        if (!u) continue;
        /* Ring that bursts outward and fades. */
        ctx.strokeStyle = orange;
        ctx.lineWidth = 1.6;
        ctx.globalAlpha = (1 - u) * 0.7;
        ctx.beginPath();
        ctx.arc(q.x, q.y, q.r * (1 + 2.4 * expoOut(u)), 0, 6.2832);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = orange;
        ctx.beginPath();
        ctx.arc(q.x, q.y, Math.max(0, q.r * backOut(clamp(u * 1.6), 3.2)), 0, 6.2832);
        ctx.fill();
        ctx.fillStyle = grey;
      }
    }

    size();
    var t0 = 0, running = false, dead = false;
    function frame(ts) {
      if (!t0) t0 = ts;
      var now = ts - t0;
      if (dead) return;
      size();
      draw(now);
      if (now < END) requestAnimationFrame(frame);
      else {
        /* Swap back to the crisp SVG once it has actually loaded. */
        var done = function () { reveal(); cv.remove(); window.removeEventListener("resize", onResize); };
        img.complete && img.naturalWidth ? done() : img.addEventListener("load", done, { once: true });
      }
    }
    function onResize() { lastW = -1; }
    window.addEventListener("resize", onResize);

    var io = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting || running) return;
      running = true;
      io.disconnect();
      requestAnimationFrame(frame);
    }, { threshold: 0.35, rootMargin: "0px 0px -15% 0px" });
    io.observe(box);
    return function () {
      dead = true;
      io.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }

  inachPage(init);
})();

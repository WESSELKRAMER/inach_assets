/* CTA bands (.content_band): a calm ordered-dither texture behind the text.
   A slow wave field is drawn as Bayer-dithered pixels in lilac-deep; the
   pointer (mouse or touch) adds a soft, denser pool that follows with lag,
   and scrolling shifts the waves. Renders only while the band is on screen;
   with reduced motion it draws one still frame. */
(function () {
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var B = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  for (var i = 0; i < 64; i++) B[i] = (B[i] + 0.5) / 64;
  var INK = [63, 45, 158];

  function setup(band) {
    if (band.__dither) return null;
    band.__dither = true;
    var cv = document.createElement("canvas");
    cv.className = "content_band_dither";
    cv.setAttribute("aria-hidden", "true");
    band.insertBefore(cv, band.firstChild);
    var ctx = cv.getContext("2d");
    var W = 0, H = 0, cell = 6, img = null, w = 0, h = 0;
    var px = 0.72, py = 0.62, tx = px, ty = py, hover = false, amp = 0, ampT = 0;
    var raf = 0, visible = false, last = 0, t0 = performance.now();
    var inner = band.querySelector('.content_band_inner') || band.querySelector('.container');
    var cx = 0.5, cy = 0.5, rx = 0.3, ry = 0.3, fx = 0.1, fy = 0.1; // clear zone around the text

    function size() {
      var r = band.getBoundingClientRect();
      w = r.width; h = r.height;
      cell = w < 640 ? 5 : 6;
      W = Math.max(1, Math.ceil(w / cell));
      H = Math.max(1, Math.ceil(h / cell));
      cv.width = W; cv.height = H;
      img = ctx.createImageData(W, H);
      if (inner) { // ellipse around the text block, with a soft edge
        var L = 1e9, T = 1e9, Rt = -1e9, Bt = -1e9, pad = 32, fade = 64;
        inner.querySelectorAll('.label, h1, h2, h3, p, .button, .text-l').forEach(function (el) {
          var z = el.getBoundingClientRect();
          if (!/^A$|BUTTON/.test(el.tagName)) { var rg = document.createRange(); rg.selectNodeContents(el); z = rg.getBoundingClientRect(); } // tight text box
          if (!z.width) return;
          L = Math.min(L, z.left); T = Math.min(T, z.top); Rt = Math.max(Rt, z.right); Bt = Math.max(Bt, z.bottom);
        });
        if (Rt < L) { var q = inner.getBoundingClientRect(); L = q.left; T = q.top; Rt = q.right; Bt = q.bottom; }
        cx = ((L + Rt) / 2 - r.left) / w; cy = ((T + Bt) / 2 - r.top) / h;
        rx = ((Rt - L) / 2 + pad) / w; ry = ((Bt - T) / 2 + pad) / h;
        fx = fade / w; fy = fade / h;
      }
      draw(performance.now());
    }

    function draw(now) {
      if (!img) return;
      var t = (now - t0) / 1000;
      var r = band.getBoundingClientRect();
      var sc = (r.top + r.height / 2) / (innerHeight || 1); // ~0 when centred
      if (!hover) { // idle: drift slowly around the lower right
        tx = 0.7 + 0.12 * Math.sin(t * 0.21);
        ty = 0.6 + 0.14 * Math.cos(t * 0.17);
      }
      px += (tx - px) * 0.06;
      py += (ty - py) * 0.06;
      amp += (ampT - amp) * 0.05;
      var d = img.data, asp = w / (h || 1), R = 0.26, k = 1 / (R * R);
      var p = 0;
      for (var y = 0; y < H; y++) {
        var v = y / H, by = (y & 7) << 3;
        var wy = Math.cos(v * 4.2 - t * 0.18 + sc * 1.6);
        for (var x = 0; x < W; x++, p += 4) {
          var u = x / W;
          var val = 0.14 + 0.22 * v + 0.07 * Math.sin(u * 5.5 + t * 0.23 + sc * 2.2) * wy;
          var dx = (u - px) * asp * 0.55, dy = v - py;
          val += (0.16 + amp) * Math.exp(-(dx * dx + dy * dy) * k);
          var ex = (u - cx) / rx, ey = (v - cy) / ry; ex *= ex; ey *= ey; var e = Math.sqrt(Math.sqrt(ex * ex + ey * ey)); // rounded rectangle
          if (e < 1) { d[p + 3] = 0; continue; }
          var m = (e - 1) / ((fx / rx + fy / ry) * 0.5);
          if (m < 1) val *= m * m * (3 - 2 * m);
          if (val > B[by + (x & 7)]) {
            d[p] = INK[0]; d[p + 1] = INK[1]; d[p + 2] = INK[2]; d[p + 3] = 58;
          } else d[p + 3] = 0;
        }
      }
      ctx.putImageData(img, 0, 0);
    }

    function loop(now) {
      raf = 0;
      if (!visible) return;
      if (now - last > 33) { last = now; draw(now); } // ~30 fps keeps it calm
      raf = requestAnimationFrame(loop);
    }
    function start() { if (!raf && !reduce) raf = requestAnimationFrame(loop); }

    function point(cx, cy) {
      var r = band.getBoundingClientRect();
      tx = (cx - r.left) / r.width; ty = (cy - r.top) / r.height;
      hover = true; ampT = 0.14;
      if (reduce) { px = tx; py = ty; draw(performance.now()); }
    }
    function onMove(e) { point(e.clientX, e.clientY); }
    function onTouch(e) { var q = e.touches && e.touches[0]; if (q) point(q.clientX, q.clientY); }
    function onLeave() { hover = false; ampT = 0; }
    band.addEventListener("pointermove", onMove);
    band.addEventListener("touchmove", onTouch, { passive: true });
    band.addEventListener("touchstart", onTouch, { passive: true });
    band.addEventListener("pointerleave", onLeave);
    band.addEventListener("touchend", onLeave);

    var ro = window.ResizeObserver ? new ResizeObserver(size) : null;
    if (ro) ro.observe(band); else addEventListener("resize", size);
    var io = window.IntersectionObserver ? new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible) start();
    }) : null;
    if (io) io.observe(band); else { visible = true; start(); }
    size();

    return function () {
      visible = false;
      if (raf) cancelAnimationFrame(raf);
      if (ro) ro.disconnect(); else removeEventListener("resize", size);
      if (io) io.disconnect();
      band.removeEventListener("pointermove", onMove);
      band.removeEventListener("touchmove", onTouch);
      band.removeEventListener("touchstart", onTouch);
      band.removeEventListener("pointerleave", onLeave);
      band.removeEventListener("touchend", onLeave);
    };
  }

  inachPage(function (root) {
    var offs = [];
    (root || document).querySelectorAll(".content_band").forEach(function (b) {
      var off = setup(b);
      if (off) offs.push(off);
    });
    return function () { offs.forEach(function (f) { f(); }); };
  });
})();

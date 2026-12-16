/* Soft ordered-dither corner on a few flat panels: the donate card (peach,
   top-left) and the digest panel (lilac, left side). Density falls off from
   the origin, so the texture fades out into the flat colour. Static. */
!(function () {
  var B = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  for (var i = 0; i < 64; i++) B[i] = (B[i] + 0.5) / 64;
  var TARGETS = [
    /* sel, colour, origin x/y (0-1), reach (share of width), max density */
    [".sup2_card.is-donate", [201, 104, 62], 0, 0, 0.62, 0.34],
    [".content_section.is-digest > .container", [63, 45, 158], 0, 0.5, 0.5, 0.26],
  ];
  function paint(el, t) {
    var cv = el.querySelector(":scope > .soft_dither");
    if (!cv) {
      cv = document.createElement("canvas");
      cv.className = "soft_dither";
      cv.setAttribute("aria-hidden", "true");
      el.insertBefore(cv, el.firstChild);
    }
    var r = el.getBoundingClientRect(), cell = r.width < 640 ? 3 : 4;
    var W = Math.max(1, Math.ceil(r.width / cell)), H = Math.max(1, Math.ceil(r.height / cell));
    if (cv.width == W && cv.height == H) return;
    cv.width = W; cv.height = H;
    var ctx = cv.getContext("2d"), img = ctx.createImageData(W, H), d = img.data;
    var ox = t[2] * W, oy = t[3] * H, reach = t[4] * W, c = t[1];
    for (var y = 0; y < H; y++)
      for (var x = 0; x < W; x++) {
        var dist = Math.hypot(x - ox, (y - oy) * 1.15) / reach;
        if (dist >= 1) continue;
        var v = Math.pow(1 - dist, 2.2) * t[5];
        if (v > B[(x & 7) + (y & 7) * 8]) {
          var k = (y * W + x) * 4;
          d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255;
        }
      }
    ctx.putImageData(img, 0, 0);
  }
  function run(root) {
    root.querySelectorAll('a[href*="Digest%20Bulletin"], a[href*="Digest Bulletin"]').forEach(function (a) {
      var s = a.closest(".content_section");
      s && s.classList.add("is-digest");
    });
    var els = [];
    TARGETS.forEach(function (t) {
      root.querySelectorAll(t[0]).forEach(function (el) { els.push([el, t]); paint(el, t); });
    });
    if (!els.length || !window.ResizeObserver) return;
    var ro = new ResizeObserver(function () { els.forEach(function (p) { paint(p[0], p[1]); }); });
    els.forEach(function (p) { ro.observe(p[0]); });
    return function () { ro.disconnect(); };
  }
  inachEarly(function (root) {
    root.querySelectorAll('a[href*="Digest%20Bulletin"]').forEach(function (a) {
      var s = a.closest(".content_section");
      s && s.classList.add("is-digest");
    });
  });
  inachPage(run);
})();

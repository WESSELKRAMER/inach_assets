/* Member logos (network page): many uploads are JPGs or PNGs on a white
   canvas with lots of empty space. Here each logo is redrawn on a canvas:
   white connected to the image edge becomes transparent (so white inside a
   logo, like lettering, stays), the soft anti-aliased fringe is faded, and the
   image is cropped to the logo itself so it can be shown larger. New CMS
   members get the same treatment. The Webflow CDN sends CORS headers, so the
   pixels can be read; if anything fails the original image stays. */
!(function () {
  var cache = {};

  function process(src) {
    if (cache[src]) return cache[src];
    return (cache[src] = new Promise(function (ok, fail) {
      var im = new Image();
      im.crossOrigin = "anonymous";
      im.onload = function () {
        try {
          ok(clean(im));
        } catch (e) {
          fail(e);
        }
      };
      im.onerror = fail;
      im.src = src;
    }));
  }

  function clean(im) {
    var sc = Math.min(1, 700 / Math.max(im.naturalWidth, im.naturalHeight));
    var w = Math.max(1, Math.round(im.naturalWidth * sc)), h = Math.max(1, Math.round(im.naturalHeight * sc));
    var cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    var ctx = cv.getContext("2d");
    ctx.drawImage(im, 0, 0, w, h);
    var data = ctx.getImageData(0, 0, w, h), px = data.data, n = w * h;
    var light = function (i) {
      return Math.min(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]);
    };

    /* Flood fill from the border through near-white (or already clear) pixels. */
    var bg = new Uint8Array(n), stack = [];
    function seed(i) {
      if (!bg[i] && (px[i * 4 + 3] < 20 || light(i) >= 238)) {
        bg[i] = 1;
        stack.push(i);
      }
    }
    for (var x = 0; x < w; x++) { seed(x); seed((h - 1) * w + x); }
    for (var y = 0; y < h; y++) { seed(y * w); seed(y * w + w - 1); }
    while (stack.length) {
      var i = stack.pop(), cx = i % w;
      if (cx > 0) seed(i - 1);
      if (cx < w - 1) seed(i + 1);
      if (i >= w) seed(i - w);
      if (i < n - w) seed(i + w);
    }
    var any = false;
    for (var j = 0; j < n; j++) {
      if (!bg[j]) continue;
      any = true;
      px[j * 4 + 3] = 0;
    }
    if (!any) return null;

    /* Fade the light fringe next to the removed background (un-premultiply
       against white so edges don't keep a white halo). */
    for (var k = 0; k < n; k++) {
      if (bg[k] || px[k * 4 + 3] < 20) continue;
      var kx = k % w;
      var edge = (kx > 0 && bg[k - 1]) || (kx < w - 1 && bg[k + 1]) || (k >= w && bg[k - w]) || (k < n - w && bg[k + w]);
      if (!edge) continue;
      var L = light(k);
      if (L < 150) continue;
      var a = Math.max(0.05, (255 - L) / 105);
      for (var c = 0; c < 3; c++) px[k * 4 + c] = Math.max(0, Math.min(255, (px[k * 4 + c] - 255 * (1 - a)) / a));
      px[k * 4 + 3] = Math.round(px[k * 4 + 3] * a);
    }

    /* Crop to the visible logo. */
    var x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (var p = 0; p < n; p++) {
      if (px[p * 4 + 3] < 24) continue;
      var px_ = p % w, py = (p / w) | 0;
      if (px_ < x0) x0 = px_;
      if (px_ > x1) x1 = px_;
      if (py < y0) y0 = py;
      if (py > y1) y1 = py;
    }
    if (x1 < 0) return null;
    ctx.putImageData(data, 0, 0);
    var pad = 2, cw = x1 - x0 + 1 + pad * 2, ch = y1 - y0 + 1 + pad * 2;
    var out = document.createElement("canvas");
    out.width = cw;
    out.height = ch;
    out.getContext("2d").drawImage(cv, x0 - pad, y0 - pad, cw, ch, 0, 0, cw, ch);
    return out.toDataURL("image/png");
  }

  function run(root) {
    var imgs = root.querySelectorAll(".content_members_slot .content_card > img");
    [].forEach.call(imgs, function (img) {
      var src = img.currentSrc || img.src;
      if (!src || img.dataset.logoClean) return;
      img.dataset.logoClean = "1";
      process(src).then(
        function (url) {
          if (!url) return;
          img.removeAttribute("srcset");
          img.removeAttribute("sizes");
          img.src = url;
          img.classList.add("is-clean");
        },
        function () {},
      );
    });
  }
  inachEarly(run);
  inachPage(run);
})();

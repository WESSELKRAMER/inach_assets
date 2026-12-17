/* News thumbs: every news card (homepage carousel, News & publications list)
   and the news article header get a generated image instead of the uploaded
   one. Each is an ordered-dither field in the house palette, coloured by the
   item's type, with a small pixel icon. The slug seeds the composition, so a
   thumb is stable per item and every item looks different.
   To show an uploaded photo for one item instead, give its card or image the
   attribute data-keep-photo. */
(function () {
  var B = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  for (var i = 0; i < 64; i++) B[i] = (B[i] + 0.5) / 64;

  var C = { orange: "#cf8d75", rust: "#a9583f", lilac: "#c2b8ed", deep: "#3f2d9e", sand: "#e6ddce", stone: "#ebe3d5", ink: "#171412", pink: "#fef0e6" };
  /* bg, dither, accent shape, icon */
  var THEME = {
    report: [C.stone, C.orange, C.deep, C.ink],
    statement: [C.lilac, C.deep, C.orange, C.ink],
    event: [C.orange, C.rust, C.stone, C.ink],
    webinar: [C.deep, C.lilac, C.orange, C.pink],
    podcast: [C.rust, C.orange, C.lilac, C.pink],
    news: [C.sand, C.rust, C.lilac, C.ink],
  };
  /* 9x9 pixel icons in the spirit of the collage windows */
  var ICON = {
    report: ["111111100", "100000110", "100000011", "101111001", "100000001", "101111101", "100000001", "101110001", "111111111"],
    statement: ["000000011", "000001111", "011111111", "111111111", "111111111", "011111111", "000101111", "000100011", "000110000"],
    event: ["010000010", "111111111", "100000001", "111111111", "100000001", "101101101", "100000001", "101101001", "111111111"],
    webinar: ["111111111", "100000001", "100100001", "100110001", "100111001", "100110001", "100100001", "111111111", "000111000"],
    podcast: ["000111000", "001111100", "001111100", "001111100", "001111100", "101111101", "100111001", "011000110", "000111000"],
    news: ["111111111", "111111101", "100000001", "101110001", "100000001", "101111101", "100000001", "101111101", "111111111"],
  };

  function key(type) {
    var t = (type || "").toLowerCase();
    if (/report|publication|research/.test(t)) return "report";
    if (/statement|letter|position/.test(t)) return "statement";
    if (/event|summit|run/.test(t)) return "event";
    if (/webinar|training/.test(t)) return "webinar";
    if (/podcast|listen/.test(t)) return "podcast";
    return "news";
  }
  function hash(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return h >>> 0;
  }
  function rng(seed) {
    return function () {
      seed = (seed + 0x6d2b79f5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function rgb(hex) {
    var n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  var cache = {};
  function render(type, seedStr, aspect) {
    var k = key(type),
      id = k + "|" + seedStr + "|" + aspect.toFixed(2);
    if (cache[id]) return cache[id];
    var th = THEME[k],
      r = rng(hash(seedStr || k)),
      W = 132,
      H = Math.max(40, Math.round(W / aspect));
    var cv = document.createElement("canvas");
    cv.width = W;
    cv.height = H;
    var ctx = cv.getContext("2d");
    ctx.fillStyle = th[0];
    ctx.fillRect(0, 0, W, H);

    /* accent: a solid disc or block, partly under the dither */
    var ar = H * (0.2 + r() * 0.12),
      ax = W * (0.55 + r() * 0.3),
      ay = H * (0.25 + r() * 0.5);
    ctx.fillStyle = th[2];
    if (r() < 0.55) {
      for (var y = 0; y < H; y++)
        for (var x = 0; x < W; x++) if ((x - ax) * (x - ax) + (y - ay) * (y - ay) < ar * ar) ctx.fillRect(x, y, 1, 1);
    } else ctx.fillRect(Math.round(ax - ar), Math.round(ay - ar), Math.round(ar * 2), Math.round(ar * 1.6));

    /* dither field: one of three calm forms */
    var mode = Math.floor(r() * 3),
      cx = W * (0.35 + r() * 0.5),
      cy = H * (0.3 + r() * 0.6),
      rad = Math.max(W, H) * (0.45 + r() * 0.25),
      ang = r() * Math.PI,
      freq = 0.05 + r() * 0.04,
      ph = r() * 6.28;
    var img = ctx.getImageData(0, 0, W, H),
      d = img.data,
      fg = rgb(th[1]);
    for (var py = 0; py < H; py++) {
      for (var px = 0; px < W; px++) {
        var v;
        if (mode == 0) {
          var dd = Math.hypot(px - cx, (py - cy) * 1.1) / rad;
          v = 1 - dd;
        } else if (mode == 1) {
          var u = (px - cx) * Math.cos(ang) + (py - cy) * Math.sin(ang);
          v = 0.55 + 0.45 * Math.sin(u * freq + ph) - Math.abs((px - cx) * -Math.sin(ang) + (py - cy) * Math.cos(ang)) / (rad * 0.9);
        } else {
          var dr = Math.hypot(px - cx, py - cy);
          v = (0.62 + 0.38 * Math.cos(dr * freq * 0.9 + ph)) * (1 - dr / (rad * 0.95));
        }
        v = v * 1.15 - 0.05;
        if (v > B[(py & 7) * 8 + (px & 7)]) {
          var o = (py * W + px) * 4;
          d[o] = fg[0];
          d[o + 1] = fg[1];
          d[o + 2] = fg[2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);

    /* icon on a small tile, top left */
    var bm = ICON[k],
      s = 2,
      ix = 6,
      iy = 6;
    ctx.fillStyle = th[0];
    ctx.fillRect(ix - 3, iy - 3, 9 * s + 6, 9 * s + 6);
    ctx.fillStyle = th[3];
    bm.forEach(function (row, yy) {
      for (var xx = 0; xx < 9; xx++) if (row[xx] == "1") ctx.fillRect(ix + xx * s, iy + yy * s, s, s);
    });

    return (cache[id] = cv.toDataURL("image/png"));
  }

  function apply(img, type, seed, aspect) {
    if (!img || img.classList.contains("is-gen-thumb") || img.closest("[data-keep-photo]") || img.hasAttribute("data-keep-photo")) return;
    img.removeAttribute("srcset");
    img.removeAttribute("sizes");
    img.src = render(type, seed, aspect);
    img.alt = "";
    img.classList.add("is-gen-thumb");
    img.classList.remove("w-dyn-bind-empty");
  }
  function slugOf(a) {
    var href = (a && (a.getAttribute("data-cms-slug") || a.getAttribute("href"))) || "";
    return href.replace(/^.*\//, "") || href;
  }
  function boxAspect(img, fallback) {
    var r = img.getBoundingClientRect();
    return r.width > 20 && r.height > 20 ? r.width / r.height : fallback;
  }

  function thumbs(root, path) {
    root.querySelectorAll("[data-latest-carousel] .latest_card").forEach(function (a) {
      var img = a.querySelector(".latest_image"),
        l = a.querySelector(".label");
      apply(img, l && l.textContent, slugOf(a), 4 / 3);
    });
    root.querySelectorAll("[data-news-list] .w-dyn-item").forEach(function (it) {
      var a = it.querySelector("a.content_card") || it.querySelector("a"),
        img = it.querySelector(".content_card > img"),
        l = it.querySelector(".content_card_meta .label");
      if (!img) return;
      apply(img, l && l.textContent, slugOf(a), it.classList.contains("is-featured") && innerWidth >= 768 ? 1.05 : 16 / 9);
    });
    if (/^\/news\//.test(path)) {
      var img = root.querySelector(".content_article > img"),
        l = root.querySelector(".content_article_meta .label");
      apply(img, l && l.textContent, path.replace(/\/$/, "").replace(/^.*\//, ""), 16 / 9);
    }
  }
  inachEarly(thumbs);
  inachPage(function (root) {
    thumbs(root, location.pathname);
  });
})();

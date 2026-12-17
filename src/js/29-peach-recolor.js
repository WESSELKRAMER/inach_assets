/* Peach accents in the collages. The lilac background shapes and the orange
   megaphone rays are baked into PNGs (some with the illustration on top), so
   the matching colour is shifted to peach in a canvas once and the image
   swaps to the result. Other pixels (the illustration) are left alone. */
(function () {
  const PEACH = [250, 205, 176];
  const MAP = [
    { re: /c01-base-v3\.png/, from: [180, 161, 255] },
    { re: /c03-base-lila-v2\.png/, from: [220, 211, 255] },
    { re: /crowd-(vlak|straal\d)-v2\.png/, from: [244, 72, 30] },
    { re: /orbit-est-2002\.png/, from: [252, 246, 238] },
  ];
  const cache = new Map();
  function recolor(src, from) {
    if (cache.has(src)) return cache.get(src);
    const p = new Promise((res, rej) => {
      const im = new Image();
      im.crossOrigin = "anonymous";
      im.onload = () => {
        try {
          const c = document.createElement("canvas");
          c.width = im.naturalWidth; c.height = im.naturalHeight;
          const x = c.getContext("2d");
          x.drawImage(im, 0, 0);
          const id = x.getImageData(0, 0, c.width, c.height), d = id.data;
          const dr = PEACH[0] - from[0], dg = PEACH[1] - from[1], db = PEACH[2] - from[2];
          for (let i = 0; i < d.length; i += 4) {
            if (!d[i + 3]) continue;
            const e = Math.hypot(d[i] - from[0], d[i + 1] - from[1], d[i + 2] - from[2]);
            const w = e < 34 ? 1 : e > 90 ? 0 : (90 - e) / 56;
            if (!w) continue;
            d[i] += dr * w; d[i + 1] += dg * w; d[i + 2] += db * w;
          }
          x.putImageData(id, 0, 0);
          c.toBlob((b) => (b ? res(URL.createObjectURL(b)) : rej()), "image/png");
        } catch (err) { rej(err); }
      };
      im.onerror = rej;
      im.src = src;
    });
    cache.set(src, p);
    return p;
  }
  inachPage(function (root) {
    root.querySelectorAll("img").forEach((img) => {
      const src = img.getAttribute("src") || "";
      const m = MAP.find((k) => k.re.test(src));
      if (!m || img.dataset.peach) return;
      img.dataset.peach = "1";
      img.removeAttribute("srcset");
      recolor(src, m.from).then((url) => { img.src = url; }, () => {});
    });
  });
})();

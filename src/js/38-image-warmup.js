/* First visit: Safari decodes big collage PNGs on the main thread the moment
   they scroll into view, which made the first scroll stutter. All images
   decode asynchronously, and once the page has loaded the lazy ones are
   fetched and decoded in the background, a few at a time, nearest first. */
(function () {
  function prep(root) {
    (root || document).querySelectorAll("img").forEach(function (i) { i.decoding = "async"; });
  }
  function warm(root) {
    var list = [].slice.call((root || document).querySelectorAll('img[loading="lazy"]'))
      .filter(function (i) { return !i.complete; })
      .sort(function (a, b) { return a.getBoundingClientRect().top - b.getBoundingClientRect().top; });
    var idle = window.requestIdleCallback || function (f) { return setTimeout(f, 60); };
    (function next() {
      var batch = list.splice(0, 3);
      if (!batch.length) return;
      Promise.all(batch.map(function (i) {
        i.loading = "eager";
        return i.decode ? i.decode().catch(function () {}) : null;
      })).then(function () { idle(next); });
    })();
  }
  inachPage(function (root) {
    prep(root);
    var go = function () { setTimeout(function () { warm(root); }, 1200); };
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
  });
})();

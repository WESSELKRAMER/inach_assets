/* Links to a section on another page (/get-involved#report): Barba drops the
   hash, and on a fresh load the browser jumps before images and collages have
   their height, so the section ended up off by a block. The page first gets a
   moment to settle (fonts, images above the target, built components), then
   scrolls once to the section with room for the fixed nav. A final quiet
   correction only happens when the layout still moved noticeably. */
!(function () {
  function target(id) {
    var el = id && document.getElementById(id);
    return el ? el.getBoundingClientRect().top + window.scrollY - 96 : null;
  }
  function jump(y, smooth) {
    if (window.lenis) window.lenis.scrollTo(y, smooth ? { duration: 0.6, force: true } : { immediate: true, force: true });
    else window.scrollTo({ top: y, behavior: smooth ? "smooth" : "auto" });
    window.ScrollTrigger && ScrollTrigger.update();
  }
  function settle(root, max) {
    /* Wait for fonts and for images above the target (max ms in all). */
    var imgs = [].slice.call((root || document).querySelectorAll("img")).filter(function (i) { return !i.complete && i.loading != "lazy"; });
    var waits = [document.fonts ? document.fonts.ready : Promise.resolve()].concat(imgs.map(function (i) {
      return new Promise(function (r) { i.addEventListener("load", r, { once: true }); i.addEventListener("error", r, { once: true }); });
    }));
    return Promise.race([Promise.all(waits), new Promise(function (r) { setTimeout(r, max); })]);
  }
  function go(id, root, delay) {
    setTimeout(function () {
      settle(root, 900).then(function () {
        requestAnimationFrame(function () {
          var y = target(id);
          if (y == null) return;
          jump(y, false);
          setTimeout(function () {
            var y2 = target(id);
            if (y2 != null && Math.abs(y2 - window.scrollY) > 12) jump(y2, true);
          }, 600);
        });
      });
    }, delay);
  }
  var first = location.hash.slice(1);
  if (first) {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.addEventListener("load", function () { go(first, document, 250); });
  }
  (function hook() {
    if (!window.barba || !barba.hooks) return setTimeout(hook, 200);
    barba.hooks.after(function (data) {
      /* Barba strips the hash from data.next.url: read it from the clicked link. */
      var t = data && data.trigger, href = t && t.getAttribute ? t.getAttribute("href") || "" : "";
      var h = (data && data.next && data.next.url && data.next.url.hash) || (href.indexOf("#") > 0 ? href.split("#")[1] : "");
      if (!h) return;
      history.replaceState(history.state, "", location.pathname + location.search + "#" + h);
      go(h, data.next && data.next.container, 350);
    });
  })();
})();

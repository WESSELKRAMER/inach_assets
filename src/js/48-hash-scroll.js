/* Links to a section on another page (/get-involved#report): Barba drops the
   hash, and on a fresh load the browser jumps before images and collages have
   their height, so the section ended up off by a block. Scroll to the section
   once the page has settled, with room for the fixed nav. */
!(function () {
  function go(id, tries) {
    var el = id && document.getElementById(id);
    if (!el) return;
    var y = el.getBoundingClientRect().top + window.scrollY - 96;
    if (window.lenis) window.lenis.scrollTo(y, { immediate: true, force: true });
    else window.scrollTo(0, y);
    window.ScrollTrigger && ScrollTrigger.update();
    /* Layout can still shift (fonts, lazy images): check again a few times. */
    if ((tries || 0) < 3) setTimeout(function () { go(id, (tries || 0) + 1); }, 350);
  }
  var first = location.hash.slice(1);
  if (first) {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.addEventListener("load", function () { setTimeout(function () { go(first); }, 150); });
  }
  (function hook() {
    if (!window.barba || !barba.hooks) return setTimeout(hook, 200);
    barba.hooks.after(function (data) {
      /* Barba strips the hash from data.next.url: read it from the clicked link. */
      var t = data && data.trigger, href = t && t.getAttribute ? t.getAttribute("href") || "" : "";
      var h = (data && data.next && data.next.url && data.next.url.hash) || (href.indexOf("#") > 0 ? href.split("#")[1] : "");
      if (!h) return;
      history.replaceState(history.state, "", location.pathname + location.search + "#" + h);
      setTimeout(function () { go(h); }, 120);
    });
  })();
})();

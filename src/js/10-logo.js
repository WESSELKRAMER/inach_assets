(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  function bgOf(e) {
    while (e && e.nodeType == 1) {
      var b = getComputedStyle(e).backgroundColor;
      if (b && b != "transparent" && !/rgba\(.*,\s*0\)$/.test(b)) return b;
      e = e.parentElement;
    }
    return "#F5F2EC";
  }
  function init(root) {
    (root || document).querySelectorAll(".logo_anim").forEach(function (s) {
      if (s.dataset.logoInit) return;
      s.dataset.logoInit = "1";
      s.style.setProperty("--logo-bg", bgOf(s.parentElement));
      var h = s.closest("a") || s.parentElement,
        busy = 0;
      function go() {
        if (busy) return;
        busy = 1;
        s.classList.add("is-logo-anim");
        setTimeout(function () {
          s.classList.remove("is-logo-anim");
          busy = 0;
        }, s.closest(".footer_wordmark") ? 1800 : 1250);
      }
      h.addEventListener("mouseenter", go);
      h.addEventListener("focus", go);
      if (s.closest(".nav")) setTimeout(go, 350);
      /* Footer wordmark also plays once when it scrolls into view. */
      if (s.closest(".footer_wordmark") && "IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (en) {
          if (en[0].isIntersecting) { io.disconnect(); setTimeout(go, 150); }
        }, { threshold: 0.6 });
        io.observe(s);
      }
    });
  }
  inachPage(init);
})();

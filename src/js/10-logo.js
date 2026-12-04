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
  function init() {
    document.querySelectorAll(".logo_anim").forEach(function (s) {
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
        }, 1250);
      }
      h.addEventListener("mouseenter", go);
      h.addEventListener("focus", go);
      if (s.closest(".nav")) setTimeout(go, 350);
    });
  }
  document.readyState == "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
})();

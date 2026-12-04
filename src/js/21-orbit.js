!(function () {
  function e() {
    var e = document.querySelector("[data-orbit]");
    if (e) {
      var t = [].slice.call(e.querySelectorAll(".orbit_item")),
        n = [128, 113, 121, 103, 121, 120, 141, 120, 165, 141],
        r = 0,
        o = !1,
        i = 0,
        a = matchMedia("(prefers-reduced-motion: reduce)").matches;
      (t.forEach(function (e, t) {
        e.style.width = (n[t] || 120) / 14.4 + "%";
      }),
        c(),
        !a &&
          "IntersectionObserver" in window &&
          new IntersectionObserver(function (e) {
            var t = e[0].isIntersecting;
            t && !o ? ((o = !0), (i = 0), (lastY = window.scrollY), requestAnimationFrame(s)) : t || (o = !1);
          }).observe(e));
    }
    function c() {
      t.forEach(function (e, t) {
        var n = ((r + 36 * t) * Math.PI) / 180;
        ((e.style.left = (720 + 590 * Math.sin(n)) / 14.4 + "%"),
          (e.style.top = (468 - 370 * Math.cos(n)) / 9.4 + "%"));
      });
    }
    /* Speed follows scroll velocity: idle it drifts at BASE deg/ms, scrolling
       adds a push in the scroll direction that eases back to idle. */
    var BASE = 0.00375, v = BASE, lastY = window.scrollY;
    function s(e) {
      if (!o) return;
      var dt = i ? Math.min(e - i, 64) : 16, y = window.scrollY;
      var push = dt ? (y - lastY) / dt : 0;
      lastY = y;
      var target = BASE + Math.max(-0.12, Math.min(0.12, push * 0.045));
      v += (target - v) * Math.min(1, dt / (target === BASE ? 260 : 90));
      i && (r = (r + v * dt + 360) % 360);
      i = e;
      c();
      requestAnimationFrame(s);
    }
  }
  "loading" == document.readyState ? document.addEventListener("DOMContentLoaded", e) : e();
})();

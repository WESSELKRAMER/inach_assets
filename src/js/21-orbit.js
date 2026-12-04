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
            t && !o ? ((o = !0), (i = 0), requestAnimationFrame(s)) : t || (o = !1);
          }).observe(e));
    }
    function c() {
      t.forEach(function (e, t) {
        var n = ((r + 36 * t) * Math.PI) / 180;
        ((e.style.left = (720 + 590 * Math.sin(n)) / 14.4 + "%"),
          (e.style.top = (468 - 370 * Math.cos(n)) / 9.4 + "%"));
      });
    }
    function s(e) {
      o && (i && (r = (r + 0.00375 * (e - i)) % 360), (i = e), c(), requestAnimationFrame(s));
    }
  }
  "loading" == document.readyState ? document.addEventListener("DOMContentLoaded", e) : e();
})();

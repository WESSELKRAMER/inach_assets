inachGsap(function () {
  !(function () {
    function e() {
      if (
        window.gsap &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches &&
        "IntersectionObserver" in window
      ) {
        var e = inachS;
        document.querySelectorAll("[data-fx]").forEach(function (t) {
          var n = t._A;
          if (n && n.length && t.dataset.fxT) {
            for (
              var r = t.dataset.fxT.split(","),
                o = n[0]._s.length,
                a = gsap.timeline({ paused: !0 }),
                i = 0,
                s = !1,
                c = 1;
              c < o;
              c++
            ) {
              var d = parseFloat(r[c - 1]);
              (n.forEach(function (t) {
                var n;
                a.to(
                  t,
                  Object.assign(e(t, c), {
                    duration: d,
                    ease:
                      ((n = r[c - 1]),
                      /i/.test(n) ? "power1.in" : /b/.test(n) ? "power1.inOut" : "power1.out"),
                  }),
                  i,
                );
              }),
                (i += d));
            }
            (new IntersectionObserver(
              function (e) {
                e[0].isIntersecting && !s && ((s = !0), a.restart());
              },
              { rootMargin: "-50% 0px -50% 0px" },
            ).observe(t),
              new IntersectionObserver(function (e) {
                !e[0].isIntersecting && s && ((s = !1), a.pause(0));
              }).observe(t));
          }
        });
      }
    }
    "loading" == document.readyState ? document.addEventListener("DOMContentLoaded", e) : e();
  })();
});

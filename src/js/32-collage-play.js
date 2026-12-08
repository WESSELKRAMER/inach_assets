!(function () {
    function e(root) {
      var obs = [],
        tls = [],
        holds = [];
      if (
        window.gsap &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches &&
        "IntersectionObserver" in window
      ) {
        var e = inachS;
        (root || document).querySelectorAll("[data-fx]").forEach(function (t) {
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
            /* Loop: play, hold 4s, play back to the start, hold 1.5s, again. */
            var hold = null;
            (function (tl) {
              function later(sec, fn) {
                hold && hold.kill();
                hold = gsap.delayedCall(sec, fn);
              }
              tl.eventCallback("onComplete", function () {
                later(4, function () { tl.reverse(); });
              });
              tl.eventCallback("onReverseComplete", function () {
                later(1.5, function () { tl.play(); });
              });
            })(a);
            var o1 = new IntersectionObserver(
                function (e) {
                  e[0].isIntersecting && !s && ((s = !0), a.restart());
                },
                { rootMargin: "-50% 0px -50% 0px" },
              ),
              o2 = new IntersectionObserver(function (e) {
                !e[0].isIntersecting && s && ((s = !1), hold && hold.kill(), a.pause(0));
              });
            (o1.observe(t), o2.observe(t), obs.push(o1, o2), tls.push(a), holds.push(function () { hold && hold.kill(); }));
          }
        });
      }
      return function () {
        obs.forEach(function (o) { o.disconnect(); });
        tls.forEach(function (t) { t.kill(); });
        holds.forEach(function (h) { h(); });
      };
    }
    inachPage(e);
})();

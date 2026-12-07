(!(function () {
  var e = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function t() {
    var t;
    (!(function () {
      var e = document.querySelector(".nav_toggle"),
        t = document.querySelector(".nav_menu");
      if (e && t) {
        ((t.id = t.id || "nav-menu"), e.setAttribute("aria-controls", t.id));
        /* Mobile: the Donate button lives at the bottom of the full-screen
           menu. Clone the header one (CSS hides each in the other context). */
        var cta = document.querySelector(".nav_inner > a.button");
        if (cta && !t.querySelector(".nav_menu_cta")) {
          var c = cta.cloneNode(!0);
          (c.classList.add("nav_menu_cta"), t.appendChild(c));
        }
        var n = e.querySelectorAll(".nav_toggle_line");
        (e.addEventListener("click", function (e) {
          (e.preventDefault(), a(!t.classList.contains("is-open")));
        }),
          document.addEventListener("keydown", function (n) {
            "Escape" == n.key && t.classList.contains("is-open") && (a(!1), e.focus());
          }),
          t.addEventListener("click", function (e) {
            e.target.closest("a") && a(!1);
          }),
          matchMedia("(min-width: 992px)").addEventListener("change", function () {
            a(!1);
          }));
      }
      function a(a) {
        (t.classList.toggle("is-open", a),
          document.documentElement.classList.toggle("is-menu-open", a),
          window.lenis && (a ? window.lenis.stop() : window.lenis.start()),
          e.setAttribute("aria-expanded", a ? "true" : "false"),
          e.setAttribute("aria-label", a ? "Close menu" : "Open menu"),
          2 == n.length &&
            ((n[0].style.transform = a ? "translateY(3.5px) rotate(45deg)" : ""),
            (n[1].style.transform = a ? "translateY(-3.5px) rotate(-45deg)" : "")));
      }
    })(),
      (t = [].slice.call(document.querySelectorAll(".map_number"))).length &&
        !e &&
        "IntersectionObserver" in window &&
        t.forEach(function (e) {
          var t = e.textContent.trim().match(/^(\D*)(\d+)(.*)$/);
          if (t) {
            var n = +t[2];
            e.textContent = t[1] + "0" + t[3];
            var a = new IntersectionObserver(
              function (r) {
                if (r[0].isIntersecting) {
                  a.disconnect();
                  var i = performance.now();
                  !(function a(r) {
                    var o = Math.min((r - i) / 1400, 1),
                      s = 1 - Math.pow(1 - o, 3);
                    ((e.textContent = t[1] + Math.round(n * s) + t[3]),
                      o < 1 && requestAnimationFrame(a));
                  })(i);
                }
              },
              { threshold: 0.6 },
            );
            a.observe(e);
          }
        }));
  }
  "loading" == document.readyState ? document.addEventListener("DOMContentLoaded", t) : t();
})(),
  (function () {
    var e = document.querySelector(".nav"),
      d = matchMedia("(min-width: 992px)");
    if (e) {
      d.addEventListener("change", function () {
        d.matches || e.classList.remove("is-hidden");
      });
      var t = scrollY;
      (addEventListener("scroll", n, { passive: !0 }), n());
    }
    function n() {
      var n = scrollY,
        a = n - t;
      if ((e.classList.toggle("is-scrolled", n > 40), !(Math.abs(a) < 6))) {
        var r = e.querySelector(".nav_dd.is-open,.nav_menu.is-open");
        /* Only hide on scroll on desktop; on mobile the nav stays put. */
        (a > 0 && n > 240 && !r && !e.contains(document.activeElement) && d.matches
          ? e.classList.add("is-hidden")
          : a < 0 && e.classList.remove("is-hidden"),
          (t = n));
      }
    }
  })());
